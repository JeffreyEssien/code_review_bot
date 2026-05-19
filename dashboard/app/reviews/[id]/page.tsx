import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  CircleDot,
  ExternalLink,
  FileCode,
  ShieldAlert,
  TriangleAlert,
} from "lucide-react";
import { getReview, type Issue, type ReviewDetail } from "@/lib/api";
import { RerunButton } from "./RerunButton";
import { CopyButton } from "./CopyButton";

function scoreTone(score: number) {
  if (score >= 80) return { text: "text-emerald-700", ring: "ring-emerald-200", bg: "bg-emerald-50" };
  if (score >= 60) return { text: "text-amber-700", ring: "ring-amber-200", bg: "bg-amber-50" };
  return { text: "text-red-700", ring: "ring-red-200", bg: "bg-red-50" };
}

const severityMeta = {
  high: { color: "border-red-200 bg-red-50 text-red-800", icon: ShieldAlert, label: "High" },
  medium: { color: "border-amber-200 bg-amber-50 text-amber-800", icon: TriangleAlert, label: "Medium" },
  low: { color: "border-neutral-200 bg-neutral-50 text-neutral-700", icon: CircleDot, label: "Low" },
} as const;

function groupBySeverity(issues: Issue[]) {
  const order: Array<keyof typeof severityMeta> = ["high", "medium", "low"];
  return order
    .map((sev) => ({ sev, items: issues.filter((i) => i.severity === sev) }))
    .filter((g) => g.items.length > 0);
}

export default async function ReviewPage({ params }: { params: { id: string } }) {
  const review: ReviewDetail = await getReview(Number(params.id)).catch(() => {
    notFound();
  }) as ReviewDetail;

  const tone = scoreTone(review.score);
  const groups = groupBySeverity(review.issues);
  const counts = {
    high: review.issues.filter((i) => i.severity === "high").length,
    medium: review.issues.filter((i) => i.severity === "medium").length,
    low: review.issues.filter((i) => i.severity === "low").length,
  };

  return (
    <main className="min-h-screen">
      <div className="hero-gradient border-b border-neutral-200">
        <div className="mx-auto max-w-4xl px-6 py-8">
          <Link
            href="/"
            className="fade-up inline-flex items-center gap-1.5 text-sm text-neutral-600 hover:text-neutral-900"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            All reviews
          </Link>

          <div className="fade-up mt-5 flex items-start justify-between gap-6">
            <div className="min-w-0">
              <p className="flex items-center gap-1.5 text-sm text-neutral-500">
                <FileCode className="h-3.5 w-3.5" />
                {review.repo} · #{review.pr_number} · {review.author}
              </p>
              <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
                {review.pr_title}
              </h1>
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${
                    review.posted
                      ? "bg-emerald-50 text-emerald-700 ring-emerald-200"
                      : "bg-neutral-100 text-neutral-600 ring-neutral-200"
                  }`}
                >
                  <CheckCircle2 className="h-3 w-3" />
                  {review.posted ? "Posted to GitHub" : "Dry run"}
                </span>
                {counts.high > 0 && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-red-50 px-2.5 py-1 text-xs font-medium text-red-700 ring-1 ring-inset ring-red-200">
                    {counts.high} high
                  </span>
                )}
                {counts.medium > 0 && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-700 ring-1 ring-inset ring-amber-200">
                    {counts.medium} medium
                  </span>
                )}
                {counts.low > 0 && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-neutral-100 px-2.5 py-1 text-xs font-medium text-neutral-700 ring-1 ring-inset ring-neutral-200">
                    {counts.low} low
                  </span>
                )}
              </div>
            </div>

            <div
              className={`shrink-0 rounded-2xl px-5 py-3 text-center ring-1 ring-inset ${tone.bg} ${tone.ring}`}
            >
              <div className={`text-4xl font-bold tabular-nums ${tone.text}`}>
                {review.score}
              </div>
              <div className="text-xs text-neutral-500">/ 100</div>
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-4xl px-6 py-10">
        <section className="fade-up rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
            Summary
          </h2>
          <p className="mt-3 text-[15px] leading-relaxed text-neutral-800">
            {review.summary}
          </p>
        </section>

        <section className="mt-8">
          <h2 className="mb-4 flex items-baseline gap-2">
            <span className="text-lg font-semibold tracking-tight">Issues</span>
            <span className="text-sm text-neutral-500">
              {review.issues.length} flagged
            </span>
          </h2>

          {review.issues.length === 0 ? (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-6 text-center">
              <CheckCircle2 className="mx-auto h-6 w-6 text-emerald-600" />
              <p className="mt-2 text-sm font-medium text-emerald-900">
                No issues flagged. Looks good.
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              {groups.map(({ sev, items }) => {
                const meta = severityMeta[sev];
                const Icon = meta.icon;
                return (
                  <div key={sev}>
                    <div className="mb-2 flex items-center gap-2">
                      <Icon className="h-4 w-4 text-neutral-500" />
                      <h3 className="text-sm font-medium text-neutral-700">
                        {meta.label}
                      </h3>
                      <span className="text-xs text-neutral-500">{items.length}</span>
                    </div>
                    <ul className="space-y-2">
                      {items.map((issue, i) => (
                        <li
                          key={i}
                          className="fade-up group rounded-xl border border-neutral-200 bg-white p-4 transition-shadow hover:shadow-sm"
                          style={{ animationDelay: `${i * 30}ms` }}
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-2">
                                <span
                                  className={`inline-flex items-center rounded-md border px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${meta.color}`}
                                >
                                  {meta.label}
                                </span>
                                {issue.file && (
                                  <span className="font-mono text-xs text-neutral-500">
                                    {issue.file}
                                    {issue.line ? `:${issue.line}` : ""}
                                  </span>
                                )}
                              </div>
                              <p className="mt-2 text-sm leading-relaxed text-neutral-800">
                                {issue.message}
                              </p>
                            </div>
                            <div className="opacity-0 transition-opacity group-hover:opacity-100">
                              <CopyButton text={issue.message} />
                            </div>
                          </div>
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <footer className="mt-10 flex items-center justify-between border-t border-neutral-200 pt-6">
          <a
            href={review.pr_url}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-indigo-600 hover:text-indigo-700"
          >
            Open on GitHub
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
          <RerunButton id={review.id} />
        </footer>
      </div>
    </main>
  );
}
