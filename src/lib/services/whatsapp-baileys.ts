import path from 'path';
import fs from 'fs';
import os from 'os';
import makeWASocket, {
  useMultiFileAuthState,
  DisconnectReason,
  Browsers,
  makeCacheableSignalKeyStore,
  WASocket,
  ConnectionState
} from '@whiskeysockets/baileys';
import pino from 'pino';
import QRCode from 'qrcode';
import { Booking, Guest, RoomType } from '../types/index';
import { formatPaise } from '../utils/currency';
import { formatDisplayDate } from '../utils/dates';

export interface WhatsAppMessageLog {
  id: string;
  to: string;
  recipientName?: string;
  type: 'voucher' | 'welcome' | 'thankyou' | 'custom';
  content: string;
  status: 'sent' | 'failed';
  timestamp: string;
  error?: string;
}

export interface WhatsAppConnectionStatus {
  status: 'connected' | 'qr' | 'connecting' | 'disconnected';
  phoneNumber?: string;
  name?: string;
  qrCodeDataUrl?: string | null;
  qrRaw?: string | null;
  pairingCode?: string | null;
  lastUpdated: string;
  isServerless: boolean;
  messageCount: number;
}

// Low-noise logger for Baileys
const logger = pino({ level: 'silent' });

class WhatsAppBaileysService {
  private sock: WASocket | null = null;
  private status: 'connected' | 'qr' | 'connecting' | 'disconnected' = 'disconnected';
  private qrRaw: string | null = null;
  private qrCodeDataUrl: string | null = null;
  private pairingCode: string | null = null;
  private connectedJid: string | null = null;
  private connectedName: string | null = null;
  private messageLogs: WhatsAppMessageLog[] = [];
  private isConnecting: boolean = false;
  private autoReconnectAttempts: number = 0;
  private readonly maxReconnectAttempts: number = 5;
  private stateListeners: ((status: WhatsAppConnectionStatus) => void)[] = [];

  public onStateChange(listener: (status: WhatsAppConnectionStatus) => void): () => void {
    this.stateListeners.push(listener);
    return () => {
      this.stateListeners = this.stateListeners.filter((l) => l !== listener);
    };
  }

  private emitState() {
    const status = this.getStatus();
    for (const listener of this.stateListeners) {
      try {
        listener(status);
      } catch {}
    }
  }

  async waitForConnection(timeoutMs: number = 48000): Promise<{
    success: boolean;
    status: 'connected' | 'qr' | 'connecting' | 'disconnected';
    phoneNumber?: string;
    error?: string;
  }> {
    if (this.status === 'connected') {
      return { success: true, status: 'connected', phoneNumber: this.getStatus().phoneNumber };
    }

    if (!this.sock) {
      return { success: false, status: 'disconnected', error: 'No active socket to await' };
    }

    return new Promise((resolve) => {
      let isDone = false;

      const timer = setTimeout(() => {
        if (!isDone) {
          isDone = true;
          unsubscribe();
          resolve({
            success: false,
            status: this.status,
            error: 'Pairing window timed out waiting for phone input'
          });
        }
      }, timeoutMs);

      const unsubscribe = this.onStateChange((state) => {
        if (state.status === 'connected') {
          if (!isDone) {
            isDone = true;
            clearTimeout(timer);
            unsubscribe();
            resolve({
              success: true,
              status: 'connected',
              phoneNumber: state.phoneNumber
            });
          }
        } else if (state.status === 'disconnected') {
          if (!isDone) {
            isDone = true;
            clearTimeout(timer);
            unsubscribe();
            resolve({
              success: false,
              status: 'disconnected',
              error: 'Connection closed'
            });
          }
        }
      });
    });
  }

  private isServerless(): boolean {
    return Boolean(
      process.env.VERCEL ||
      process.env.AWS_LAMBDA_FUNCTION_NAME ||
      process.env.LAMBDA_TASK_ROOT ||
      process.env.NETLIFY ||
      (process.env.NODE_ENV === 'production' && !fs.existsSync(path.join(process.cwd(), '.git')))
    );
  }

  private getAuthDir(): string {
    const isServerless = this.isServerless();
    let authDir: string;
    if (isServerless) {
      authDir = path.join(os.tmpdir(), 'baileys_auth');
    } else {
      authDir = process.env.WHATSAPP_SESSION_DIR || path.join(process.cwd(), 'data', 'baileys_auth');
    }
    if (!fs.existsSync(/*turbopackIgnore: true*/ authDir)) {
      try {
        fs.mkdirSync(/*turbopackIgnore: true*/ authDir, { recursive: true });
      } catch {
        authDir = path.join(os.tmpdir(), 'baileys_auth');
        if (!fs.existsSync(/*turbopackIgnore: true*/ authDir)) {
          fs.mkdirSync(/*turbopackIgnore: true*/ authDir, { recursive: true });
        }
      }
    }
    return authDir;
  }

