import { NextRequest, NextResponse } from 'next/server';
import { getReviewsAndStats, createReview } from '@/lib/reviews-db';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET() {
  try {
    const data = await getReviewsAndStats();
    return NextResponse.json(data, {
      headers: {
        'Cache-Control': 'no-store, no-cache, must-revalidate',
      },
    });
  } catch (error: unknown) {
    console.error('Failed to fetch devotee reviews:', error);
    const message = error instanceof Error ? error.message : 'Failed to load reviews';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));

    // Honeypot check to silently filter automated spam bots
    if (typeof body.website === 'string' && body.website.trim().length > 0) {
      return NextResponse.json({ error: 'Invalid submission' }, { status: 400 });
    }

    const name = typeof body.name === 'string' ? body.name.trim().slice(0, 80) : '';
    const city =
      typeof body.city === 'string' && body.city.trim().length >= 2
        ? body.city.trim().slice(0, 80)
        : 'Pandharpur Pilgrim';
    const stayType =
      typeof body.stayType === 'string' && body.stayType.trim().length >= 2
        ? body.stayType.trim().slice(0, 100)
        : 'Aarunodya Residency Stay';
    const reviewText =
      typeof body.review === 'string' ? body.review.trim().slice(0, 600) : '';
    const rating = Number(body.rating);

    if (name.length < 2) {
      return NextResponse.json(
        { error: 'Please enter your name (at least 2 characters).' },
        { status: 400 }
      );
    }

    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      return NextResponse.json(
        { error: 'Please select a star rating between 1 and 5.' },
        { status: 400 }
      );
    }

    if (reviewText.length < 10) {
      return NextResponse.json(
        { error: 'Please write at least 10 characters about your stay experience.' },
        { status: 400 }
      );
    }

    const newReview = await createReview({
      name,
      city,
      stayType,
      rating,
      reviewText,
    });

    const summary = await getReviewsAndStats();

    return NextResponse.json(
      {
        success: true,
        review: newReview,
        ...summary,
      },
      { status: 201 }
    );
  } catch (error: unknown) {
    console.error('Failed to submit review:', error);
    const message = error instanceof Error ? error.message : 'Failed to save review';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
