export type PostType = "Need Help" | "Offering" | "Update";
export type PostStatus = "open" | "resolved";
export type FilterType = "All" | PostType;
export type TabType = "feed" | "post" | "activity";

export interface Reply {
  id: string;
  post_id: string;
  author_name: string;
  message: string;
  created_at: string;
}

export interface Post {
  id: string;
  type: PostType;
  status: PostStatus;
  title: string;
  description: string;
  area: string;
  author_name: string;
  created_at: string;
  replies: Reply[];
}

export interface CreatePostInput {
  type: PostType;
  title: string;
  description: string;
  area: string;
  author_name: string;
}