  /**
   * Initializes the WhatsApp socket connection via Baileys and waits for the QR/Pairing code handshake
   */
  async initSocket(phoneNumberForPairing?: string): Promise<{
    success: boolean;
    status: 'connected' | 'qr' | 'connecting' | 'disconnected';
    qrCodeDataUrl?: string | null;
    pairingCode?: string | null;
    error?: string;
  }> {
    if (this.status === 'connected') {
      return {
        success: true,
        status: 'connected',
        qrCodeDataUrl: null
      };
    }

    if (this.status === 'qr' && this.qrCodeDataUrl && !phoneNumberForPairing) {
      return {
        success: true,
        status: 'qr',
        qrCodeDataUrl: this.qrCodeDataUrl,
        pairingCode: this.pairingCode
      };
    }

    this.isConnecting = true;
    this.status = 'connecting';

    try {
      const authDir = this.getAuthDir();
      const { state, saveCreds } = await useMultiFileAuthState(authDir);

      if (this.sock) {
        try {
          this.sock.end(undefined);
        } catch {}
        this.sock = null;
      }

      const sock = makeWASocket({
        logger,
        printQRInTerminal: false,
        auth: {
          creds: state.creds,
          keys: makeCacheableSignalKeyStore(state.keys, logger)
        },
        browser: Browsers.ubuntu('Chrome'),
        connectTimeoutMs: 30000,
        defaultQueryTimeoutMs: 30000,
        keepAliveIntervalMs: 25000,
        emitOwnEvents: false,
        syncFullHistory: false
      });

      this.sock = sock;
      sock.ev.on('creds.update', async () => {
        await saveCreds();
        this.emitState();
      });

      // Return a Promise that resolves when QR code, pairing code, or connection fires
      return await new Promise((resolve) => {
        let hasResolved = false;

        const timer = setTimeout(() => {
          if (!hasResolved) {
            hasResolved = true;
            this.isConnecting = false;
            resolve({
              success: true,
              status: this.status,
              qrCodeDataUrl: this.qrCodeDataUrl,
              pairingCode: this.pairingCode
            });
          }
        }, 12000);

        sock.ev.on('connection.update', async (update: Partial<ConnectionState>) => {
          const { connection, lastDisconnect, qr } = update;

          if (qr) {
            this.qrRaw = qr;
            try {
              // Extract raw token if wa.me settings URL is present for direct camera scanner compatibility
              const qrToken = qr.includes('#') ? qr.split('#')[1] : qr;
              this.qrCodeDataUrl = await QRCode.toDataURL(qrToken, {
                margin: 2,
                scale: 8,
                color: {
                  dark: '#1d1d1f',
                  light: '#ffffff'
                }
              });
              this.status = 'qr';
              this.isConnecting = false;
              this.emitState();

              // Only resolve on QR if this is not a phone pairing code request
              if (!hasResolved && !phoneNumberForPairing) {
                hasResolved = true;
                clearTimeout(timer);
                resolve({
                  success: true,
                  status: 'qr',
                  qrCodeDataUrl: this.qrCodeDataUrl
                });
              }
            } catch (qrErr) {
              console.error('Failed to generate QR data URL:', qrErr);
            }
          }

          if (connection === 'open') {
            this.status = 'connected';
            this.isConnecting = false;
            this.autoReconnectAttempts = 0;
            this.qrRaw = null;
            this.qrCodeDataUrl = null;
            this.pairingCode = null;

            const user = sock.user;
            this.connectedJid = user?.id || null;
            this.connectedName = user?.name || 'Aarunodya Reception';
            console.log(`[Baileys] WhatsApp connected successfully as: ${this.connectedJid} (${this.connectedName})`);
            this.emitState();

            if (!hasResolved) {
              hasResolved = true;
              clearTimeout(timer);
              resolve({
                success: true,
                status: 'connected'
              });
            }
          }

          if (connection === 'close') {
            this.isConnecting = false;
            const statusCode = (lastDisconnect?.error as { output?: { statusCode?: number } })?.output?.statusCode;
            const shouldReconnect = statusCode !== DisconnectReason.loggedOut;

            if (shouldReconnect) {
              if (this.autoReconnectAttempts < this.maxReconnectAttempts) {
                this.autoReconnectAttempts++;
              } else {
                this.status = 'disconnected';
              }
            } else {
              this.status = 'disconnected';
              this.sock = null;
              this.clearSessionFiles();
            }
            this.emitState();

            if (!hasResolved && (statusCode === DisconnectReason.loggedOut || statusCode === DisconnectReason.badSession)) {
              hasResolved = true;
              clearTimeout(timer);
              resolve({
                success: false,
                status: 'disconnected',
                error: 'Connection closed'
              });
            }
          }
        });

        if (phoneNumberForPairing && !sock.authState.creds.registered) {
          let cleanPhone = phoneNumberForPairing.replace(/\D/g, '');
          if (cleanPhone.startsWith('0') && cleanPhone.length === 11) {
            cleanPhone = '91' + cleanPhone.slice(1);
          } else if (cleanPhone.length === 10) {
            cleanPhone = '91' + cleanPhone;
          }
          setTimeout(async () => {
            try {
              const code = await sock.requestPairingCode(cleanPhone);
              this.pairingCode = code;
              this.status = 'qr';
              if (!hasResolved) {
                hasResolved = true;
                clearTimeout(timer);
                resolve({
                  success: true,
                  status: 'qr',
                  pairingCode: code
                });
              }
            } catch (pErr: unknown) {
              console.error('Pairing code error:', pErr);
              if (!hasResolved) {
                hasResolved = true;
                clearTimeout(timer);
                resolve({
                  success: false,
                  status: 'disconnected',
                  error: pErr instanceof Error ? pErr.message : 'Pairing code request failed'
                });
              }
            }
          }, 1500);
        }
      });
    } catch (err: unknown) {
      this.isConnecting = false;
      this.status = 'disconnected';
      const msg = err instanceof Error ? err.message : 'Unknown Baileys initialization error';
      console.error('[Baileys] Error starting socket:', msg);
      return { success: false, status: 'disconnected', error: msg };
    }
  }

