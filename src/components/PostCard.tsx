"use client";

import { CheckCircle2, MapPin, MessageSquare } from "lucide-react";
import { formatRelativeTime } from "@/lib/demo-data";
import type { Post, PostType } from "@/types/pulseboard";

interface PostCardProps {
  post: Post;
  highContrast: boolean;
  onOpenDetail: (post: Post) => void;
}

const TYPE_STYLES: Record<PostType, string> = {
  "Need Help": "bg-rose-50 text-rose-700 border-rose-200",
  Offering: "bg-emerald-50 text-emerald-700 border-emerald-200",
  Update: "bg-amber-50 text-amber-800 border-amber-200",
};

export function PostCard({ post, highContrast, onOpenDetail }: PostCardProps) {
  const isResolved = post.status === "resolved";

  return (
    <article
      className={`rounded-2xl bg-white p-4 transition shadow-sm ${
        highContrast
          ? "border-2 border-slate-900"
          : "border border-slate-200 hover:border-slate-300"
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <span
          className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
            TYPE_STYLES[post.type]
          }`}
        >
          {post.type}
        </span>

        <span
          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium ${
            isResolved
              ? "bg-slate-100 text-slate-600"
              : "bg-teal-50 text-teal-700"
          }`}
        >
          {isResolved && <CheckCircle2 className="w-3.5 h-3.5" />}
          {isResolved ? "Resolved" : "Open"}
        </span>
      </div>

      <h2 className="mt-2.5 text-base font-bold text-slate-900 leading-snug">
        {post.title}
      </h2>

      {post.description && (
        <p className="mt-1 text-sm text-slate-600 leading-relaxed line-clamp-2">
          {post.description}
        </p>
      )}

      <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-xs text-slate-500 min-w-0">
          <MapPin className="w-3.5 h-3.5 shrink-0 text-slate-400" />
          <span className="truncate">
            {post.area} · {formatRelativeTime(post.created_at)}
          </span>
        </div>

        <button
          type="button"
          onClick={() => onOpenDetail(post)}
          className="inline-flex items-center gap-1.5 rounded-xl bg-teal-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-teal-800 active:scale-[0.98] transition shrink-0"
        >
          <MessageSquare className="w-3.5 h-3.5" />
          <span>
            {post.type === "Need Help" ? "I Can Help" : "Respond"} (
            {post.replies.length})
          </span>
        </button>
      </div>
    </article>
  );
}
