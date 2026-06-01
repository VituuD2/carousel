"use client";

import { useMemo, useState, useTransition } from "react";
import { closestCenter, DndContext, PointerSensor, useSensor, useSensors, type DragEndEvent } from "@dnd-kit/core";
import { arrayMove, SortableContext, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical, Trash2 } from "lucide-react";
import { deleteSlide, reorderSlides } from "@/app/(app)/posts/actions";
import { SubmitButton } from "@/components/shared/submit-button";
import type { Slide } from "@/lib/types";

function SortableSlide({ slide, postId }: { slide: Slide; postId: string }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: slide.id });
  const style = { transform: CSS.Transform.toString(transform), transition };

  return (
    <div ref={setNodeRef} style={style} className={`flex items-center gap-3 rounded-lg border border-zinc-800 bg-zinc-950 p-3 ${isDragging ? "opacity-70" : ""}`}>
      <button className="cursor-grab rounded p-2 text-zinc-500 hover:bg-zinc-900 hover:text-zinc-100" {...attributes} {...listeners} aria-label="Drag slide">
        <GripVertical className="h-4 w-4" />
      </button>
      <div className="h-16 w-16 overflow-hidden rounded-md bg-zinc-900 media-checkerboard">
        {slide.signed_url && slide.media_type === "image" ? <img src={slide.signed_url} alt="" className="h-full w-full object-cover" /> : null}
        {slide.signed_url && slide.media_type === "video" ? <video src={slide.signed_url} className="h-full w-full object-cover" muted /> : null}
      </div>
      <div className="min-w-0 flex-1">
        <div className="truncate text-sm font-medium">{slide.original_name ?? "Untitled media"}</div>
        <div className="text-xs text-zinc-500">{slide.media_type} · {(Number(slide.size_bytes ?? 0) / 1024 / 1024).toFixed(2)} MB</div>
      </div>
      <form action={deleteSlide.bind(null, postId, slide.id)}>
        <SubmitButton variant="ghost" size="icon" aria-label="Delete slide" pendingLabel="">
          <Trash2 className="h-4 w-4" />
        </SubmitButton>
      </form>
    </div>
  );
}

export function SlideSortableList({ postId, slides }: { postId: string; slides: Slide[] }) {
  const [items, setItems] = useState(slides);
  const [, startTransition] = useTransition();
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }));
  const ids = useMemo(() => items.map((slide) => slide.id), [items]);

  function onDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIndex = items.findIndex((slide) => slide.id === active.id);
    const newIndex = items.findIndex((slide) => slide.id === over.id);
    const nextItems = arrayMove(items, oldIndex, newIndex);
    setItems(nextItems);
    startTransition(() => {
      void reorderSlides(postId, nextItems.map((slide) => slide.id));
    });
  }

  if (items.length === 0) return null;

  return (
    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
      <SortableContext items={ids} strategy={verticalListSortingStrategy}>
        <div className="grid gap-2">{items.map((slide) => <SortableSlide key={slide.id} slide={slide} postId={postId} />)}</div>
      </SortableContext>
    </DndContext>
  );
}
