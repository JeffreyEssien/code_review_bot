const BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001";

export type ReviewListItem = {
  id: number;
  repo: string;
  pr_number: number;
  pr_title: string;
  pr_url: string;
  author: string;
  score: number;
  created_at: string;
};

export type Issue = {
  severity: "low" | "medium" | "high";
  file?: string;
  line?: number;
  message: string;
};

export type ReviewDetail = ReviewListItem & {
  summary: string;
  issues: Issue[];
  posted: boolean;
};

export async function getReviews(): Promise<ReviewListItem[]> {
  const r = await fetch(`${BASE}/api/reviews`, { cache: "no-store" });
  if (!r.ok) throw new Error(`reviews: ${r.status}`);
  return r.json();
}

export async function getReview(id: number): Promise<ReviewDetail> {
  const r = await fetch(`${BASE}/api/reviews/${id}`, { cache: "no-store" });
  if (!r.ok) throw new Error(`review: ${r.status}`);
  return r.json();
}
