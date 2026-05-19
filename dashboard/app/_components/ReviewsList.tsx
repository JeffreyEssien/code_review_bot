"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowUpDown, GitPullRequest, Search } from "lucide-react";
import type { ReviewListItem } from "@/lib/api";

function scoreColor(score: number) {
  if (score >= 80) return "bg-emerald-50 text-emerald-700 ring-emerald-200";
  if (score >= 60) return "bg-amber-50 text-amber-700 ring-amber-200";
  return "bg-red-50 text-red-700 ring-red-200";
}

type SortKey = "date" | "score";

export function ReviewsList({ reviews }: { reviews: ReviewListItem[] }) {
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<SortKey>("date");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = q
      ? reviews.filter((r) =>
          [r.pr_title, r.repo, r.author, String(r.pr_number)]
            .join(" ")
            .toLowerCase()
            .includes(q),
        )
      : reviews.slice();
    list.sort((a, b) =>
      sort === "score"
        ? b.score - a.score
        : new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
    );
    return list;
  }, [reviews, query, sort]);

  return (
    <div className="fade-up">
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 sm:max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search PR title, repo, or author…"
            className="w-full rounded-lg border border-neutral-200 bg-white py-2 pl-9 pr-3 text-sm placeholder:text-neutral-400 focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-100"
          />
        </div>
        <button
          onClick={() => setSort((s) => (s === "date" ? "score" : "date"))}
          className="inline-flex items-center gap-1.5 self-start rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm font-medium text-neutral-700 hover:bg-neutral-50"
        >
          <ArrowUpDown className="h-3.5 w-3.5" />
          Sort: {sort === "date" ? "Most recent" : "Highest score"}
        </button>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-xl border border-dashed border-neutral-300 bg-white p-12 text-center">
          <GitPullRequest className="mx-auto h-8 w-8 text-neutral-300" />
          <p className="mt-3 text-sm text-neutral-600">
            {query ? "No matches for your search." : "No reviews yet."}
          </p>
          {!query && (
            <p className="mt-1 text-xs text-neutral-500">
              Open a pull request and the bot will read it.
            </p>
          )}
        </div>
      ) : (
        <ul className="grid gap-3">
          {filtered.map((r, i) => (
            <li
              key={r.id}
              className="fade-up"
              style={{ animationDelay: `${Math.min(i * 40, 400)}ms` }}
            >
              <Link
                href={`/reviews/${r.id}`}
                className="group flex items-center gap-4 rounded-xl border border-neutral-200 bg-white p-4 transition-all hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-md"
              >
                <span
                  className={`inline-flex h-12 w-14 shrink-0 items-center justify-center rounded-lg ring-1 ring-inset text-base font-semibold tabular-nums ${scoreColor(
                    r.score,
                  )}`}
                >
                  {r.score}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[15px] font-medium text-neutral-900 group-hover:text-indigo-700">
                    {r.pr_title}
                  </p>
                  <p className="mt-0.5 flex items-center gap-1.5 truncate text-sm text-neutral-500">
                    <GitPullRequest className="h-3.5 w-3.5 shrink-0" />
                    <span className="truncate">
                      {r.repo} · #{r.pr_number} · {r.author}
                    </span>
                  </p>
                </div>
                <span className="shrink-0 text-sm text-neutral-500">
                  {new Date(r.created_at).toLocaleDateString(undefined, {
                    month: "short",
                    day: "numeric",
                  })}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
