import { NextRequest, NextResponse } from 'next/server';
import { getCurrentAdminSession } from '@/lib/auth/session';
import { whatsAppService } from '@/lib/services/whatsapp-baileys';

export const dynamic = 'force-dynamic';
export const maxDuration = 60;

export async function GET(req: NextRequest) {
  const session = await getCurrentAdminSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized: Staff session required' }, { status: 401 });
  }

  try {
    const status = whatsAppService.getStatus();
    const logs = whatsAppService.getMessageLogs();

    return NextResponse.json({
      ...status,
      logs
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to fetch WhatsApp status';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const session = await getCurrentAdminSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized: Staff session required' }, { status: 401 });
  }

  try {
    const body = await req.json().catch(() => ({}));
    const action = body.action || 'connect';

    if (action === 'connect') {
      const phoneNumber = typeof body.phoneNumber === 'string' ? body.phoneNumber.trim() : undefined;
      const res = await whatsAppService.initSocket(phoneNumber);
      return NextResponse.json(res);
    } else if (action === 'await-pairing') {
      const res = await whatsAppService.waitForConnection(48000);
      return NextResponse.json(res);
    } else if (action === 'disconnect') {
      await whatsAppService.disconnect();
      return NextResponse.json({ success: true, status: 'disconnected' });
    } else {
      return NextResponse.json({ error: `Unknown action: ${action}` }, { status: 400 });
    }
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'WhatsApp action failed';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

