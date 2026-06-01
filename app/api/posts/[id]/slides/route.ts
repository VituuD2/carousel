import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { acceptedMediaTypes } from "@/lib/validations";

export const runtime = "nodejs";

type SlideUploadPayload = {
  storage_path: string;
  media_type: "image" | "video";
  mime_type: string;
  original_name: string;
  size_bytes: number;
  width?: number | null;
  height?: number | null;
  duration?: number | null;
};

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id: postId } = await params;
  const supabase = await createClient();
  const {
    data: { user },
    error: authError
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return NextResponse.json({ error: "You must be logged in to upload media." }, { status: 401 });
  }

  const contentType = request.headers.get("content-type") ?? "";
  if (contentType.includes("application/json")) {
    const body = (await request.json().catch(() => null)) as { slides?: SlideUploadPayload[] } | null;
    const slides = body?.slides ?? [];
    if (slides.length === 0) {
      return NextResponse.json({ error: "No uploaded slides were provided." }, { status: 400 });
    }

    const { count, error: countError } = await supabase.from("post_slides").select("*", { count: "exact", head: true }).eq("post_id", postId);
    if (countError) {
      return NextResponse.json({ error: countError.message }, { status: 400 });
    }
    if ((count ?? 0) + slides.length > 20) {
      return NextResponse.json({ error: "A post can have up to 20 slides." }, { status: 400 });
    }

    const rows = [];
    for (let index = 0; index < slides.length; index += 1) {
      const slide = slides[index];
      if (!slide.storage_path.startsWith(`${user.id}/${postId}/`)) {
        return NextResponse.json({ error: "Invalid storage path for this user." }, { status: 400 });
      }
      if (!acceptedMediaTypes.includes(slide.mime_type)) {
        return NextResponse.json({ error: `${slide.original_name} is not a supported media type.` }, { status: 400 });
      }
      rows.push({
        user_id: user.id,
        post_id: postId,
        storage_path: slide.storage_path,
        media_type: slide.media_type,
        mime_type: slide.mime_type,
        original_name: slide.original_name,
        size_bytes: slide.size_bytes,
        width: slide.width ?? null,
        height: slide.height ?? null,
        duration: slide.duration ?? null,
        order_index: (count ?? 0) + index
      });
    }

    const { error } = await supabase.from("post_slides").insert(rows);
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    revalidatePath(`/posts/${postId}/edit`);
    revalidatePath(`/posts/${postId}/preview`);
    return NextResponse.json({ ok: true, uploaded: rows.length });
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json({ error: "The upload was interrupted. Please choose the files again." }, { status: 400 });
  }

  const files = formData.getAll("files").filter((file): file is File => file instanceof File && file.size > 0);
  if (files.length === 0) {
    return NextResponse.json({ error: "Select at least one image or video." }, { status: 400 });
  }

  const { count, error: countError } = await supabase.from("post_slides").select("*", { count: "exact", head: true }).eq("post_id", postId);
  if (countError) {
    return NextResponse.json({ error: countError.message }, { status: 400 });
  }

  if ((count ?? 0) + files.length > 20) {
    return NextResponse.json({ error: "A post can have up to 20 slides." }, { status: 400 });
  }

  const rows = [];
  for (let index = 0; index < files.length; index += 1) {
    const file = files[index];
    if (!acceptedMediaTypes.includes(file.type)) {
      return NextResponse.json({ error: `${file.name} is not a supported media type.` }, { status: 400 });
    }

    const ext = file.name.split(".").pop() || "bin";
    const path = `${user.id}/${postId}/${crypto.randomUUID()}.${ext}`;
    const { error: uploadError } = await supabase.storage.from("post-media").upload(path, file, {
      contentType: file.type,
      upsert: false
    });

    if (uploadError) {
      return NextResponse.json({ error: uploadError.message }, { status: 400 });
    }

    rows.push({
      user_id: user.id,
      post_id: postId,
      storage_path: path,
      media_type: file.type.startsWith("video/") ? "video" : "image",
      mime_type: file.type,
      original_name: file.name,
      size_bytes: file.size,
      order_index: (count ?? 0) + index
    });
  }

  const { error } = await supabase.from("post_slides").insert(rows);
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  revalidatePath(`/posts/${postId}/edit`);
  revalidatePath(`/posts/${postId}/preview`);
  return NextResponse.json({ ok: true, uploaded: rows.length });
}
