'use client';

import React, { useState, useEffect } from 'react';
import { Star, CheckCircle2, MessageSquarePlus, X, Send, AlertCircle } from 'lucide-react';
import type { ReviewsSummaryData } from '@/lib/reviews-db';

const RATING_LABELS: Record<number, string> = {
  1: 'Needs Improvement',
  2: 'Fair',
  3: 'Good Stay',
  4: 'Very Good',
  5: 'Blessed & Excellent',
};

const STAY_OPTIONS = [
  'Deluxe A/C Room',
  'Comfort Non-A/C Room',
  'Family 4-Bed A/C Suite',
  '3rd Floor Bhakt Niwas Hall #402',
  'General Pilgrim Visit',
];

interface DevoteeReviewsProps {
  initialData: ReviewsSummaryData;
}

export function DevoteeReviews({ initialData }: DevoteeReviewsProps) {
  const [summary, setSummary] = useState<ReviewsSummaryData>(initialData);
  const [isFormOpen, setIsFormOpen] = useState(false);

  // Form state
  const [name, setName] = useState('');
  const [city, setCity] = useState('');
  const [stayType, setStayType] = useState(STAY_OPTIONS[0]);
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [reviewText, setReviewText] = useState('');
  const [websiteHoneypot, setWebsiteHoneypot] = useState('');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  // Keep synced on client hydration if newer reviews arrived
  useEffect(() => {
    fetch('/api/reviews')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data && Array.isArray(data.reviews)) {
          setSummary(data);
        }
      })
      .catch(() => {});
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    setSubmitSuccess(false);

    if (name.trim().length < 2) {
      setSubmitError('Please enter your full name.');
      return;
    }
    if (reviewText.trim().length < 10) {
      setSubmitError('Please write at least 10 characters sharing your stay experience.');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          city: city.trim() || 'Pandharpur Pilgrim',
          stayType,
          rating,
          review: reviewText.trim(),
          website: websiteHoneypot,
        }),
      });

      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || 'Could not submit your rating');
      }

      setSummary({
        averageRating: json.averageRating,
        totalCount: json.totalCount,
        ratingBreakdown: json.ratingBreakdown,
        reviews: json.reviews,
      });

      setName('');
      setCity('');
      setRating(5);
      setReviewText('');
      setSubmitSuccess(true);
      setIsFormOpen(false);
    } catch (err: unknown) {
      setSubmitError(err instanceof Error ? err.message : 'Something went wrong');
    } finally {
      setIsSubmitting(false);
    }
  };

  const activeStars = hoverRating || rating;

  return (
    <section id="reviews" className="py-20 bg-white border-t border-black/[0.06]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-12">
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <div className="inline-flex items-center space-x-2 px-3.5 py-1 rounded-full bg-amber-50 text-amber-900 border border-amber-200 text-xs font-medium">
            <div className="flex text-amber-500">
              {[...Array(5)].map((_, i) => (
                <Star
                  key={i}
                  className={`w-3.5 h-3.5 ${
                    i < Math.round(summary.averageRating)
                      ? 'fill-amber-400 text-amber-400'
                      : 'text-amber-200'
                  }`}
                />
              ))}
            </div>
            <span className="font-semibold">
              {summary.averageRating.toFixed(1)} / 5.0 Rating
            </span>
            <span className="text-amber-700/80">• {summary.totalCount} Reviews</span>
          </div>

          <h2 className="text-3xl sm:text-5xl font-semibold tracking-tight text-[#1d1d1f]">
            Loved by Devotees &amp; Families.
          </h2>
          <p className="text-sm text-[#86868b]">
            Real ratings and feedback from pilgrims visiting Lord Vitthal from across Maharashtra and beyond.
          </p>
        </div>

        {/* Live Rating Overview + Rate Stay CTA Card */}
        <div className="bg-[#f5f5f7] rounded-3xl p-6 sm:p-8 border border-black/[0.06] grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
          {/* Score Summary */}
          <div className="md:col-span-4 text-center md:text-left space-y-2 md:border-r md:border-black/[0.06] md:pr-6">
            <div className="flex items-baseline justify-center md:justify-start space-x-2">
              <span className="text-5xl font-bold tracking-tight text-[#1d1d1f]">
                {summary.averageRating.toFixed(1)}
              </span>
              <span className="text-base text-[#86868b] font-medium">/ 5.0</span>
            </div>
            <div className="flex justify-center md:justify-start space-x-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <Star
                  key={star}
                  className={`w-4 h-4 ${
                    star <= Math.round(summary.averageRating)
                      ? 'fill-amber-400 text-amber-400'
                      : 'text-stone-300'
                  }`}
                />
              ))}
            </div>
            <p className="text-xs text-[#86868b]">
              Based on <strong>{summary.totalCount}</strong> genuine devotee reviews
            </p>
          </div>

          {/* Star Breakdown Bars */}
          <div className="md:col-span-5 space-y-2">
            {([5, 4, 3, 2, 1] as const).map((star) => {
              const count = summary.ratingBreakdown[star] || 0;
              const pct =
                summary.totalCount > 0
                  ? Math.round((count / summary.totalCount) * 100)
                  : 0;
              return (
                <div key={star} className="flex items-center space-x-3 text-xs">
                  <span className="w-8 font-mono font-medium text-[#1d1d1f] shrink-0">
                    {star} ★
                  </span>
                  <div className="flex-1 h-2 bg-white rounded-full overflow-hidden border border-black/[0.04]">
                    <div
                      className="h-full bg-amber-400 rounded-full transition-all duration-500"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <span className="w-8 text-right font-mono text-[#86868b] shrink-0">
                    {count}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Write a Review Button */}
          <div className="md:col-span-3 flex flex-col items-center md:items-end justify-center space-y-2">
            <button
              type="button"
              onClick={() => {
                setIsFormOpen(!isFormOpen);
                setSubmitSuccess(false);
                setSubmitError(null);
              }}
              className="w-full md:w-auto inline-flex items-center justify-center space-x-2 bg-[#0071e3] hover:bg-[#0077ed] text-white px-6 py-3 rounded-full text-xs font-semibold transition-all shadow-sm active:scale-95 cursor-pointer"
            >
              {isFormOpen ? (
                <>
                  <X className="w-4 h-4" />
                  <span>Close Form</span>
                </>
              ) : (
                <>
                  <MessageSquarePlus className="w-4 h-4" />
                  <span>Rate Your Stay</span>
                </>
              )}
            </button>
            <span className="text-[11px] text-[#86868b] text-center md:text-right">
              Stayed with us? Share your blessing &amp; review.
            </span>
          </div>
        </div>

        {/* Success Toast */}
        {submitSuccess && (
          <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>
                <strong>Thank you!</strong> Your rating and review have been saved and published live. 🙏 जय हरी विठ्ठल!
              </span>
            </div>
            <button
              type="button"
              onClick={() => setSubmitSuccess(false)}
              className="text-emerald-700 hover:text-emerald-950 p-1"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Expandable Interactive Rating & Review Form */}
        {isFormOpen && (
          <form
            onSubmit={handleSubmit}
            className="bg-white rounded-3xl p-6 sm:p-8 border border-black/[0.08] shadow-[0_16px_40px_rgba(0,0,0,0.06)] space-y-5"
          >
            <div className="flex items-center justify-between border-b border-black/[0.06] pb-3">
              <div>
                <h3 className="text-lg font-semibold text-[#1d1d1f]">
                  Rate Aarunodya Residency Bhakt Niwas
                </h3>
                <p className="text-xs text-[#86868b]">
                  Your honest rating helps fellow Lord Vitthal devotees choose a comfortable stay.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsFormOpen(false)}
                className="p-1.5 rounded-full hover:bg-[#f5f5f7] text-[#86868b]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {submitError && (
              <div className="p-3 rounded-2xl bg-red-50 border border-red-200 text-red-800 text-xs flex items-center space-x-2">
                <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
                <span>{submitError}</span>
              </div>
            )}

            {/* Interactive Star Rating Selector */}
            <div className="space-y-2">
              <label className="block text-xs font-semibold text-[#1d1d1f]">
                Your Rating:
              </label>
              <div className="flex flex-wrap items-center gap-3">
                <div className="flex items-center space-x-1.5 bg-[#f5f5f7] px-4 py-2.5 rounded-2xl border border-black/[0.04]">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onMouseEnter={() => setHoverRating(star)}
                      onMouseLeave={() => setHoverRating(0)}
                      onClick={() => setRating(star)}
                      aria-label={`Rate ${star} stars`}
                      className="p-0.5 transition-transform hover:scale-110 active:scale-95 cursor-pointer"
                    >
                      <Star
                        className={`w-7 h-7 transition-colors ${
                          star <= activeStars
                            ? 'fill-amber-400 text-amber-400'
                            : 'text-stone-300'
                        }`}
                      />
                    </button>
                  ))}
                </div>
                <span className="text-xs font-semibold text-amber-800 bg-amber-50 px-3 py-1.5 rounded-full border border-amber-200">
                  {activeStars} / 5 — {RATING_LABELS[activeStars]}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-[#1d1d1f]">
                  Your Full Name *
                </label>
                <input
                  type="text"
                  required
                  maxLength={80}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Vitthal Deshpande"
                  className="w-full h-11 px-4 rounded-2xl bg-[#f5f5f7] border border-black/[0.06] text-xs text-[#1d1d1f] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0071e3]/20 focus:border-[#0071e3]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-[#1d1d1f]">
                  City / Town
                </label>
                <input
                  type="text"
                  maxLength={80}
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="e.g. Pune, Maharashtra"
                  className="w-full h-11 px-4 rounded-2xl bg-[#f5f5f7] border border-black/[0.06] text-xs text-[#1d1d1f] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0071e3]/20 focus:border-[#0071e3]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-[#1d1d1f]">
                  Room / Hall Stayed In
                </label>
                <select
                  value={stayType}
                  onChange={(e) => setStayType(e.target.value)}
                  className="w-full h-11 px-4 rounded-2xl bg-[#f5f5f7] border border-black/[0.06] text-xs text-[#1d1d1f] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0071e3]/20 focus:border-[#0071e3]"
                >
                  {STAY_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Anti-spam hidden honeypot */}
            <input
              type="text"
              tabIndex={-1}
              autoComplete="off"
              value={websiteHoneypot}
              onChange={(e) => setWebsiteHoneypot(e.target.value)}
              className="hidden"
              aria-hidden="true"
            />

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-[#1d1d1f]">
                Your Review / Experience *
              </label>
              <textarea
                rows={3}
                required
                maxLength={600}
                value={reviewText}
                onChange={(e) => setReviewText(e.target.value)}
                placeholder="Share about room cleanliness, hot water, elevator access, walking distance to Vitthal Mandir, and hospitality..."
                className="w-full p-4 rounded-2xl bg-[#f5f5f7] border border-black/[0.06] text-xs text-[#1d1d1f] leading-relaxed focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0071e3]/20 focus:border-[#0071e3]"
              />
              <span className="text-[11px] text-[#86868b] block text-right">
                {reviewText.length} / 600
              </span>
            </div>

            <div className="flex items-center justify-end gap-3 pt-1">
              <button
                type="button"
                onClick={() => setIsFormOpen(false)}
                className="px-5 py-2.5 rounded-full bg-[#f5f5f7] hover:bg-stone-200 text-[#1d1d1f] text-xs font-medium transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex items-center space-x-2 bg-[#0071e3] hover:bg-[#0077ed] text-white px-6 py-2.5 rounded-full text-xs font-semibold shadow-sm transition-all active:scale-95 disabled:opacity-60 cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                <span>{isSubmitting ? 'Submitting…' : 'Submit Rating & Review'}</span>
              </button>
            </div>
          </form>
        )}

        {/* Reviews Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {summary.reviews.map((r) => (
            <div
              key={r.id}
              className="bg-[#f5f5f7] rounded-3xl p-7 border border-black/[0.06] flex flex-col justify-between space-y-4 hover:shadow-[0_12px_32px_rgba(0,0,0,0.04)] transition-all"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex text-amber-500">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        className={`w-3.5 h-3.5 ${
                          star <= r.rating
                            ? 'fill-amber-400 text-amber-400'
                            : 'text-stone-300'
                        }`}
                      />
                    ))}
                  </div>
                  <span className="text-[11px] text-[#86868b] font-medium truncate">
                    {r.stay}
                  </span>
                </div>

                <p className="text-xs sm:text-sm text-[#1d1d1f] leading-relaxed italic">
                  &ldquo;{r.review}&rdquo;
                </p>
              </div>

              <div className="pt-3 border-t border-black/[0.06] flex items-center justify-between gap-2">
                <div>
                  <h4 className="text-xs font-semibold text-[#1d1d1f] flex items-center space-x-1">
                    <span>{r.name}</span>
                    <CheckCircle2 className="w-3 h-3 text-emerald-600 shrink-0" />
                  </h4>
                  <span className="text-[11px] text-[#86868b]">
                    {r.city} • {r.dateLabel}
                  </span>
                </div>
                <span className="text-[10px] uppercase tracking-wider font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200 shrink-0">
                  {r.isFeatured ? 'Verified Stay' : 'Guest Review'}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
