import { z } from "zod";

export const profileSchema = z.object({
  display_name: z.string().min(2, "Name must have at least 2 characters."),
  username: z.string().min(2, "Username is required.").regex(/^[a-zA-Z0-9._]+$/, "Use letters, numbers, dots, or underscores."),
  bio: z.string().max(220, "Bio is too long.").optional().or(z.literal("")),
  is_verified: z.coerce.boolean().default(false)
});

export const postSchema = z.object({
  profile_id: z.string().uuid("Select a profile."),
  title: z.string().min(2, "Title is required."),
  caption: z.string().optional().or(z.literal("")),
  likes_count: z.coerce.number().int().min(0).default(0),
  simulated_date: z.string().optional().or(z.literal("")),
  aspect_ratio: z.enum(["1:1", "4:5", "1.91:1", "9:16"]).default("1:1"),
  fit_mode: z.enum(["cover", "contain", "original"]).default("cover"),
  status: z.string().default("draft")
});

export type ProfileInput = z.infer<typeof profileSchema>;
export type PostInput = z.infer<typeof postSchema>;

export const acceptedMediaTypes = ["image/png", "image/jpeg", "image/webp", "video/mp4", "video/webm", "video/quicktime"];
