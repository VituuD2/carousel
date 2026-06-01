"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { closestCenter, DndContext, PointerSensor, useSensor, useSensors, type DragEndEvent } from "@dnd-kit/core";
import { arrayMove, SortableContext, useSortable, rectSortingStrategy } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical, Trash2, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/browser";
import { acceptedMediaTypes } from "@/lib/validations";

type QueuedFile = {
  id: string;
  file: File;
  previewUrl: string;
  mediaType: "image" | "video";
};

type UploadedSlide = {
  storage_path: string;
  media_type: "image" | "video";
  mime_type: string;
  original_name: string;
  size_bytes: number;
  width?: number | null;
  height?: number | null;
  duration?: number | null;
};

async function readMediaMetadata(file: File) {
  const url = URL.createObjectURL(file);
  try {
    if (file.type.startsWith("image/")) {
      return await new Promise<{ width: number | null; height: number | null; duration: null }>((resolve) => {
        const image = new Image();
        image.onload = () => resolve({ width: image.naturalWidth, height: image.naturalHeight, duration: null });
        image.onerror = () => resolve({ width: null, height: null, duration: null });
        image.src = url;
      });
    }

    if (file.type.startsWith("video/")) {
      return await new Promise<{ width: number | null; height: number | null; duration: number | null }>((resolve) => {
        const video = document.createElement("video");
        video.preload = "metadata";
        video.onloadedmetadata = () => resolve({ width: video.videoWidth || null, height: video.videoHeight || null, duration: Number.isFinite(video.duration) ? video.duration : null });
        video.onerror = () => resolve({ width: null, height: null, duration: null });
        video.src = url;
      });
    }
  } finally {
    URL.revokeObjectURL(url);
  }

  return { width: null, height: null, duration: null };
}

function QueuedMediaCard({ item, onRemove }: { item: QueuedFile; onRemove: (id: string) => void }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: item.id });
  const style = { transform: CSS.Transform.toString(transform), transition };

  return (
    <div ref={setNodeRef} style={style} className={`group overflow-hidden rounded-lg border border-zinc-800 bg-zinc-950 ${isDragging ? "opacity-70" : ""}`}>
      <div className="relative aspect-square bg-black media-checkerboard">
        {item.mediaType === "image" ? <img src={item.previewUrl} alt="" className="h-full w-full object-cover" draggable={false} /> : <video src={item.previewUrl} className="h-full w-full object-cover" muted playsInline draggable={false} />}
        <button type="button" className="absolute left-2 top-2 cursor-grab rounded-full bg-black/70 p-2 text-white" aria-label="Drag media" {...attributes} {...listeners}>
          <GripVertical className="h-4 w-4" />
        </button>
        <button type="button" onClick={() => onRemove(item.id)} className="absolute right-2 top-2 rounded-full bg-black/70 p-2 text-white hover:bg-red-500" aria-label="Remove media">
          <Trash2 className="h-4 w-4" />
        </button>
      </div>
      <div className="truncate px-3 py-2 text-xs text-zinc-400">{item.file.name}</div>
    </div>
  );
}

