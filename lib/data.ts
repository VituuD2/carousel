import { cache } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import type { Post, PostWithRelations, Profile, Slide } from "@/lib/types";

export const getCurrentUser = cache(async () => {
  const supabase = await createClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();
  return user;
});

export async function requireUser() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return user;
}

export async function getSignedUrl(bucket: string, path?: string | null) {
  if (!path) return null;
  const supabase = await createClient();
  const { data } = await supabase.storage.from(bucket).createSignedUrl(path, 60 * 60);
  return data?.signedUrl ?? null;
}

export async function getSignedUrlMap(bucket: string, paths: Array<string | null | undefined>) {
  const uniquePaths = Array.from(new Set(paths.filter((path): path is string => Boolean(path))));
  if (uniquePaths.length === 0) return new Map<string, string>();

  const supabase = await createClient();
  const { data } = await supabase.storage.from(bucket).createSignedUrls(uniquePaths, 60 * 60);
  return new Map((data ?? []).filter((item) => item.signedUrl).map((item) => [item.path, item.signedUrl]));
}

export async function listProfiles() {
  await requireUser();
  const supabase = await createClient();
  const { data, error } = await supabase.from("profiles").select("*, posts(count)").order("created_at", { ascending: false });
  if (error) throw error;
  const avatarUrls = await getSignedUrlMap("profile-avatars", (data ?? []).map((profile: Profile) => profile.avatar_path));

  return (data ?? []).map((profile: Profile & { posts?: { count: number }[] }) => ({
      ...profile,
      posts_count: profile.posts?.[0]?.count ?? 0,
      avatar_url: profile.avatar_path ? avatarUrls.get(profile.avatar_path) ?? null : null
    }));
}

export async function listProfileOptions() {
  await requireUser();
  const supabase = await createClient();
  const { data, error } = await supabase.from("profiles").select("id, user_id, display_name, username, avatar_path, is_verified, bio, created_at, updated_at").order("created_at", { ascending: false });
  if (error) throw error;
  return (data ?? []) as Profile[];
}

export async function getProfile(id: string) {
  await requireUser();
  const supabase = await createClient();
  const { data, error } = await supabase.from("profiles").select("*").eq("id", id).single();
  if (error) throw error;
  return { ...(data as Profile), avatar_url: await getSignedUrl("profile-avatars", data.avatar_path) };
}

export async function listPosts() {
  await requireUser();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("posts")
    .select("*, profiles(*), post_slides(count)")
    .order("created_at", { ascending: false });
  if (error) throw error;

  return (data ?? []).map((post: Post & { post_slides?: { count: number }[] }) => ({
    ...post,
    slides_count: post.post_slides?.[0]?.count ?? 0
  }));
}

export async function getPost(id: string) {
  await requireUser();
  const supabase = await createClient();
  const { data, error } = await supabase.from("posts").select("*, profiles(*)").eq("id", id).single();
  if (error) throw error;
  return data as Post;
}

export async function getPostForPreview(id: string) {
  await requireUser();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("posts")
    .select("*, profiles(*), post_slides(*)")
    .eq("id", id)
    .order("order_index", { referencedTable: "post_slides", ascending: true })
    .single();
  if (error) throw error;

  const post = data as PostWithRelations;
  const [avatarUrl, slideUrls] = await Promise.all([
    getSignedUrl("profile-avatars", post.profiles.avatar_path),
    getSignedUrlMap("post-media", (post.post_slides ?? []).map((slide) => slide.storage_path))
  ]);
  const slides = (post.post_slides ?? []).map((slide: Slide) => ({
    ...slide,
    signed_url: slideUrls.get(slide.storage_path) ?? null
  }));

  return {
    ...post,
    profiles: { ...post.profiles, avatar_url: avatarUrl },
    post_slides: slides
  };
}

export async function getPublicPostForPreview(token: string) {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("posts")
    .select("*, profiles(*), post_slides(*)")
    .eq("share_token", token)
    .eq("is_public", true)
    .order("order_index", { referencedTable: "post_slides", ascending: true })
    .single();
  if (error) return null;

  const post = data as PostWithRelations;
  const [avatarResult, slideResult] = await Promise.all([
    post.profiles.avatar_path ? supabase.storage.from("profile-avatars").createSignedUrl(post.profiles.avatar_path, 60 * 60) : Promise.resolve({ data: null }),
    supabase.storage.from("post-media").createSignedUrls((post.post_slides ?? []).map((slide) => slide.storage_path), 60 * 60)
  ]);
  const slideUrls = new Map((slideResult.data ?? []).filter((item) => item.signedUrl).map((item) => [item.path, item.signedUrl]));

  return {
    ...post,
    profiles: {
      ...post.profiles,
      avatar_url: avatarResult.data?.signedUrl ?? null
    },
    post_slides: (post.post_slides ?? []).map((slide) => ({
      ...slide,
      signed_url: slideUrls.get(slide.storage_path) ?? null
    }))
  };
}
