"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { postSchema } from "@/lib/validations";
import { requireUser } from "@/lib/data";
import { createClient } from "@/lib/supabase/server";

export async function createPost(formData: FormData) {
  const user = await requireUser();
  const parsed = postSchema.parse(Object.fromEntries(formData));
  const supabase = await createClient();
  const { data, error } = await supabase.from("posts").insert({ ...parsed, user_id: user.id }).select("id").single();
  if (error) throw error;
  revalidatePath("/posts");
  redirect(`/posts/${data.id}/edit`);
}

export async function updatePost(id: string, formData: FormData) {
  await requireUser();
  const parsed = postSchema.parse(Object.fromEntries(formData));
  const supabase = await createClient();
  const { error } = await supabase.from("posts").update({ ...parsed, updated_at: new Date().toISOString() }).eq("id", id);
  if (error) throw error;
  revalidatePath("/posts");
  revalidatePath(`/posts/${id}/preview`);
}

export async function deletePost(id: string) {
  await requireUser();
  const supabase = await createClient();
  const { error } = await supabase.from("posts").delete().eq("id", id);
  if (error) throw error;
  revalidatePath("/posts");
}

export async function ensurePostShareLink(id: string) {
  await requireUser();
  const supabase = await createClient();
  const token = crypto.randomUUID();
  const { data: existing, error: readError } = await supabase.from("posts").select("share_token").eq("id", id).single();
  if (readError) throw readError;

  const shareToken = existing.share_token ?? token;
  const { error } = await supabase
    .from("posts")
    .update({
      is_public: true,
      share_token: shareToken,
      public_shared_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    })
    .eq("id", id);
  if (error) throw error;
  revalidatePath("/posts");
  revalidatePath(`/posts/${id}/edit`);
  revalidatePath(`/posts/${id}/preview`);
  return { token: shareToken };
}

export async function revokePostShareLink(id: string) {
  await requireUser();
  const supabase = await createClient();
  const { error } = await supabase
    .from("posts")
    .update({
      is_public: false,
      share_token: null,
      public_shared_at: null,
      updated_at: new Date().toISOString()
    })
    .eq("id", id);
  if (error) throw error;
  revalidatePath("/posts");
  revalidatePath(`/posts/${id}/edit`);
  revalidatePath(`/posts/${id}/preview`);
}

export async function reorderSlides(postId: string, ids: string[]) {
  await requireUser();
  const supabase = await createClient();
  const updates = ids.map((id, order_index) => supabase.from("post_slides").update({ order_index }).eq("id", id).eq("post_id", postId));
  const results = await Promise.all(updates);
  const error = results.find((result) => result.error)?.error;
  if (error) throw error;
  revalidatePath(`/posts/${postId}/edit`);
  revalidatePath(`/posts/${postId}/preview`);
}

export async function deleteSlide(postId: string, slideId: string) {
  await requireUser();
  const supabase = await createClient();
  const { error } = await supabase.from("post_slides").delete().eq("id", slideId).eq("post_id", postId);
  if (error) throw error;
  revalidatePath(`/posts/${postId}/edit`);
  revalidatePath(`/posts/${postId}/preview`);
}
