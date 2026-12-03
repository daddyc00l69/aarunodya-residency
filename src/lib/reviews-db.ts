import { Pool } from 'pg';

export interface DevoteeReviewRecord {
  id: number;
  name: string;
  city: string;
  stay: string;
  rating: number;
  review: string;
  dateLabel: string;
  createdAt: string;
  isFeatured: boolean;
}

export interface ReviewsSummaryData {
  averageRating: number;
  totalCount: number;
  ratingBreakdown: Record<1 | 2 | 3 | 4 | 5, number>;
  reviews: DevoteeReviewRecord[];
}

const SEED_REVIEWS = [
  {
    name: 'Pandurang Shinde',
    city: 'Pune',
    stay: 'Deluxe A/C Room #102',
    rating: 5,
    review:
      'Booking ground floor room 102 was a blessing for my 74-year-old mother. Zero steps, spotless clean bathroom with instant hot water, and we reached the temple for 4:30 AM Kakad Aarti in just 5 minutes walk.',
    isFeatured: true,
  },
  {
    name: 'Ganesh Kulkarni',
    city: 'Nashik',
    stay: '3rd Floor Bhakt Niwas Hall #402',
    rating: 5,
    review:
      'We booked the 3rd floor Hall 402 for our 16-member bhajan mandal. Ample space, clean mattresses, two separate attached western bathrooms with geyser, and Appasaheb ji personally helped our bus park safely.',
    isFeatured: true,
  },
  {
    name: 'Sunita & Deepak Deshmukh',
    city: 'Thane, Mumbai',
    stay: 'Deluxe A/C Room #201',
    rating: 5,
    review:
      'Very clean and modern room, much better than traditional lodges in Pandharpur. Booking directly with Appasaheb ji on WhatsApp was quick, clear, and made check-in effortless.',
    isFeatured: true,
  },
  {
    name: 'Rameshwar Patil',
    city: 'Kolhapur',
    stay: 'Comfort Non-A/C Room #103',
    rating: 5,
    review:
      'Very affordable, clean drinking water bottles provided, and reliable 24/7 solar hot water. Nath Chowk location is close to Chandrabhaga Ghat as well as Vitthal Mandir.',
    isFeatured: true,
  },
];

const globalForPg = globalThis as unknown as {
  __pgReviewsPool: Pool | undefined;
  __pgReviewsInitPromise: Promise<void> | undefined;
};

function getPool(): Pool {
  if (!globalForPg.__pgReviewsPool) {
    const connectionString = process.env.DATABASE_URL;
    if (!connectionString) {
      throw new Error('DATABASE_URL environment variable is not configured.');
    }
    globalForPg.__pgReviewsPool = new Pool({
      connectionString,
      max: 5,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 10000,
      ssl: { rejectUnauthorized: false },
    });
  }
  return globalForPg.__pgReviewsPool;
}

async function ensureReviewsTable(): Promise<void> {
  if (!globalForPg.__pgReviewsInitPromise) {
    globalForPg.__pgReviewsInitPromise = (async () => {
      const pool = getPool();
      await pool.query(`
        CREATE TABLE IF NOT EXISTS devotee_reviews (
          id SERIAL PRIMARY KEY,
          reviewer_name VARCHAR(80) NOT NULL,
          city VARCHAR(80) NOT NULL,
          stay_type VARCHAR(100) NOT NULL,
          rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
          review_text TEXT NOT NULL,
          is_featured BOOLEAN NOT NULL DEFAULT FALSE,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );
      `);

      const countRes = await pool.query<{ count: string }>(
        'SELECT COUNT(*)::text AS count FROM devotee_reviews'
      );
      const existingCount = parseInt(countRes.rows[0]?.count || '0', 10);

      if (existingCount === 0) {
        for (const seed of SEED_REVIEWS) {
          await pool.query(
            `INSERT INTO devotee_reviews (reviewer_name, city, stay_type, rating, review_text, is_featured)
             VALUES ($1, $2, $3, $4, $5, $6)`,
            [seed.name, seed.city, seed.stay, seed.rating, seed.review, seed.isFeatured]
          );
        }
      }
    })().catch((err) => {
      globalForPg.__pgReviewsInitPromise = undefined;
      throw err;
    });
  }
  return globalForPg.__pgReviewsInitPromise;
}

function formatDateLabel(createdAt: Date | string): string {
  try {
    const d = typeof createdAt === 'string' ? new Date(createdAt) : createdAt;
    return d.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return 'Recent Stay';
  }
}

export async function getReviewsAndStats(): Promise<ReviewsSummaryData> {
  await ensureReviewsTable();
  const pool = getPool();

  const [reviewsRes, statsRes] = await Promise.all([
    pool.query<{
      id: number;
      reviewer_name: string;
      city: string;
      stay_type: string;
      rating: number;
      review_text: string;
      is_featured: boolean;
      created_at: Date;
    }>(
      `SELECT id, reviewer_name, city, stay_type, rating, review_text, is_featured, created_at
       FROM devotee_reviews
       ORDER BY created_at DESC, id DESC
       LIMIT 50`
    ),
    pool.query<{
      rating: number;
      cnt: string;
    }>(
      `SELECT rating, COUNT(*)::text AS cnt
       FROM devotee_reviews
       GROUP BY rating`
    ),
  ]);

  const breakdown: Record<1 | 2 | 3 | 4 | 5, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  let totalCount = 0;
  let weightedSum = 0;

  for (const row of statsRes.rows) {
    const star = row.rating as 1 | 2 | 3 | 4 | 5;
    const count = parseInt(row.cnt, 10) || 0;
    if (star >= 1 && star <= 5) {
      breakdown[star] = count;
      totalCount += count;
      weightedSum += star * count;
    }
  }

  const averageRating =
    totalCount > 0 ? Math.round((weightedSum / totalCount) * 10) / 10 : 5.0;

  const reviews: DevoteeReviewRecord[] = reviewsRes.rows.map((r) => ({
    id: r.id,
    name: r.reviewer_name,
    city: r.city,
    stay: r.stay_type,
    rating: r.rating,
    review: r.review_text,
    dateLabel: formatDateLabel(r.created_at),
    createdAt: new Date(r.created_at).toISOString(),
    isFeatured: r.is_featured,
  }));

  return {
    averageRating,
    totalCount,
    ratingBreakdown: breakdown,
    reviews,
  };
}

export async function createReview(input: {
  name: string;
  city: string;
  stayType: string;
  rating: number;
  reviewText: string;
}): Promise<DevoteeReviewRecord> {
  await ensureReviewsTable();
  const pool = getPool();

  const res = await pool.query<{
    id: number;
    reviewer_name: string;
    city: string;
    stay_type: string;
    rating: number;
    review_text: string;
    is_featured: boolean;
    created_at: Date;
  }>(
    `INSERT INTO devotee_reviews (reviewer_name, city, stay_type, rating, review_text, is_featured)
     VALUES ($1, $2, $3, $4, $5, FALSE)
     RETURNING id, reviewer_name, city, stay_type, rating, review_text, is_featured, created_at`,
    [input.name, input.city, input.stayType, input.rating, input.reviewText]
  );

  const row = res.rows[0];
  return {
    id: row.id,
    name: row.reviewer_name,
    city: row.city,
    stay: row.stay_type,
    rating: row.rating,
    review: row.review_text,
    dateLabel: formatDateLabel(row.created_at),
    createdAt: new Date(row.created_at).toISOString(),
    isFeatured: row.is_featured,
  };
}
