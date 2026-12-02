import { NextRequest, NextResponse } from 'next/server';
import { getCurrentAdminSession } from '@/lib/auth/session';
import { whatsAppService } from '@/lib/services/whatsapp-baileys';

export async function POST(req: NextRequest) {
  const session = await getCurrentAdminSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized: Staff session required' }, { status: 401 });
  }

  try {
    const body = await req.json();
    const { to, message, type = 'custom', recipientName } = body;

    if (!to || !message) {
      return NextResponse.json({ error: 'Recipient phone number and message are required' }, { status: 400 });
    }

    const result = await whatsAppService.sendTextMessage(to, message, type, recipientName);
    if (!result.success) {
      return NextResponse.json({ error: result.error }, { status: 400 });
    }

    return NextResponse.json({
      success: true,
      messageId: result.messageId
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to send WhatsApp message';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

