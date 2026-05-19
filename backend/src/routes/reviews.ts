import { Router } from "express";
import { getReview, listReviews } from "../db.js";
import { runReview } from "../services/review.js";

export const reviewsRouter = Router();

reviewsRouter.get("/reviews", (_req, res) => {
  const rows = listReviews().map((r) => ({
    id: r.id,
    repo: r.repo,
    pr_number: r.pr_number,
    pr_title: r.pr_title,
    pr_url: r.pr_url,
    author: r.author,
    score: r.score,
    created_at: r.created_at,
  }));
  res.json(rows);
});

reviewsRouter.get("/reviews/:id", (req, res) => {
  const row = getReview(Number(req.params.id));
  if (!row) return res.status(404).json({ error: "not found" });
  const { issues_json, ...rest } = row;
  res.json({ ...rest, posted: !!row.posted, issues: JSON.parse(issues_json) });
});

reviewsRouter.post("/reviews/:id/rerun", async (req, res) => {
  const row = getReview(Number(req.params.id));
  if (!row) return res.status(404).json({ error: "not found" });
  try {
    const out = await runReview({
      repo: row.repo,
      pr_number: row.pr_number,
      pr_title: row.pr_title,
      pr_url: row.pr_url,
      author: row.author,
    });
    res.json({ id: out.id, score: out.score, issues: out.issues.length });
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    res.status(500).json({ error: msg });
  }
});
