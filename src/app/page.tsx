"use client";

import { useEffect, useState } from "react";
import { AccessibilityBar } from "@/components/AccessibilityBar";
import { BottomNav } from "@/components/BottomNav";
import { CircleSwitcher } from "@/components/CircleSwitcher";
import { FilterChips } from "@/components/FilterChips";
import { PostCard } from "@/components/PostCard";
import { PostDetailModal } from "@/components/PostDetailModal";
import { QuickPostForm } from "@/components/QuickPostForm";
import {
  addReply,
  createPost,
  fetchPosts,
  updateHelpfulCount,
  updatePostStatus,
} from "@/lib/posts-service";
import { isSupabaseEnabled, supabase } from "@/lib/supabase";
import type {
  CreatePostInput,
  FilterType,
  Post,
  PostStatus,
  TabType,
} from "@/types/pulseboard";

const PREFS_KEY = "pulseboard_prefs_v1";

interface StoredPrefs {
  guestName?: string;
  largeText?: boolean;
  highContrast?: boolean;
  thankedIds?: string[];
}

export default function HomePage() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<TabType>("feed");
  const [activeCircle, setActiveCircle] = useState("All Circles");
  const [activeFilter, setActiveFilter] = useState<FilterType>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [openOnly, setOpenOnly] = useState(false);
  const [selectedPostId, setSelectedPostId] = useState<string | null>(null);
  const [guestName, setGuestName] = useState("Guest Builder");
  const [largeText, setLargeText] = useState(false);
  const [highContrast, setHighContrast] = useState(false);
  const [thankedIds, setThankedIds] = useState<string[]>([]);
  const [toast, setToast] = useState<string | null>(null);

  function notify(message: string) {
    setToast(message);
    setTimeout(() => {
      setToast((current) => (current === message ? null : current));
    }, 3000);
  }

  function savePrefs(next: StoredPrefs) {
    if (typeof window === "undefined") return;
    try {
      const currentRaw = window.localStorage.getItem(PREFS_KEY);
      const current = currentRaw ? (JSON.parse(currentRaw) as StoredPrefs) : {};
      window.localStorage.setItem(
        PREFS_KEY,
        JSON.stringify({ ...current, ...next })
      );
    } catch {
      // Ignore storage errors
    }
  }

  async function loadPosts() {
    const data = await fetchPosts();
    setPosts(data);
    setLoading(false);
  }

  useEffect(() => {
    // Hydrate saved guest preferences & optional shared deep link
    try {
      const rawPrefs = window.localStorage.getItem(PREFS_KEY);
      if (rawPrefs) {
        const parsed = JSON.parse(rawPrefs) as StoredPrefs;
        if (parsed.guestName) setGuestName(parsed.guestName);
        if (typeof parsed.largeText === "boolean") setLargeText(parsed.largeText);
        if (typeof parsed.highContrast === "boolean") {
          setHighContrast(parsed.highContrast);
        }
        if (Array.isArray(parsed.thankedIds)) setThankedIds(parsed.thankedIds);
      }
      const params = new URLSearchParams(window.location.search);
      const circleParam = params.get("circle");
      const postParam = params.get("post");
      if (circleParam) setActiveCircle(circleParam);
      if (postParam) setSelectedPostId(postParam);
    } catch {
      // Ignore malformed storage or URL params
    }

    void loadPosts();

    if (!supabase) return;

    const channel = supabase
      .channel("pulseboard-live")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "posts" },
        () => {
          void loadPosts();
        }
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "replies" },
        () => {
          void loadPosts();
        }
      )
      .subscribe();

    return () => {
      void supabase?.removeChannel(channel);
    };
  }, []);

  function handleChangeGuestName(name: string) {
    setGuestName(name);
    savePrefs({ guestName: name });
  }

  function handleToggleLargeText() {
    setLargeText((prev) => {
      const next = !prev;
      savePrefs({ largeText: next });
      return next;
    });
  }

  function handleToggleHighContrast() {
    setHighContrast((prev) => {
      const next = !prev;
      savePrefs({ highContrast: next });
      return next;
    });
  }

  async function handleCreatePost(input: CreatePostInput) {
    const created = await createPost(input);
    setPosts((prev) => [created, ...prev]);
    setActiveTab("feed");
    setActiveCircle(created.circle);
    setActiveFilter("All");
    notify("Your card is now live on the community board!");
  }

  async function handleSendReply(postId: string, message: string) {
    const reply = await addReply(postId, guestName, message);
    setPosts((prev) =>
      prev.map((post) =>
        post.id === postId
          ? { ...post, replies: [...post.replies, reply] }
          : post
      )
    );
    notify("Response sent!");
  }

  async function handleToggleStatus(postId: string, nextStatus: PostStatus) {
    await updatePostStatus(postId, nextStatus);
    setPosts((prev) =>
      prev.map((post) =>
        post.id === postId ? { ...post, status: nextStatus } : post
      )
    );
    notify(
      nextStatus === "resolved"
        ? "Marked as resolved!"
        : "Card reopened."
    );
  }

  async function handleToggleHelpful(post: Post) {
    const alreadyThanked = thankedIds.includes(post.id);
    const nextCount = alreadyThanked
      ? Math.max(0, post.helpful_count - 1)
      : post.helpful_count + 1;
    const nextThanked = alreadyThanked
      ? thankedIds.filter((id) => id !== post.id)
      : [...thankedIds, post.id];

    setThankedIds(nextThanked);
    savePrefs({ thankedIds: nextThanked });
    setPosts((prev) =>
      prev.map((p) =>
        p.id === post.id ? { ...p, helpful_count: nextCount } : p
      )
    );

    await updateHelpfulCount(post.id, nextCount);
  }

  async function handleShare(post: Post) {
    if (typeof window === "undefined") return;
    const url = new URL(window.location.href);
    url.searchParams.set("circle", post.circle);
    url.searchParams.set("post", post.id);
    const shareUrl = url.toString();

    if (navigator.share) {
      try {
        await navigator.share({
          title: `PulseBoard: ${post.title}`,
          text: `${post.type} in #${post.circle} (${post.area})`,
          url: shareUrl,
        });
        return;
      } catch {
        // User cancelled or native share unavailable; fall back to clipboard
      }
    }

    try {
      await navigator.clipboard.writeText(shareUrl);
      notify("Card link copied to clipboard!");
    } catch {
      notify("Copy failed—please copy the URL from your browser.");
    }
  }

  const selectedPost = posts.find((p) => p.id === selectedPostId) ?? null;
  const availableCircles = Array.from(new Set(posts.map((p) => p.circle)));
  const normalizedQuery = searchQuery.trim().toLowerCase();

  // Single-pass filter across circle, status, category, and search query
  const filteredPosts = posts.filter((post) => {
    if (activeCircle !== "All Circles" && post.circle !== activeCircle) {
      return false;
    }
    if (openOnly && post.status !== "open") {
      return false;
    }
    if (activeFilter !== "All" && post.type !== activeFilter) {
      return false;
    }
    if (normalizedQuery) {
      const haystack =
        `${post.title} ${post.description} ${post.area} ${post.circle}`.toLowerCase();
      if (!haystack.includes(normalizedQuery)) {
        return false;
      }
    }
    return true;
  });

  const activityPosts = posts.filter(
    (post) =>
      post.author_name === guestName ||
      post.replies.some((reply) => reply.author_name === guestName)
  );

  return (
    <div
      className={`min-h-screen bg-slate-100 flex justify-center ${
        largeText ? "large-text-mode" : ""
      }`}
    >
      <div className="w-full max-w-md min-h-screen bg-slate-50 shadow-xl flex flex-col border-x border-slate-200">
        <AccessibilityBar
          guestName={guestName}
          onChangeGuestName={handleChangeGuestName}
          largeText={largeText}
          onToggleLargeText={handleToggleLargeText}
          highContrast={highContrast}
          onToggleHighContrast={handleToggleHighContrast}
          isLiveDb={isSupabaseEnabled}
        />

        <header className="bg-white border-b border-slate-200 px-4 pt-3 pb-2.5 sticky top-0 z-10 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h1 className="text-xl font-extrabold tracking-tight text-slate-900">
                PulseBoard
              </h1>
              <p className="text-xs text-slate-500">
                Community Micro-Help &amp; Updates
              </p>
            </div>
            <span className="rounded-full bg-teal-50 px-2.5 py-1 text-xs font-semibold text-teal-800">
              {isSupabaseEnabled ? "Live DB" : "Demo Mode"}
            </span>
          </div>

          {activeTab === "feed" && !selectedPost && (
            <>
              <CircleSwitcher
                activeCircle={activeCircle}
                availableCircles={availableCircles}
                onSelectCircle={setActiveCircle}
              />
              <FilterChips
                activeFilter={activeFilter}
                onSelectFilter={setActiveFilter}
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
                openOnly={openOnly}
                onToggleOpenOnly={() => setOpenOnly((v) => !v)}
              />
            </>
          )}
        </header>

        <main className="flex-1 p-4 space-y-3">
          {toast && (
            <div
              role="status"
              className="rounded-xl bg-slate-900 px-3.5 py-2.5 text-xs font-medium text-white shadow"
            >
              {toast}
            </div>
          )}

          {selectedPost ? (
            <PostDetailModal
              post={selectedPost}
              guestName={guestName}
              isThanked={thankedIds.includes(selectedPost.id)}
              onBack={() => setSelectedPostId(null)}
              onSendReply={handleSendReply}
              onToggleStatus={handleToggleStatus}
              onToggleHelpful={handleToggleHelpful}
              onShare={handleShare}
            />
          ) : activeTab === "feed" ? (
            loading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((item) => (
                  <div
                    key={item}
                    className="h-32 rounded-2xl bg-slate-200/70 animate-pulse"
                  />
                ))}
              </div>
            ) : filteredPosts.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
                No matching cards found. Clear filters or tap{" "}
                <strong>Quick Post</strong> below to create one!
              </div>
            ) : (
              <div className="space-y-3">
                {filteredPosts.map((post) => (
                  <PostCard
                    key={post.id}
                    post={post}
                    highContrast={highContrast}
                    isThanked={thankedIds.includes(post.id)}
                    onOpenDetail={(p) => setSelectedPostId(p.id)}
                    onToggleHelpful={handleToggleHelpful}
                    onShare={handleShare}
                  />
                ))}
              </div>
            )
          ) : activeTab === "post" ? (
            <QuickPostForm
              guestName={guestName}
              defaultCircle={activeCircle}
              onCreatePost={handleCreatePost}
            />
          ) : (
            <div className="space-y-3">
              <p className="text-xs text-slate-500">
                Cards created or responded to by <strong>{guestName}</strong>:
              </p>
              {activityPosts.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
                  You have not posted or responded yet. Jump into the{" "}
                  <strong>Feed</strong> or create a <strong>Quick Post</strong>!
                </div>
              ) : (
                activityPosts.map((post) => (
                  <PostCard
                    key={post.id}
                    post={post}
                    highContrast={highContrast}
                    isThanked={thankedIds.includes(post.id)}
                    onOpenDetail={(p) => setSelectedPostId(p.id)}
                    onToggleHelpful={handleToggleHelpful}
                    onShare={handleShare}
                  />
                ))
              )}
            </div>
          )}
        </main>

        <BottomNav
          activeTab={activeTab}
          onSelectTab={(tab) => {
            setSelectedPostId(null);
            setActiveTab(tab);
          }}
        />
      </div>
    </div>
  );
}
