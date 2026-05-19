import Database from "better-sqlite3";
import { mkdirSync } from "node:fs";
import { dirname } from "node:path";

const dbPath = process.env.DB_PATH ?? "./data/reviews.db";
mkdirSync(dirname(dbPath), { recursive: true });

export const db = new Database(dbPath);
db.pragma("journal_mode = WAL");

db.exec(`
  CREATE TABLE IF NOT EXISTS reviews (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    repo TEXT NOT NULL,
    pr_number INTEGER NOT NULL,
    pr_title TEXT NOT NULL,
    pr_url TEXT NOT NULL,
    author TEXT NOT NULL,
    score INTEGER NOT NULL,
    summary TEXT NOT NULL,
    issues_json TEXT NOT NULL,
    posted INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
  CREATE INDEX IF NOT EXISTS idx_reviews_repo_pr ON reviews(repo, pr_number);
`);

export type Issue = {
  severity: "low" | "medium" | "high";
  file?: string;
  line?: number;
  message: string;
};

export type ReviewRow = {
  id: number;
  repo: string;
  pr_number: number;
  pr_title: string;
  pr_url: string;
  author: string;
  score: number;
  summary: string;
  issues_json: string;
  posted: number;
  created_at: string;
};

export function insertReview(r: Omit<ReviewRow, "id" | "created_at" | "posted"> & { posted?: boolean }) {
  const stmt = db.prepare(`
    INSERT INTO reviews (repo, pr_number, pr_title, pr_url, author, score, summary, issues_json, posted)
    VALUES (@repo, @pr_number, @pr_title, @pr_url, @author, @score, @summary, @issues_json, @posted)
  `);
  const info = stmt.run({ ...r, posted: r.posted ? 1 : 0 });
  return info.lastInsertRowid as number;
}

export function listReviews(): ReviewRow[] {
  return db.prepare(`SELECT * FROM reviews ORDER BY created_at DESC LIMIT 200`).all() as ReviewRow[];
}

export function getReview(id: number): ReviewRow | undefined {
  return db.prepare(`SELECT * FROM reviews WHERE id = ?`).get(id) as ReviewRow | undefined;
}
