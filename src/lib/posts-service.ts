import { DEMO_POSTS } from "@/lib/demo-data";
import { supabase } from "@/lib/supabase";
import type { CreatePostInput, Post, PostStatus, Reply } from "@/types/pulseboard";

const STORAGE_KEY = "pulseboard_posts_v1";

function readLocalPosts(): Post[] {
  if (typeof window === "undefined") return DEMO_POSTS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(DEMO_POSTS));
      return DEMO_POSTS;
    }
    return JSON.parse(raw) as Post[];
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

  return postRows.map((row) => ({
    ...(row as Omit<Post, "replies">),
    replies: repliesByPost.get(row.id as string) ?? [],
  }));
}

export async function createPost(input: CreatePostInput): Promise<Post> {
  if (!supabase) {
    const nextPost: Post = {
      id: `local-${Date.now()}`,
      type: input.type,
      status: "open",
      title: input.title,
      description: input.description,
      area: input.area || "Community Area",
      author_name: input.author_name || "Guest Builder",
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
      type: input.type,
      title: input.title,
      description: input.description,
      area: input.area || "Community Area",
      author_name: input.author_name || "Guest Builder",
      status: "open",
    })
    .select()
    .single();

  if (error || !data) {
    throw new Error(error?.message ?? "Failed to create post");
  }

  return { ...(data as Omit<Post, "replies">), replies: [] };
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
