"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { RefreshCw } from "lucide-react";

export function RerunButton({ id }: { id: number }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [err, setErr] = useState<string | null>(null);

  const base = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001";

  async function rerun() {
    setErr(null);
    try {
      const r = await fetch(`${base}/api/reviews/${id}/rerun`, { method: "POST" });
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      startTransition(() => router.refresh());
    } catch (e) {
      setErr(e instanceof Error ? e.message : String(e));
    }
  }

  return (
    <div className="flex items-center gap-3">
      {err && <span className="text-xs text-red-600">{err}</span>}
      <button
        onClick={rerun}
        disabled={pending}
        className="inline-flex items-center gap-1.5 rounded-lg bg-neutral-900 px-3.5 py-2 text-sm font-medium text-white shadow-sm transition-all hover:bg-neutral-800 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
      >
        <RefreshCw className={`h-3.5 w-3.5 ${pending ? "animate-spin" : ""}`} />
        {pending ? "Re-running…" : "Re-run review"}
      </button>
    </div>
  );
}