  private formatJid(rawPhone: string): string {
    let clean = rawPhone.replace(/\D/g, '');
    if (clean.startsWith('0') && clean.length === 11) {
      clean = '91' + clean.slice(1);
    } else if (clean.length === 10) {
      clean = '91' + clean;
    }
    return `${clean}@s.whatsapp.net`;
  }

  async sendTextMessage(
    toPhone: string,
    text: string,
    type: 'voucher' | 'welcome' | 'thankyou' | 'custom' = 'custom',
    recipientName?: string
  ): Promise<{ success: boolean; messageId?: string; error?: string }> {
    if (this.status !== 'connected' || !this.sock) {
      const err = 'WhatsApp is not connected. Please scan QR code in Admin Settings first.';
      this.logMessage({
        id: 'msg-' + Date.now(),
        to: toPhone,
        recipientName,
        type,
        content: text,
        status: 'failed',
        timestamp: new Date().toISOString(),
        error: err
      });
      return { success: false, error: err };
    }

    try {
      const jid = this.formatJid(toPhone);
      const result = await this.sock.sendMessage(jid, { text });
      const messageId = result?.key?.id || 'id-' + Date.now();

      this.logMessage({
        id: messageId,
        to: toPhone,
        recipientName,
        type,
        content: text,
        status: 'sent',
        timestamp: new Date().toISOString()
      });

      return { success: true, messageId };
    } catch (err: unknown) {
      const errMsg = err instanceof Error ? err.message : 'Failed to send WhatsApp message';
      this.logMessage({
        id: 'fail-' + Date.now(),
        to: toPhone,
        recipientName,
        type,
        content: text,
        status: 'failed',
        timestamp: new Date().toISOString(),
        error: errMsg
      });
      return { success: false, error: errMsg };
    }
  }

