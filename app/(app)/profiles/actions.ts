"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { profileSchema } from "@/lib/validations";
import { requireUser } from "@/lib/data";
import { createClient } from "@/lib/supabase/server";

async function uploadAvatar(userId: string, file: File) {
  if (!file.size) return null;
  const supabase = await createClient();
  const ext = file.name.split(".").pop() || "webp";
  const path = `${userId}/${crypto.randomUUID()}.${ext}`;
  const { error } = await supabase.storage.from("profile-avatars").upload(path, file, { contentType: file.type, upsert: false });
  if (error) throw error;
  return path;
}

export async function createProfile(formData: FormData) {
  const user = await requireUser();
  const parsed = profileSchema.parse(Object.fromEntries(formData));
  const avatar = formData.get("avatar");
  const avatarPath = avatar instanceof File ? await uploadAvatar(user.id, avatar) : null;
  const supabase = await createClient();
  const { error } = await supabase.from("profiles").insert({ ...parsed, avatar_path: avatarPath, user_id: user.id });
  if (error) throw error;
  revalidatePath("/profiles");
  redirect("/profiles");
}

export async function updateProfile(id: string, formData: FormData) {
  await requireUser();
  const parsed = profileSchema.parse(Object.fromEntries(formData));
  const avatar = formData.get("avatar");
  let avatarPath: string | null | undefined;
  if (avatar instanceof File && avatar.size > 0) {
    const user = await requireUser();
    avatarPath = await uploadAvatar(user.id, avatar);
  }
  const supabase = await createClient();
  const { error } = await supabase
    .from("profiles")
    .update({ ...parsed, ...(avatarPath ? { avatar_path: avatarPath } : {}), updated_at: new Date().toISOString() })
    .eq("id", id);
  if (error) throw error;
  revalidatePath("/profiles");
  redirect("/profiles");
}

export async function deleteProfile(id: string) {
  await requireUser();
  const supabase = await createClient();
  const { error } = await supabase.from("profiles").delete().eq("id", id);
  if (error) throw error;
  revalidatePath("/profiles");
}
