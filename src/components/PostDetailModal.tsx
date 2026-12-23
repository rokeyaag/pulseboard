"use client";

import { useState } from "react";
import { ArrowLeft, CheckCircle2, MapPin, Send, Share2, ThumbsUp } from "lucide-react";
import { formatRelativeTime } from "@/lib/demo-data";
import { TRANSLATIONS, type AppLang } from "@/lib/i18n";
import type { Post, PostStatus, PostType } from "@/types/pulseboard";

interface PostDetailModalProps {
  post: Post;
  guestName: string;
  isThanked: boolean;
  lang: AppLang;
  onBack: () => void;
  onSendReply: (postId: string, message: string) => Promise<void>;
  onToggleStatus: (postId: string, nextStatus: PostStatus) => Promise<void>;
  onToggleHelpful: (post: Post) => void;
  onShare: (post: Post) => void;
}

export function PostDetailModal({
  post,
  guestName,
  isThanked,
  lang,
  onBack,
  onSendReply,
  onToggleStatus,
  onToggleHelpful,
  onShare,
}: PostDetailModalProps) {
  const [replyText, setReplyText] = useState("");
  const [sending, setSending] = useState(false);
  const t = TRANSLATIONS[lang];

  const typeLabel: Record<PostType, string> = {
    "Need Help": t.needHelp,
    Offering: t.offering,
    Update: t.update,
  };

  async function handleReplySubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = replyText.trim();
    if (!trimmed || sending) return;
    setSending(true);
    try {
      await onSendReply(post.id, trimmed);
      setReplyText("");
    } finally {
      setSending(false);
    }
  }

  const nextStatus: PostStatus =
    post.status === "open" ? "resolved" : "open";

  return (
    <section aria-label="Post details" className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-teal-700 hover:text-teal-900"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{t.backToBoard}</span>
        </button>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => onToggleHelpful(post)}
            aria-pressed={isThanked}
            className={`inline-flex items-center gap-1 rounded-xl border px-2.5 py-1.5 text-xs font-semibold transition ${
              isThanked
                ? "bg-teal-50 border-teal-300 text-teal-800"
                : "bg-white border-slate-200 text-slate-700"
            }`}
          >
            <ThumbsUp className="w-3.5 h-3.5" />
            <span>
              {t.helpful} ({post.helpful_count})
            </span>
          </button>

          <button
            type="button"
            onClick={() => onShare(post)}
            className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700"
          >
            <Share2 className="w-3.5 h-3.5" />
            <span>{t.share}</span>
          </button>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3 shadow-sm">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-800">
              {typeLabel[post.type]}
            </span>
            <span className="text-xs font-medium text-slate-500">
              #{post.circle}
            </span>
          </div>

          <button
            type="button"
            onClick={() => onToggleStatus(post.id, nextStatus)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-100"
          >
            <CheckCircle2 className="w-3.5 h-3.5 text-teal-700" />
            <span>
              {post.status === "open" ? t.markResolved : t.reopenCard}
            </span>
          </button>
        </div>

        <h2 className="text-lg font-bold text-slate-900">{post.title}</h2>
        <p className="text-sm text-slate-700 leading-relaxed">
          {post.description || t.noDetails}
        </p>

        <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-slate-100 text-xs text-slate-500">
          <span>
            {t.postedBy}{" "}
            <strong className="text-slate-700">{post.author_name}</strong>
          </span>
          <span className="inline-flex items-center gap-1">
            <MapPin className="w-3.5 h-3.5" />
            {post.area}
          </span>
          <span>{formatRelativeTime(post.created_at)}</span>
        </div>
      </div>

      <div className="space-y-2.5">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
          {t.responses} ({post.replies.length})
        </h3>

        {post.replies.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 bg-white p-4 text-center text-xs text-slate-500">
            {t.noResponses} <strong>{guestName}</strong>!
          </div>
        ) : (
          <div className="space-y-2">
            {post.replies.map((reply) => (
              <div
                key={reply.id}
                className="rounded-xl border border-slate-200 bg-white p-3 text-sm"
              >
                <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
                  <strong className="text-slate-800">{reply.author_name}</strong>
                  <span>{formatRelativeTime(reply.created_at)}</span>
                </div>
                <p className="text-slate-700">{reply.message}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      <form onSubmit={handleReplySubmit} className="flex gap-2 pt-1">
        <input
          type="text"
          value={replyText}
          onChange={(e) => setReplyText(e.target.value)}
          placeholder={t.replyPlaceholder}
          aria-label="Reply message"
          className="flex-1 rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none"
        />
        <button
          type="submit"
          disabled={sending || !replyText.trim()}
          className="inline-flex items-center gap-1.5 rounded-xl bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
        >
          <Send className="w-4 h-4" />
          <span>{t.send}</span>
        </button>
      </form>
    </section>
  );
}