  async sendBookingConfirmation(
    booking: Booking,
    guest: Guest,
    roomType?: RoomType
  ): Promise<{ success: boolean; messageId?: string; error?: string }> {
    const text = 
`🙏 *Aarunodya Residency Bhakt Niwas, Pandharpur*
*Booking Confirmation Voucher*

• *Booking Ref:* ${booking.bookingReference}
• *Guest Name:* ${guest.fullName}
• *Accommodation:* ${roomType?.name || 'Deluxe Room'} ${booking.assignedRoomNumber ? `(Room #${booking.assignedRoomNumber})` : ''}
• *Check-In:* ${formatDisplayDate(booking.checkInDate)} (12:00 PM)
• *Check-Out:* ${formatDisplayDate(booking.checkOutDate)} (11:00 AM)
• *Nights:* ${booking.numNights} Night(s) for ${booking.numAdults} Devotee(s)
• *Total Paid:* ${formatPaise(booking.totalAmountPaise)} (${booking.paymentStatus === 'paid' ? 'Paid in Full' : 'Confirmed'})

📍 *Address:* 1563 Ghongade Galli, Nath Chowk, Pandharpur, Maharashtra - 413304 (5 mins walk to Shri Vitthal-Rukmini Mandir)
📞 *Host Appasaheb Malve:* 8530000820 / 9822298822 / 9172464746

_जय हरी विठ्ठल! Have a peaceful and blessed Darshan._`;

    return this.sendTextMessage(guest.phone, text, 'voucher', guest.fullName);
  }

  async sendCheckInWelcome(
    booking: Booking,
    guest: Guest
  ): Promise<{ success: boolean; messageId?: string; error?: string }> {
    const text = 
`🙏 *Welcome to Aarunodya Residency Bhakt Niwas!*

Namaste *${guest.fullName}*,
We are pleased to welcome you to the holy city of Pandharpur.

• *Assigned Room:* Room #${booking.assignedRoomNumber || 'As assigned at reception'}
• *Check-Out Date:* ${formatDisplayDate(booking.checkOutDate)} (11:00 AM)
• *Free Wi-Fi:* High-speed network across all floors
• *Hot Water:* 24/7 Solar & Geyser supply in your attached bath
• *Elevator:* Available to all floors for senior devotees

🚩 *Shri Vitthal Mandir Daily Timings:*
• Kakad Aarti: 4:00 AM – 4:30 AM
• Morning Darshan: 5:00 AM – 11:00 AM
• Evening Dhoop Aarti: 6:30 PM – 7:00 PM
• Night Shej Aarti: 11:00 PM – 11:30 PM

For any assistance or purified water, call reception desk: 8530000820.
_जय हरी विठ्ठल!_`;

    return this.sendTextMessage(guest.phone, text, 'welcome', guest.fullName);
  }

  async sendCheckOutThankYou(
    booking: Booking,
    guest: Guest
  ): Promise<{ success: boolean; messageId?: string; error?: string }> {
    const text = 
`🙏 *Thank You for Staying with Aarunodya Residency!*

Namaste *${guest.fullName}*,
Thank you for choosing Aarunodya Residency Bhakt Niwas for your Pandharpur pilgrimage.

May the divine blessings of Lord Vitthal & Rukmini Mata always remain with you and your family. We look forward to welcoming you on your next Darshan!

📞 Helpline: 8530000820 / 9172464746
_जय हरी विठ्ठल!_`;

    return this.sendTextMessage(guest.phone, text, 'thankyou', guest.fullName);
  }

  async disconnect(): Promise<void> {
    try {
      if (this.sock) {
        await this.sock.logout();
        this.sock.end(undefined);
      }
    } catch {
      // Ignore
    } finally {
      this.sock = null;
      this.status = 'disconnected';
      this.qrCodeDataUrl = null;
      this.qrRaw = null;
      this.pairingCode = null;
      this.connectedJid = null;
      this.connectedName = null;
      this.clearSessionFiles();
    }
  }

  private clearSessionFiles(): void {
    const authDir = this.getAuthDir();
    try {
      if (fs.existsSync(authDir)) {
        fs.rmSync(authDir, { recursive: true, force: true });
      }
    } catch (err) {
      console.warn('Could not clear auth folder:', err);
    }
  }

  private logMessage(log: WhatsAppMessageLog) {
    this.messageLogs.unshift(log);
    if (this.messageLogs.length > 50) {
      this.messageLogs.pop();
    }
  }

  getStatus(): WhatsAppConnectionStatus {
    let cleanPhone: string | undefined = undefined;
    if (this.connectedJid) {
      cleanPhone = '+' + this.connectedJid.split('@')[0].split(':')[0];
    }

    return {
      status: this.status,
      phoneNumber: cleanPhone,
      name: this.connectedName || undefined,
      qrCodeDataUrl: this.qrCodeDataUrl,
      qrRaw: this.qrRaw,
      pairingCode: this.pairingCode,
      lastUpdated: new Date().toISOString(),
      isServerless: this.isServerless(),
      messageCount: this.messageLogs.length
    };
  }

  getMessageLogs(): WhatsAppMessageLog[] {
    return this.messageLogs;
  }
}

const globalForBaileys = globalThis as unknown as {
  __whatsappBaileys: WhatsAppBaileysService | undefined;
};

export const whatsAppService =
  globalForBaileys.__whatsappBaileys ?? new WhatsAppBaileysService();

if (process.env.NODE_ENV !== 'production') {
  globalForBaileys.__whatsappBaileys = whatsAppService;
}

export default whatsAppService;
