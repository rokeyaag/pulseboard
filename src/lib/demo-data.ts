import type { Post } from "@/types/pulseboard";

export const DEMO_POSTS: Post[] = [
  {
    id: "demo-1",
    type: "Need Help",
    status: "open",
    title: "Need USB-C Laptop Charger for 2 hours",
    description:
      "Battery at 8% near Library 3rd floor. Happy to leave my student ID while borrowing.",
    area: "Main Library",
    author_name: "Amina K.",
    created_at: new Date(Date.now() - 5 * 60 * 1000).toISOString(),
    replies: [
      {
        id: "rep-1",
        post_id: "demo-1",
        author_name: "Rafiq",
        message: "I am on the 2nd floor with a 65W charger, coming up now!",
        created_at: new Date(Date.now() - 2 * 60 * 1000).toISOString(),
      },
    ],
  },
  {
    id: "demo-2",
    type: "Offering",
    status: "open",
    title: "Sharing Physics 101 Exam Summary Notes",
    description:
      "Clean 4-page mobile PDF covering chapters 1-5 with solved examples.",
    area: "Science Block",
    author_name: "Tarek M.",
    created_at: new Date(Date.now() - 22 * 60 * 1000).toISOString(),
    replies: [],
  },
  {
    id: "demo-3",
    type: "Update",
    status: "resolved",
    title: "West Gate Shuttle Running 15m Late",
    description:
      "Roadwork near the main intersection. Next shuttle arrives around 10:15 AM.",
    area: "West Gate",
    author_name: "Sadia R.",
    created_at: new Date(Date.now() - 60 * 60 * 1000).toISOString(),
    replies: [
      {
        id: "rep-2",
        post_id: "demo-3",
        author_name: "Nabil",
        message: "Thanks for the heads up!",
        created_at: new Date(Date.now() - 40 * 60 * 1000).toISOString(),
      },
    ],
  },
];

export function formatRelativeTime(isoDate: string): string {
  const diffMs = Date.now() - new Date(isoDate).getTime();
  const mins = Math.max(0, Math.floor(diffMs / 60000));
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}
