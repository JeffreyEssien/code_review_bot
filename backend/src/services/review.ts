import { fetchPrDiff, formatReviewBody, postReviewComment } from "./github.js";
import { reviewDiff } from "./gemini.js";
import { insertReview } from "../db.js";

export type ReviewInput = {
  repo: string;
  pr_number: number;
  pr_title?: string;
  pr_url?: string;
  author?: string;
};

export async function runReview(input: ReviewInput) {
  const [owner, name] = input.repo.split("/");
  if (!owner || !name) throw new Error("repo must be owner/name");

  const diff = await fetchPrDiff(owner, name, input.pr_number);
  const result = await reviewDiff(diff);
  const body = formatReviewBody(result);
  await postReviewComment(owner, name, input.pr_number, body);

  const id = insertReview({
    repo: input.repo,
    pr_number: input.pr_number,
    pr_title: input.pr_title ?? `PR #${input.pr_number}`,
    pr_url: input.pr_url ?? `https://github.com/${input.repo}/pull/${input.pr_number}`,
    author: input.author ?? "unknown",
    score: result.score,
    summary: result.summary,
    issues_json: JSON.stringify(result.issues),
    posted: process.env.DRY_RUN !== "true",
  });

  return { id, score: result.score, issues: result.issues };
}
