export type PostType = "Need Help" | "Offering" | "Update";
export type PostStatus = "open" | "resolved";
export type FilterType = "All" | PostType;
export type TabType = "feed" | "post" | "activity";

export const PRESET_CIRCLES = ["Campus", "Neighborhood", "Tech Event"] as const;

export interface Reply {
  id: string;
  post_id: string;
  author_name: string;
  message: string;
  created_at: string;
}

export interface Post {
  id: string;
  circle: string;
  type: PostType;
  status: PostStatus;
  title: string;
  description: string;
  area: string;
  author_name: string;
  helpful_count: number;
  created_at: string;
  replies: Reply[];
}

export interface CreatePostInput {
  circle: string;
  type: PostType;
  title: string;
  description: string;
  area: string;
  author_name: string;
}
