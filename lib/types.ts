export type Profile = {
  id: string;
  user_id: string;
  display_name: string;
  username: string;
  avatar_path: string | null;
  is_verified: boolean | null;
  bio: string | null;
  created_at: string | null;
  updated_at: string | null;
  posts_count?: number;
  avatar_url?: string | null;
};

export type Post = {
  id: string;
  user_id: string;
  profile_id: string;
  title: string;
  caption: string | null;
  aspect_ratio: "1:1" | "4:5" | "1.91:1" | "9:16";
  fit_mode: "cover" | "contain" | "original";
  likes_count: number | null;
  simulated_date: string | null;
  status: string | null;
  is_public: boolean | null;
  share_token: string | null;
  public_shared_at: string | null;
  created_at: string | null;
  updated_at: string | null;
  profiles?: Profile | null;
  slides_count?: number;
};

export type Slide = {
  id: string;
  user_id: string;
  post_id: string;
  storage_path: string;
  media_type: "image" | "video";
  mime_type: string | null;
  original_name: string | null;
  size_bytes: number | null;
  width: number | null;
  height: number | null;
  duration: number | null;
  order_index: number;
  created_at: string | null;
  signed_url?: string | null;
};

export type PostWithRelations = Post & {
  profiles: Profile;
  post_slides: Slide[];
};
