import { getReviews } from "@/lib/api";
import { Activity, Sparkles, AlertTriangle, ScanLine } from "lucide-react";
import { StatCard } from "./_components/StatCard";
import { ReviewsList } from "./_components/ReviewsList";

export default async function HomePage() {
  let reviews: Awaited<ReturnType<typeof getReviews>> = [];
  let error: string | null = null;
  try {
    reviews = await getReviews();
  } catch (e) {
    error = e instanceof Error ? e.message : String(e);
  }

  const total = reviews.length;
  const avg = total
    ? Math.round(reviews.reduce((s, r) => s + r.score, 0) / total)
    : 0;
  const highRisk = reviews.filter((r) => r.score < 60).length;
  const lastSeen = total
    ? new Date(
        Math.max(...reviews.map((r) => new Date(r.created_at).getTime())),
      ).toLocaleDateString(undefined, { month: "short", day: "numeric" })
    : "—";

  return (
    <main className="min-h-screen">
      <section className="hero-gradient border-b border-neutral-200">
        <div className="mx-auto max-w-6xl px-6 py-14">
          <div className="fade-up flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-indigo-600">
            <Sparkles className="h-3.5 w-3.5" />
            AI-powered · live
          </div>
          <h1 className="fade-up mt-3 text-4xl font-semibold tracking-tight sm:text-5xl">
            Code Review Bot
          </h1>
          <p className="fade-up mt-3 max-w-xl text-base text-neutral-600">
            Pull requests, read carefully. Every PR is reviewed by Gemini, posted
            back to GitHub, and archived here for you to skim.
          </p>
        </div>
      </section>

      <section className="mx-auto -mt-8 max-w-6xl px-6">
        <div className="fade-up grid grid-cols-2 gap-3 sm:grid-cols-4">
          <StatCard
            label="Reviews"
            value={total}
            icon={ScanLine}
            tone="neutral"
            hint="all time"
          />
          <StatCard
            label="Avg quality"
            value={total ? `${avg}` : "—"}
            icon={Activity}
            tone={avg >= 80 ? "good" : avg >= 60 ? "warn" : "bad"}
            hint="out of 100"
          />
          <StatCard
            label="Needs attention"
            value={highRisk}
            icon={AlertTriangle}
            tone={highRisk > 0 ? "bad" : "good"}
            hint="score < 60"
          />
          <StatCard
            label="Last review"
            value={lastSeen}
            icon={Sparkles}
            tone="neutral"
            hint="most recent"
          />
        </div>
      </section>

      <section className="mx-auto mt-10 max-w-6xl px-6 pb-16">
        <div className="mb-5 flex items-baseline justify-between">
          <h2 className="text-lg font-semibold tracking-tight">Recent reviews</h2>
          {total > 0 && (
            <span className="text-sm text-neutral-500">{total} total</span>
          )}
        </div>

        {error ? (
          <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-800">
            <p className="font-medium">Can&apos;t reach the backend</p>
            <p className="mt-1 font-mono text-xs opacity-80">{error}</p>
          </div>
        ) : (
          <ReviewsList reviews={reviews} />
        )}
      </section>
    </main>
  );
}
