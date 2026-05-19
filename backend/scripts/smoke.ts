import "dotenv/config";
import { insertReview, listReviews, getReview } from "../src/db.js";
import { formatReviewBody } from "../src/services/github.js";

const id = insertReview({
  repo: "octocat/hello-world",
  pr_number: 42,
  pr_title: "Add greeting",
  pr_url: "https://github.com/octocat/hello-world/pull/42",
  author: "octocat",
  score: 78,
  summary: "Mostly fine. Minor naming nit and a missing null check.",
  issues_json: JSON.stringify([
    { severity: "medium", file: "src/greet.ts", line: 12, message: "Null check missing on user input" },
    { severity: "low", file: "src/greet.ts", line: 5, message: "Rename `x` to something descriptive" },
  ]),
  posted: false,
});

console.log("inserted id:", id);
console.log("list count:", listReviews().length);
const row = getReview(id)!;
console.log("got row score:", row.score);
console.log("\nformatted comment preview:\n");
console.log(
  formatReviewBody({
    summary: row.summary,
    score: row.score,
    issues: JSON.parse(row.issues_json),
  }),
);
