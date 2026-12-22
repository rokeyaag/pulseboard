"use client";

import { useEffect, useState } from "react";
import { AccessibilityBar } from "@/components/AccessibilityBar";
import { BottomNav } from "@/components/BottomNav";
import { FilterChips } from "@/components/FilterChips";
import { PostCard } from "@/components/PostCard";
import { PostDetailModal } from "@/components/PostDetailModal";
import { QuickPostForm } from "@/components/QuickPostForm";
import {
  addReply,
  createPost,
  fetchPosts,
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

export default function HomePage() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<TabType>("feed");
  const [activeFilter, setActiveFilter] = useState<FilterType>("All");
  const [selectedPostId, setSelectedPostId] = useState<string | null>(null);
  const [guestName, setGuestName] = useState("Guest Builder");
  const [largeText, setLargeText] = useState(false);
  const [highContrast, setHighContrast] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  function notify(message: string) {
    setToast(message);
    setTimeout(() => {
      setToast((current) => (current === message ? null : current));
    }, 3000);
  }

  async function loadPosts() {
    const data = await fetchPosts();
    setPosts(data);
    setLoading(false);
  }

  useEffect(() => {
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

  async function handleCreatePost(input: CreatePostInput) {
    const created = await createPost(input);
    setPosts((prev) => [created, ...prev]);
    setActiveTab("feed");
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

  const selectedPost = posts.find((p) => p.id === selectedPostId) ?? null;

  const filteredPosts =
    activeFilter === "All"
      ? posts
      : posts.filter((post) => post.type === activeFilter);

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
          onChangeGuestName={setGuestName}
          largeText={largeText}
          onToggleLargeText={() => setLargeText((v) => !v)}
          highContrast={highContrast}
          onToggleHighContrast={() => setHighContrast((v) => !v)}
          isLiveDb={isSupabaseEnabled}
        />

        <header className="bg-white border-b border-slate-200 px-4 pt-3 pb-2.5 sticky top-0 z-10">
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
            <div className="mt-2.5">
              <FilterChips
                activeFilter={activeFilter}
                onSelectFilter={setActiveFilter}
              />
            </div>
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
              onBack={() => setSelectedPostId(null)}
              onSendReply={handleSendReply}
              onToggleStatus={handleToggleStatus}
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
                No cards in this category yet. Tap <strong>Quick Post</strong>{" "}
                below to create one!
              </div>
            ) : (
              <div className="space-y-3">
                {filteredPosts.map((post) => (
                  <PostCard
                    key={post.id}
                    post={post}
                    highContrast={highContrast}
                    onOpenDetail={(p) => setSelectedPostId(p.id)}
                  />
                ))}
              </div>
            )
          ) : activeTab === "post" ? (
            <QuickPostForm
              guestName={guestName}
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
                    onOpenDetail={(p) => setSelectedPostId(p.id)}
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
