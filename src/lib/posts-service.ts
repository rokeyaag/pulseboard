import { DEMO_POSTS } from "@/lib/demo-data";
import { supabase } from "@/lib/supabase";
import type { CreatePostInput, Post, PostStatus, Reply } from "@/types/pulseboard";

const STORAGE_KEY = "pulseboard_posts_v2";

function normalizePost(raw: Partial<Post>): Post {
  return {
    id: raw.id ?? `local-${Date.now()}`,
    circle: raw.circle || "Campus",
    type: raw.type ?? "Need Help",
    status: raw.status ?? "open",
    title: raw.title ?? "",
    description: raw.description ?? "",
    area: raw.area || "Community Area",
    author_name: raw.author_name || "Guest Builder",
    helpful_count: typeof raw.helpful_count === "number" ? raw.helpful_count : 0,
    created_at: raw.created_at ?? new Date().toISOString(),
    replies: Array.isArray(raw.replies) ? raw.replies : [],
  };
}

function readLocalPosts(): Post[] {
  if (typeof window === "undefined") return DEMO_POSTS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(DEMO_POSTS));
      return DEMO_POSTS;
    }
    const parsed = JSON.parse(raw) as Partial<Post>[];
    return parsed.map(normalizePost);
  } catch {
    return DEMO_POSTS;
  }
}

function writeLocalPosts(posts: Post[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(posts));
  } catch {
    // Ignore storage quota errors in restricted browsers
  }
}

export async function fetchPosts(): Promise<Post[]> {
  if (!supabase) {
    return readLocalPosts();
  }

  const { data: postRows, error: postError } = await supabase
    .from("posts")
    .select("*")
    .order("created_at", { ascending: false });

  if (postError || !postRows) {
    return readLocalPosts();
  }

  const { data: replyRows } = await supabase
    .from("replies")
    .select("*")
    .order("created_at", { ascending: true });

  const repliesByPost = new Map<string, Reply[]>();
  for (const reply of (replyRows ?? []) as Reply[]) {
    const existing = repliesByPost.get(reply.post_id) ?? [];
    existing.push(reply);
    repliesByPost.set(reply.post_id, existing);
  }

  return postRows.map((row) =>
    normalizePost({
      ...(row as Partial<Post>),
      replies: repliesByPost.get(row.id as string) ?? [],
    })
  );
}

export async function createPost(input: CreatePostInput): Promise<Post> {
  if (!supabase) {
    const nextPost: Post = {
      id: `local-${Date.now()}`,
      circle: input.circle || "Campus",
      type: input.type,
      status: "open",
      title: input.title,
      description: input.description,
      area: input.area || "Community Area",
      author_name: input.author_name || "Guest Builder",
      helpful_count: 0,
      created_at: new Date().toISOString(),
      replies: [],
    };
    const updated = [nextPost, ...readLocalPosts()];
    writeLocalPosts(updated);
    return nextPost;
  }

  const { data, error } = await supabase
    .from("posts")
    .insert({
      circle: input.circle || "Campus",
      type: input.type,
      title: input.title,
      description: input.description,
      area: input.area || "Community Area",
      author_name: input.author_name || "Guest Builder",
      status: "open",
      helpful_count: 0,
    })
    .select()
    .single();

  if (error || !data) {
    throw new Error(error?.message ?? "Failed to create post");
  }

  return normalizePost({ ...(data as Partial<Post>), replies: [] });
}

export async function addReply(
  postId: string,
  authorName: string,
  message: string
): Promise<Reply> {
  if (!supabase) {
    const newReply: Reply = {
      id: `rep-${Date.now()}`,
      post_id: postId,
      author_name: authorName || "Guest Builder",
      message,
      created_at: new Date().toISOString(),
    };
    const updated = readLocalPosts().map((post) =>
      post.id === postId
        ? { ...post, replies: [...post.replies, newReply] }
        : post
    );
    writeLocalPosts(updated);
    return newReply;
  }

  const { data, error } = await supabase
    .from("replies")
    .insert({
      post_id: postId,
      author_name: authorName || "Guest Builder",
      message,
    })
    .select()
    .single();

  if (error || !data) {
    throw new Error(error?.message ?? "Failed to send reply");
  }

  return data as Reply;
}

export async function updatePostStatus(
  postId: string,
  status: PostStatus
): Promise<void> {
  if (!supabase) {
    const updated = readLocalPosts().map((post) =>
      post.id === postId ? { ...post, status } : post
    );
    writeLocalPosts(updated);
    return;
  }

  const { error } = await supabase
    .from("posts")
    .update({ status })
    .eq("id", postId);

  if (error) {
    throw new Error(error.message);
  }
}

export async function updateHelpfulCount(
  postId: string,
  nextCount: number
): Promise<void> {
  const safeCount = Math.max(0, nextCount);

  if (!supabase) {
    const updated = readLocalPosts().map((post) =>
      post.id === postId ? { ...post, helpful_count: safeCount } : post
    );
    writeLocalPosts(updated);
    return;
  }

  const { error } = await supabase
    .from("posts")
    .update({ helpful_count: safeCount })
    .eq("id", postId);

  if (error) {
    throw new Error(error.message);
  }
}
