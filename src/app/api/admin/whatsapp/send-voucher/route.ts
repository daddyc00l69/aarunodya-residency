import { NextRequest, NextResponse } from 'next/server';
import { getCurrentAdminSession } from '@/lib/auth/session';
import { getDb } from '@/lib/db';
import { whatsAppService } from '@/lib/services/whatsapp-baileys';

export async function POST(req: NextRequest) {
  const session = await getCurrentAdminSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized: Staff session required' }, { status: 401 });
  }

  try {
    const { bookingReference, bookingId } = await req.json();
    const ref = bookingReference || bookingId;
    if (!ref) {
      return NextResponse.json({ error: 'bookingReference is required' }, { status: 400 });
    }

    const db = getDb();
    let fullDetails = await db.getBookingByReference(ref);
    if (!fullDetails) {
      const raw = (db as any).ensureInitialized?.();
      const b = raw?.bookings?.find((item: any) => item.id === ref || item.bookingReference === ref);
      if (b) {
        fullDetails = await db.getBookingByReference(b.bookingReference);
      }
    }

    if (!fullDetails || !fullDetails.booking) {
      return NextResponse.json({ error: 'Booking not found' }, { status: 404 });
    }

    if (!fullDetails.guest || !fullDetails.guest.phone) {
      return NextResponse.json({ error: 'Guest phone number not found' }, { status: 400 });
    }

    const result = await whatsAppService.sendBookingConfirmation(
      fullDetails.booking,
      fullDetails.guest,
      fullDetails.roomType
    );

    if (!result.success) {
      return NextResponse.json({ error: result.error }, { status: 400 });
    }

    return NextResponse.json({
      success: true,
      messageId: result.messageId,
      recipient: fullDetails.guest.phone
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to send WhatsApp voucher';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
