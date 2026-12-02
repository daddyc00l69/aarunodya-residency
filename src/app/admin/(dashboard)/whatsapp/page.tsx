'use client';

import React, { useState, useEffect, useCallback } from 'react';
import {
  MessageSquare,
  QrCode,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Send,
  Phone,
  Power,
  FileText,
  UserCheck,
  HeartHandshake,
  ExternalLink,
  Copy,
  Check,
  Smartphone,
  ShieldCheck,
  Info
} from 'lucide-react';

interface WhatsAppLog {
  id: string;
  to: string;
  recipientName?: string;
  type: 'voucher' | 'welcome' | 'thankyou' | 'custom';
  content: string;
  status: 'sent' | 'failed';
  timestamp: string;
  error?: string;
}

interface WhatsAppStatusData {
  status: 'connected' | 'qr' | 'connecting' | 'disconnected';
  phoneNumber?: string;
  name?: string;
  qrCodeDataUrl?: string | null;
  qrRaw?: string | null;
  pairingCode?: string | null;
  lastUpdated: string;
  isServerless: boolean;
  messageCount: number;
  logs?: WhatsAppLog[];
}

export default function WhatsAppManagementPage() {
  const [data, setData] = useState<WhatsAppStatusData>({
    status: 'disconnected',
    lastUpdated: new Date().toISOString(),
    isServerless: false,
    messageCount: 0,
    logs: []
  });
  const [isLoading, setIsLoading] = useState(true);
  const [isActionLoading, setIsActionLoading] = useState(false);
  const [isAwaitingLink, setIsAwaitingLink] = useState(false);
  const isAwaitingRef = React.useRef(false);
  const [connectError, setConnectError] = useState<string | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);

  // Link mode: 'qr' scan vs 'pairing' code
  const [linkMode, setLinkMode] = useState<'qr' | 'pairing'>('qr');
  const [pairingInputPhone, setPairingInputPhone] = useState('8530000820');

  // Direct Messenger State
  const [testPhone, setTestPhone] = useState('');
  const [testMessage, setTestMessage] = useState('');
  const [selectedTemplate, setSelectedTemplate] = useState<'custom' | 'voucher' | 'welcome' | 'thankyou' | 'darshan'>('welcome');
  const [sendResult, setSendResult] = useState<{ success?: boolean; message?: string } | null>(null);

  const fetchStatus = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/whatsapp/status');
      if (res.ok) {
        const json = await res.json();
        setData((prev) => {
          // If we currently have an active QR or pairing code on screen, do NOT let a cold disconnected status overwrite it
          if (prev.status === 'qr' && json.status === 'disconnected') {
            return {
              ...prev,
              logs: json.logs || prev.logs,
              isServerless: json.isServerless ?? prev.isServerless
            };
          }
          return {
            ...prev,
            ...json,
            qrCodeDataUrl: json.qrCodeDataUrl || prev.qrCodeDataUrl,
            pairingCode: json.pairingCode || prev.pairingCode
          };
        });
      }
    } catch (err) {
      console.error('Failed to fetch WhatsApp status:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStatus();
    // Poll faster when waiting for QR scan or connecting
    const pollInterval = (data.status === 'qr' || data.status === 'connecting') ? 4000 : 15000;
    const interval = setInterval(fetchStatus, pollInterval);
    return () => clearInterval(interval);
  }, [fetchStatus, data.status]);

  const startAwaitingPairing = useCallback(async () => {
    isAwaitingRef.current = true;
    setIsAwaitingLink(true);

    while (isAwaitingRef.current) {
      try {
        const res = await fetch('/api/admin/whatsapp/status', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'await-pairing' })
        });
        const resJson = await res.json();
        if (resJson.status === 'connected') {
          setData((prev) => ({
            ...prev,
            status: 'connected',
            phoneNumber: resJson.phoneNumber
          }));
          isAwaitingRef.current = false;
          setIsAwaitingLink(false);
          break;
        } else if (resJson.status === 'disconnected') {
          isAwaitingRef.current = false;
          setIsAwaitingLink(false);
          break;
        }
      } catch {
        if (!isAwaitingRef.current) break;
        await new Promise((r) => setTimeout(r, 2000));
      }
    }
    setIsAwaitingLink(false);
  }, []);

  const handleConnect = async (usePairingPhone?: string) => {
    setIsActionLoading(true);
    setConnectError(null);
    if (usePairingPhone) {
      setLinkMode('pairing');
    } else {
      setLinkMode('qr');
    }
    try {
      const res = await fetch('/api/admin/whatsapp/status', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'connect',
          phoneNumber: usePairingPhone || undefined
        })
      });
      const resJson = await res.json();
      if (res.ok) {
        setData((prev) => ({
          ...prev,
          status: resJson.status || 'qr',
          qrCodeDataUrl: resJson.qrCodeDataUrl || prev.qrCodeDataUrl,
          pairingCode: resJson.pairingCode || prev.pairingCode
        }));
        if (!resJson.success && resJson.error) {
          setConnectError(resJson.error);
        } else {
          // Immediately start keep-alive wait loop so the serverless container stays awake during phone pairing!
          startAwaitingPairing();
        }
      } else {
        setConnectError(resJson.error || 'Connection failed to start. Please retry.');
      }
    } catch (err: unknown) {
      setConnectError('Network error connecting to WhatsApp service: ' + (err instanceof Error ? err.message : 'Unknown'));
    } finally {
      setIsActionLoading(false);
    }
  };

  const handleDisconnect = async () => {
    if (!confirm('Are you sure you want to disconnect WhatsApp from Aarunodya Residency PMS?')) {
      return;
    }
    isAwaitingRef.current = false;
    setIsAwaitingLink(false);
    setIsActionLoading(true);
    try {
      await fetch('/api/admin/whatsapp/status', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'disconnect' })
      });
      setData((prev) => ({
        ...prev,
        status: 'disconnected',
        qrCodeDataUrl: null,
        pairingCode: null,
        phoneNumber: undefined,
        name: undefined
      }));
      fetchStatus();
    } catch {
      alert('Failed to disconnect');
    } finally {
      setIsActionLoading(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2500);
  };

  const applyTemplate = (template: 'custom' | 'voucher' | 'welcome' | 'thankyou' | 'darshan') => {
    setSelectedTemplate(template);
    if (template === 'welcome') {
      setTestMessage(
`🙏 *Welcome to Aarunodya Residency Bhakt Niwas!*

Namaste Devotee,
We are pleased to welcome you to the holy city of Pandharpur.

• *Assigned Room:* Room #202 (Deluxe A/C)
• *Check-Out Time:* 11:00 AM
• *Free Wi-Fi:* High-speed network available on all floors
• *Hot Water:* 24/7 Solar & Geyser supply in attached bath
• *Elevator:* Available to 1st, 2nd, and 3rd floors

🚩 *Vitthal Mandir Daily Timings:*
• Kakad Aarti: 4:00 AM – 4:30 AM
• Morning Darshan: 5:00 AM – 11:00 AM
• Evening Dhoop Aarti: 6:30 PM – 7:00 PM
• Night Shej Aarti: 11:00 PM – 11:30 PM

For assistance, contact reception or call: 8530000820.
_जय हरी विठ्ठल!_`
      );
    } else if (template === 'voucher') {
      setTestMessage(
`🙏 *Aarunodya Residency Bhakt Niwas, Pandharpur*
*Booking Confirmation Voucher*

• *Booking Ref:* AR-2026-9842
• *Guest Name:* Vitthal Devotee
• *Room:* Deluxe A/C Room (Room #202)
• *Check-In:* 12:00 PM
• *Check-Out:* 11:00 AM
• *Total Paid:* ₹1,800 (Paid in Full)

📍 *Address:* 1563 Ghongade Galli, Nath Chowk, Pandharpur (5 mins walk to Vitthal Mandir)
📞 *Host Appasaheb Malve:* 8530000820 / 9822298822 / 9172464746

_जय हरी विठ्ठल! Have a blessed Darshan._`
      );
    } else if (template === 'thankyou') {
      setTestMessage(
`🙏 *Thank You for Staying with Aarunodya Residency!*

Namaste,
Thank you for choosing Aarunodya Residency Bhakt Niwas for your Pandharpur pilgrimage.

May the divine blessings of Lord Vitthal & Rukmini Mata always remain with you and your family. We look forward to hosting you again on your next Darshan!

📞 Helpline: 8530000820 / 9172464746
_जय हरी विठ्ठल!_`
      );
    } else if (template === 'darshan') {
      setTestMessage(
`🚩 *Shri Vitthal-Rukmini Mandir Daily Schedule*

• *Kakad Aarti:* 4:00 AM – 4:30 AM (Holy morning awakening)
• *Nitya Pooja & Darshan:* 5:00 AM – 11:00 AM
• *Maha Naivedya:* 11:00 AM – 11:30 AM
• *Afternoon Darshan:* 11:30 AM – 6:30 PM
• *Dhoop Aarti:* 6:30 PM – 7:00 PM
• *Shej Aarti:* 11:00 PM – 11:30 PM

📍 Distance from Aarunodya Residency: Only 5 minutes walking via Nath Chowk.
_जय हरी विठ्ठल!_`
      );
    } else {
      setTestMessage('');
    }
  };

  const getCleanPhoneForWhatsApp = (raw: string): string => {
    let clean = raw.replace(/\D/g, '');
    if (clean.startsWith('0') && clean.length === 11) {
      clean = '91' + clean.slice(1);
    } else if (clean.length === 10) {
      clean = '91' + clean;
    }
    return clean;
  };

  const handleSendMessageSocket = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!testPhone) {
      alert('Please enter a phone number');
      return;
    }
    if (!testMessage) {
      alert('Please enter a message');
      return;
    }

    setIsActionLoading(true);
    setSendResult(null);

    try {
      const res = await fetch('/api/admin/whatsapp/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          to: testPhone,
          message: testMessage,
          type: selectedTemplate === 'custom' ? 'custom' : selectedTemplate
        })
      });

      const resJson = await res.json();
      if (res.ok) {
        setSendResult({ success: true, message: `WhatsApp message sent successfully via Baileys! ID: ${resJson.messageId}` });
        fetchStatus();
      } else {
        setSendResult({ success: false, message: resJson.error || 'Failed to send WhatsApp message' });
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Error sending message';
      setSendResult({ success: false, message: msg });
    } finally {
      setIsActionLoading(false);
    }
  };

  const handleOpenWhatsAppWeb = () => {
    if (!testPhone) {
      alert('Please enter a phone number first');
      return;
    }
    if (!testMessage) {
      alert('Please enter or select a message template');
      return;
    }
    const clean = getCleanPhoneForWhatsApp(testPhone);
    const url = `https://api.whatsapp.com/send?phone=${clean}&text=${encodeURIComponent(testMessage)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="space-y-8 max-w-6xl mx-auto pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="inline-flex items-center space-x-2 text-xs font-semibold text-[#0071e3] bg-blue-50 px-3 py-1 rounded-full mb-1">
            <MessageSquare className="w-3.5 h-3.5 text-[#0071e3]" />
            <span>Baileys Multi-Device WhatsApp Engine</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#1d1d1f]">
            WhatsApp Automation Console
          </h1>
          <p className="text-xs sm:text-sm text-[#86868b] mt-0.5">
            Link lodge WhatsApp mobile to send automated booking vouchers, check-in welcomes &amp; Darshan schedules.
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={() => { setIsLoading(true); fetchStatus(); }}
            disabled={isLoading || isActionLoading}
            className="inline-flex items-center space-x-1.5 px-3.5 py-2 rounded-xl bg-white border border-black/[0.08] text-xs font-medium text-[#1d1d1f] hover:bg-stone-50 transition-all active:scale-95 shadow-sm"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-[#86868b] ${isLoading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Main Grid: Status / QR + Test Sender */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Connection & QR Code (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white rounded-3xl p-6 border border-black/[0.08] shadow-sm space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-black/[0.06]">
              <div className="flex items-center space-x-2.5">
                <div className={`w-3 h-3 rounded-full ${
                  data.status === 'connected' ? 'bg-emerald-500 animate-pulse' :
                  data.status === 'qr' ? 'bg-amber-500 animate-bounce' :
                  data.status === 'connecting' ? 'bg-blue-500 animate-spin' :
                  'bg-stone-300'
                }`} />
                <h3 className="font-semibold text-sm text-[#1d1d1f]">Connection Status</h3>
              </div>
              <span className={`text-[11px] font-semibold uppercase tracking-wider px-2.5 py-0.5 rounded-full ${
                data.status === 'connected' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' :
                data.status === 'qr' ? 'bg-amber-50 text-amber-700 border border-amber-200' :
                data.status === 'connecting' ? 'bg-blue-50 text-blue-700 border border-blue-200' :
                'bg-stone-100 text-stone-600'
              }`}>
                {data.status === 'connected' ? 'Connected' :
                 data.status === 'qr' ? (data.pairingCode ? 'Enter Code' : 'Scan QR') :
                 data.status === 'connecting' ? 'Connecting...' :
                 'Disconnected'}
              </span>
            </div>

            {/* Error banner if any */}
            {connectError && (
              <div className="p-3.5 rounded-2xl bg-red-50 text-red-700 border border-red-200 text-xs flex items-start space-x-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" />
                <div className="space-y-0.5">
                  <span className="font-semibold block">Connection Notice:</span>
                  <span>{connectError}</span>
                </div>
              </div>
            )}

            {/* CONNECTED STATE */}
            {data.status === 'connected' && (
              <div className="space-y-4 py-2">
                <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200 space-y-2">
                  <div className="flex items-center space-x-2 text-emerald-800 text-xs font-semibold">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>Active WhatsApp Session Connected</span>
                  </div>
                  <div className="space-y-1.5 pt-1 text-xs text-[#1d1d1f]">
                    <div className="flex justify-between">
                      <span className="text-[#86868b]">Linked Phone:</span>
                      <span className="font-mono font-semibold text-emerald-950">{data.phoneNumber || '+91 85300 00820'}</span>
                    </div>
                    {data.name && (
                      <div className="flex justify-between">
                        <span className="text-[#86868b]">Device Name:</span>
                        <span className="font-medium">{data.name}</span>
                      </div>
                    )}
                    <div className="flex justify-between">
                      <span className="text-[#86868b]">Engine:</span>
                      <span className="text-emerald-700 font-medium">Baileys Multi-Device (WhatsApp Web Protocol)</span>
                    </div>
                  </div>
                </div>

                <button
                  onClick={handleDisconnect}
                  disabled={isActionLoading}
                  className="w-full inline-flex items-center justify-center space-x-2 bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 px-4 py-2.5 rounded-2xl text-xs font-semibold transition-all active:scale-95"
                >
                  <Power className="w-3.5 h-3.5" />
                  <span>Disconnect WhatsApp</span>
                </button>
              </div>
            )}

            {/* QR CODE STATE */}
            {data.status === 'qr' && (
              <div className="space-y-4 text-center py-2">
                {/* Mode toggle */}
                <div className="flex p-1 bg-[#f5f5f7] rounded-xl text-xs font-medium">
                  <button
                    type="button"
                    onClick={() => setLinkMode('qr')}
                    className={`flex-1 py-1.5 rounded-lg transition-all ${
                      linkMode === 'qr' ? 'bg-white text-[#1d1d1f] shadow-sm font-semibold' : 'text-[#86868b]'
                    }`}
                  >
                    Scan QR Code
                  </button>
                  <button
                    type="button"
                    onClick={() => setLinkMode('pairing')}
                    className={`flex-1 py-1.5 rounded-lg transition-all ${
                      linkMode === 'pairing' ? 'bg-white text-[#1d1d1f] shadow-sm font-semibold' : 'text-[#86868b]'
                    }`}
                  >
                    Pairing Code
                  </button>
                </div>

                {linkMode === 'qr' && data.qrCodeDataUrl && (
                  <div className="space-y-3">
                    <div className="inline-block p-4 bg-white border border-black/[0.08] rounded-3xl shadow-sm">
                      <img
                        src={data.qrCodeDataUrl}
                        alt="WhatsApp QR Code"
                        className="w-56 h-56 mx-auto rounded-xl"
                      />
                    </div>

                    {isAwaitingLink && (
                      <div className="flex items-center justify-center space-x-2 text-xs font-semibold text-emerald-800 bg-emerald-50 py-2 px-3 rounded-xl border border-emerald-200">
                        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping shrink-0" />
                        <span>Server is awake &amp; ready for camera scan...</span>
                      </div>
                    )}

                    <div className="text-left bg-[#f5f5f7] p-4 rounded-2xl space-y-2 text-xs text-[#1d1d1f]">
                      <p className="font-semibold text-xs flex items-center space-x-1.5">
                        <QrCode className="w-3.5 h-3.5 text-[#0071e3]" />
                        <span>How to Scan from Phone:</span>
                      </p>
                      <ol className="list-decimal list-inside space-y-1 text-[#86868b] leading-relaxed">
                        <li>Open <strong>WhatsApp</strong> on lodge mobile</li>
                        <li>Tap <strong>Settings</strong> (or 3 dots) &gt; <strong>Linked Devices</strong></li>
                        <li>Tap <strong>Link a Device</strong> and point camera here</li>
                      </ol>
                    </div>

                    <button
                      onClick={() => handleConnect()}
                      disabled={isActionLoading}
                      className="inline-flex items-center space-x-1.5 text-xs text-[#0071e3] hover:underline font-medium"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${isActionLoading ? 'animate-spin' : ''}`} />
                      <span>Refresh QR Code</span>
                    </button>
                  </div>
                )}

                {/* PAIRING CODE DISPLAY */}
                {(linkMode === 'pairing' || (!data.qrCodeDataUrl && data.pairingCode)) && (
                  <div className="space-y-4">
                    {data.pairingCode ? (
                      <div className="p-5 rounded-2xl bg-[#f5f5f7] border border-black/[0.08] space-y-3 text-center">
                        <span className="text-[11px] font-semibold text-[#86868b] uppercase tracking-wider block">
                          Your 8-Digit Pairing Code:
                        </span>
                        <div className="font-mono text-2xl sm:text-3xl font-bold tracking-widest text-[#1d1d1f] bg-white py-3 px-4 rounded-xl border border-black/[0.06] select-all shadow-inner">
                          {data.pairingCode.length === 8
                            ? `${data.pairingCode.slice(0, 4)} - ${data.pairingCode.slice(4)}`
                            : data.pairingCode}
                        </div>

                        {isAwaitingLink && (
                          <div className="flex items-center justify-center space-x-2 text-xs font-semibold text-emerald-800 bg-emerald-50 py-2 px-3 rounded-xl border border-emerald-200">
                            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping shrink-0" />
                            <span>Server is awake &amp; waiting for you to type code on phone...</span>
                          </div>
                        )}

                        <button
                          type="button"
                          onClick={() => copyToClipboard(data.pairingCode || '')}
                          className="inline-flex items-center space-x-1.5 text-xs font-semibold text-[#0071e3] bg-blue-50 px-3.5 py-1.5 rounded-full hover:bg-blue-100 transition-colors"
                        >
                          {copiedCode ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                          <span>{copiedCode ? 'Copied to Clipboard!' : 'Copy Code'}</span>
                        </button>

                        <div className="text-left bg-white p-3.5 rounded-xl space-y-1 text-xs text-[#86868b]">
                          <p className="font-semibold text-[#1d1d1f]">In WhatsApp on your phone:</p>
                          <p>1. Open <strong>Linked Devices</strong></p>
                          <p>2. Tap <strong>Link a device</strong> &gt; <strong>Link with phone number instead</strong></p>
                          <p>3. Enter the 8-digit code shown above.</p>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-3 p-4 bg-[#f5f5f7] rounded-2xl text-left">
                        <label className="block text-xs font-semibold text-[#1d1d1f]">
                          Enter Lodge Mobile Number:
                        </label>
                        <div className="relative">
                          <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-xs font-mono text-[#86868b]">
                            +91
                          </span>
                          <input
                            type="text"
                            value={pairingInputPhone}
                            onChange={(e) => setPairingInputPhone(e.target.value)}
                            placeholder="8530000820"
                            className="w-full pl-12 pr-3 py-2 rounded-xl bg-white border border-black/[0.08] text-xs font-mono focus:outline-none focus:ring-2 focus:ring-[#0071e3]/20"
                          />
                        </div>
                        <button
                          type="button"
                          onClick={() => handleConnect(pairingInputPhone)}
                          disabled={isActionLoading || !pairingInputPhone}
                          className="w-full py-2.5 rounded-xl bg-[#0071e3] hover:bg-[#0077ed] text-white text-xs font-semibold transition-all shadow-sm active:scale-95 flex items-center justify-center space-x-2"
                        >
                          <Smartphone className="w-3.5 h-3.5" />
                          <span>Generate 8-Digit Pairing Code</span>
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* CONNECTING STATE */}
            {data.status === 'connecting' && (
              <div className="py-10 text-center space-y-3">
                <div className="w-10 h-10 border-2 border-[#25D366] border-t-transparent rounded-full animate-spin mx-auto" />
                <p className="text-xs font-semibold text-[#1d1d1f]">Initializing Baileys Socket...</p>
                <p className="text-[11px] text-[#86868b]">Connecting to WhatsApp server and generating link keys</p>
              </div>
            )}

            {/* DISCONNECTED STATE */}
            {data.status === 'disconnected' && (
              <div className="py-6 text-center space-y-4">
                <div className="w-14 h-14 rounded-full bg-emerald-50 text-[#25D366] flex items-center justify-center mx-auto shadow-sm">
                  <MessageSquare className="w-7 h-7" />
                </div>
                <div className="space-y-1">
                  <h4 className="font-semibold text-sm text-[#1d1d1f]">WhatsApp Not Linked</h4>
                  <p className="text-xs text-[#86868b] max-w-xs mx-auto leading-relaxed">
                    Connect your host or reception mobile number to enable 1-click automated WhatsApp messages for guests.
                  </p>
                </div>

                {/* Primary Button */}
                <div className="space-y-2 pt-2">
                  <button
                    onClick={() => handleConnect()}
                    disabled={isActionLoading}
                    className="w-full inline-flex items-center justify-center space-x-2 bg-[#25D366] hover:bg-[#20ba59] text-white px-5 py-3 rounded-2xl text-xs font-semibold transition-all shadow-sm active:scale-95 disabled:opacity-50"
                  >
                    <QrCode className="w-4 h-4" />
                    <span>{isActionLoading ? 'Generating QR Code...' : 'Generate Link QR Code'}</span>
                  </button>

                  <button
                    onClick={() => {
                      setLinkMode('pairing');
                      handleConnect(pairingInputPhone);
                    }}
                    disabled={isActionLoading}
                    className="w-full inline-flex items-center justify-center space-x-2 bg-stone-100 hover:bg-stone-200 text-[#1d1d1f] px-5 py-2.5 rounded-2xl text-xs font-semibold transition-all active:scale-95 disabled:opacity-50"
                  >
                    <Smartphone className="w-3.5 h-3.5 text-[#0071e3]" />
                    <span>Link with Phone Number (Pairing Code)</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Automated Features Summary */}
          <div className="bg-[#f5f5f7] rounded-3xl p-6 border border-black/[0.06] space-y-4">
            <h4 className="font-semibold text-xs uppercase tracking-wider text-[#86868b]">
              Automated Devotee Triggers
            </h4>
            <div className="space-y-3 text-xs">
              <div className="flex items-start space-x-3 bg-white p-3 rounded-2xl border border-black/[0.04]">
                <FileText className="w-4 h-4 text-[#0071e3] shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold text-[#1d1d1f] block">Instant Booking Voucher</span>
                  <span className="text-[11px] text-[#86868b]">Dispatched automatically upon online or reception booking.</span>
                </div>
              </div>

              <div className="flex items-start space-x-3 bg-white p-3 rounded-2xl border border-black/[0.04]">
                <UserCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold text-[#1d1d1f] block">Check-In Welcome &amp; Wi-Fi</span>
                  <span className="text-[11px] text-[#86868b]">Sends room number, Wi-Fi password &amp; Mandir aarti schedule.</span>
                </div>
              </div>

              <div className="flex items-start space-x-3 bg-white p-3 rounded-2xl border border-black/[0.04]">
                <HeartHandshake className="w-4 h-4 text-purple-600 shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold text-[#1d1d1f] block">Check-Out Blessing &amp; Invoice</span>
                  <span className="text-[11px] text-[#86868b]">Sends pilgrimage blessing note and Google review request.</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Direct WhatsApp Messenger & Test (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-white rounded-3xl p-6 sm:p-7 border border-black/[0.08] shadow-sm space-y-6">
            <div className="flex items-center justify-between pb-3 border-b border-black/[0.06]">
              <div className="space-y-0.5">
                <h3 className="font-semibold text-base text-[#1d1d1f]">Direct WhatsApp Dispatch</h3>
                <p className="text-xs text-[#86868b]">Send a test or custom WhatsApp message directly to any mobile number.</p>
              </div>
              <span className="text-[11px] text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full font-semibold border border-emerald-200">
                1-Click Ready
              </span>
            </div>

            {/* Template Selector Pills */}
            <div className="space-y-2">
              <label className="block text-xs font-semibold text-[#1d1d1f]">
                Select Message Template:
              </label>
              <div className="flex flex-wrap gap-2 text-xs">
                {[
                  { id: 'welcome', label: 'Check-In Welcome' },
                  { id: 'voucher', label: 'Booking Voucher' },
                  { id: 'darshan', label: 'Mandir Aarti Timings' },
                  { id: 'thankyou', label: 'Check-Out Blessing' },
                  { id: 'custom', label: 'Custom Note' }
                ].map((tmpl) => (
                  <button
                    key={tmpl.id}
                    type="button"
                    onClick={() => applyTemplate(tmpl.id as typeof selectedTemplate)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-all ${
                      selectedTemplate === tmpl.id
                        ? 'bg-[#1d1d1f] text-white shadow-sm'
                        : 'bg-[#f5f5f7] text-[#1d1d1f] hover:bg-stone-200'
                    }`}
                  >
                    {tmpl.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Quick Fill Lodge Numbers */}
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-[#1d1d1f]">
                Quick Select Recipient:
              </label>
              <div className="flex flex-wrap gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => setTestPhone('8530000820')}
                  className="px-2.5 py-1 rounded-xl bg-stone-100 hover:bg-stone-200 text-[#1d1d1f] text-[11px] font-mono transition-colors"
                >
                  8530000820 (Reception)
                </button>
                <button
                  type="button"
                  onClick={() => setTestPhone('9822298822')}
                  className="px-2.5 py-1 rounded-xl bg-stone-100 hover:bg-stone-200 text-[#1d1d1f] text-[11px] font-mono transition-colors"
                >
                  9822298822 (Host Appasaheb)
                </button>
                <button
                  type="button"
                  onClick={() => setTestPhone('9172464746')}
                  className="px-2.5 py-1 rounded-xl bg-stone-100 hover:bg-stone-200 text-[#1d1d1f] text-[11px] font-mono transition-colors"
                >
                  9172464746 (Staff)
                </button>
              </div>
            </div>

            {/* Message Form */}
            <form onSubmit={handleSendMessageSocket} className="space-y-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-[#1d1d1f]">
                  Guest WhatsApp Mobile Number:
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-xs font-mono text-[#86868b]">
                    +91
                  </div>
                  <input
                    type="text"
                    value={testPhone}
                    onChange={(e) => setTestPhone(e.target.value)}
                    placeholder="8530000820 or 9822298822"
                    className="w-full pl-12 pr-4 py-2.5 rounded-2xl bg-[#f5f5f7] border border-black/[0.06] text-xs font-mono focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0071e3]/20 focus:border-[#0071e3] transition-all"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-semibold text-[#1d1d1f]">
                    Message Body (WhatsApp Formatting Supported):
                  </label>
                  <span className="text-[11px] text-[#86868b]">
                    *bold*, _italics_ supported
                  </span>
                </div>
                <textarea
                  rows={8}
                  value={testMessage}
                  onChange={(e) => setTestMessage(e.target.value)}
                  placeholder="Type WhatsApp message here..."
                  className="w-full p-4 rounded-2xl bg-[#f5f5f7] border border-black/[0.06] text-xs font-mono leading-relaxed focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0071e3]/20 focus:border-[#0071e3] transition-all"
                />
              </div>

              {/* Status Alert */}
              {sendResult && (
                <div className={`p-4 rounded-2xl text-xs flex items-start space-x-2.5 ${
                  sendResult.success
                    ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                    : 'bg-red-50 text-red-800 border border-red-200'
                }`}>
                  {sendResult.success ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  ) : (
                    <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                  )}
                  <span>{sendResult.message}</span>
                </div>
              )}

              {/* Dual Action Buttons: Automated Socket + 1-Click WhatsApp Web/App */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                {/* 1-Click WhatsApp Web / Desktop (Always works!) */}
                <button
                  type="button"
                  onClick={handleOpenWhatsAppWeb}
                  className="inline-flex items-center justify-center space-x-2 bg-[#25D366] hover:bg-[#20ba59] text-white px-5 py-3 rounded-2xl text-xs font-semibold transition-all shadow-sm active:scale-95"
                >
                  <ExternalLink className="w-4 h-4" />
                  <span>Send via WhatsApp Web (1-Click)</span>
                </button>

                {/* Automated Baileys Background Send */}
                <button
                  type="submit"
                  disabled={isActionLoading || data.status !== 'connected'}
                  className={`inline-flex items-center justify-center space-x-2 px-5 py-3 rounded-2xl text-xs font-semibold transition-all shadow-sm active:scale-95 ${
                    data.status === 'connected'
                      ? 'bg-[#1d1d1f] hover:bg-black text-white'
                      : 'bg-stone-200 text-stone-400 cursor-not-allowed'
                  }`}
                >
                  <Send className="w-4 h-4" />
                  <span>
                    {data.status === 'connected' ? 'Send via Linked Socket' : 'Link Socket to Send Auto'}
                  </span>
                </button>
              </div>

              <p className="text-[11px] text-[#86868b] text-center pt-1">
                💡 <strong>1-Click Instant:</strong> Opens WhatsApp directly on mobile/web with formatted message pre-filled.
              </p>
            </form>
          </div>

          {/* Dispatched Logs Table */}
          <div className="bg-white rounded-3xl p-6 border border-black/[0.08] shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="font-semibold text-sm text-[#1d1d1f]">
                Recent WhatsApp Dispatches
              </h4>
              <span className="text-[11px] text-[#86868b]">
                {data.logs?.length || 0} messages logged
              </span>
            </div>

            {(!data.logs || data.logs.length === 0) ? (
              <div className="py-8 text-center text-xs text-[#86868b]">
                No automated messages sent yet during this session.
              </div>
            ) : (
              <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                {data.logs.map((log) => (
                  <div
                    key={log.id}
                    className="p-3 rounded-2xl bg-[#f5f5f7] border border-black/[0.04] text-xs space-y-1.5"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <span className={`w-2 h-2 rounded-full ${
                          log.status === 'sent' ? 'bg-emerald-500' : 'bg-red-500'
                        }`} />
                        <span className="font-semibold font-mono text-[#1d1d1f]">
                          {log.to}
                        </span>
                        {log.recipientName && (
                          <span className="text-[11px] text-[#86868b]">({log.recipientName})</span>
                        )}
                      </div>
                      <span className="text-[10px] uppercase font-mono text-[#86868b]">
                        {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                    <p className="text-[11px] text-[#86868b] line-clamp-2 font-mono">
                      {log.content}
                    </p>
                    {log.error && (
                      <span className="text-[10px] text-red-600 block">
                        Error: {log.error}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