export function MediaUploader({ postId, slideCount }: { postId: string; slideCount: number }) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const queueRef = useRef<QueuedFile[]>([]);
  const [queue, setQueue] = useState<QueuedFile[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [progress, setProgress] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }));
  const ids = useMemo(() => queue.map((item) => item.id), [queue]);

  useEffect(() => {
    queueRef.current = queue;
  }, [queue]);

  useEffect(() => {
    return () => {
      queueRef.current.forEach((item) => URL.revokeObjectURL(item.previewUrl));
    };
  }, []);

  function addFiles(files: FileList | null) {
    setError(null);
    if (!files?.length) return;
    const list = Array.from(files);
    if (slideCount + queue.length + list.length > 20) {
      setError("This post can have up to 20 slides.");
      return;
    }
    const invalid = list.find((file) => !acceptedMediaTypes.includes(file.type));
    if (invalid) {
      setError(`${invalid.name} is not supported.`);
      return;
    }

    setQueue((current) => [
      ...current,
      ...list.map((file) => ({
        id: crypto.randomUUID(),
        file,
        previewUrl: URL.createObjectURL(file),
        mediaType: file.type.startsWith("video/") ? ("video" as const) : ("image" as const)
      }))
    ]);
    if (inputRef.current) inputRef.current.value = "";
  }

  function removeQueuedFile(id: string) {
    setQueue((current) => {
      const item = current.find((queued) => queued.id === id);
      if (item) URL.revokeObjectURL(item.previewUrl);
      return current.filter((queued) => queued.id !== id);
    });
  }

  function onDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    setQueue((current) => {
      const oldIndex = current.findIndex((item) => item.id === active.id);
      const newIndex = current.findIndex((item) => item.id === over.id);
      return arrayMove(current, oldIndex, newIndex);
    });
  }

  async function uploadQueue() {
    setError(null);
    if (queue.length === 0) {
      inputRef.current?.click();
      return;
    }

    setPending(true);
    try {
      const supabase = createClient();
      const {
        data: { user },
        error: userError
      } = await supabase.auth.getUser();
      if (userError || !user) throw new Error("Your session expired. Please log in again.");

      const uploadedSlides: UploadedSlide[] = [];
      for (let index = 0; index < queue.length; index += 1) {
        const { file } = queue[index];
        setProgress(`Uploading ${index + 1} of ${queue.length}...`);
        const ext = file.name.split(".").pop() || "bin";
        const path = `${user.id}/${postId}/${crypto.randomUUID()}.${ext}`;
        const metadata = await readMediaMetadata(file);
        const { error: uploadError } = await supabase.storage.from("post-media").upload(path, file, {
          contentType: file.type,
          upsert: false
        });
        if (uploadError) throw uploadError;
        uploadedSlides.push({
          storage_path: path,
          media_type: file.type.startsWith("video/") ? "video" : "image",
          mime_type: file.type,
          original_name: file.name,
          size_bytes: file.size,
          ...metadata
        });
      }

      setProgress("Saving slides...");
      const { count, error: countError } = await supabase.from("post_slides").select("*", { count: "exact", head: true }).eq("post_id", postId);
      if (countError) throw countError;
      if ((count ?? 0) + uploadedSlides.length > 20) throw new Error("A post can have up to 20 slides.");

      const rows = uploadedSlides.map((slide, index) => ({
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
      }));

      const { error: insertError } = await supabase.from("post_slides").insert(rows);
      if (insertError) throw insertError;
      queue.forEach((item) => URL.revokeObjectURL(item.previewUrl));
      setQueue([]);
      router.refresh();
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : "Upload failed. Try again.");
    } finally {
      setProgress(null);
      setPending(false);
    }
  }

  return (
    <div className="grid gap-4">
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        disabled={pending}
        className="flex min-h-36 flex-col items-center justify-center rounded-lg border border-dashed border-zinc-700 bg-zinc-950/50 p-6 text-center transition hover:bg-zinc-900 disabled:cursor-wait disabled:opacity-70"
      >
        <Upload className="mb-3 h-7 w-7 text-zinc-300" />
        <span className="font-medium">{queue.length ? `${queue.length} selected media` : "Select images or videos"}</span>
        <span className="mt-1 text-sm text-zinc-500">PNG, JPG, WEBP, MP4, WEBM, MOV · {20 - slideCount - queue.length} slots left</span>
      </button>
      <input ref={inputRef} type="file" multiple hidden accept=".png,.jpg,.jpeg,.webp,.mp4,.webm,.mov" onChange={(event) => addFiles(event.target.files)} />
      {queue.length > 0 ? (
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
          <SortableContext items={ids} strategy={rectSortingStrategy}>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {queue.map((item) => (
                <QueuedMediaCard key={item.id} item={item} onRemove={removeQueuedFile} />
              ))}
            </div>
          </SortableContext>
        </DndContext>
      ) : null}
      {progress ? (
        <div className="rounded-md border border-zinc-800 bg-zinc-950 p-3 text-sm text-zinc-300">
          <div className="mb-2">{progress}</div>
          <div className="h-1.5 overflow-hidden rounded-full bg-zinc-800">
            <div className="h-full w-1/2 animate-pulse rounded-full bg-white" />
          </div>
        </div>
      ) : null}
      {error ? <p className="text-sm text-red-300">{error}</p> : null}
      <div className="flex gap-2">
        <Button type="button" variant="secondary" onClick={() => inputRef.current?.click()} disabled={pending || slideCount + queue.length >= 20}>
          Add media
        </Button>
        <Button type="button" onClick={uploadQueue} disabled={pending || queue.length === 0}>
          {pending ? "Uploading..." : "Upload selected"}
        </Button>
      </div>
    </div>
  );
}
