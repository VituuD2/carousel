"use client";

import { useEffect, useRef, useState } from "react";
import { CarouselDots } from "@/components/preview/carousel-dots";
import { CarouselNavigation } from "@/components/preview/carousel-navigation";
import { ImageSlide } from "@/components/preview/image-slide";
import { VideoSlide } from "@/components/preview/video-slide";
import { aspectRatioClass } from "@/lib/utils";
import type { Slide } from "@/lib/types";

export function CarouselFrame({ slides, aspectRatio, fitMode }: { slides: Slide[]; aspectRatio: string; fitMode: string }) {
  const [active, setActive] = useState(0);
  const [dragOffset, setDragOffset] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [frameWidth, setFrameWidth] = useState(0);
  const [muted, setMuted] = useState(true);
  const frameRef = useRef<HTMLDivElement>(null);
  const startX = useRef<number | null>(null);

  function previous() {
    setActive((value) => Math.max(0, value - 1));
  }

  function next() {
    setActive((value) => Math.min(slides.length - 1, value + 1));
  }

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "ArrowLeft") previous();
      if (event.key === "ArrowRight") next();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [slides.length]);

  useEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;

    function updateWidth() {
      setFrameWidth(frame?.clientWidth ?? 0);
    }

    updateWidth();
    const observer = new ResizeObserver(updateWidth);
    observer.observe(frame);
    return () => observer.disconnect();
  }, []);

  function finishDrag(clientX: number) {
    if (startX.current === null) return;
    const width = frameWidth || frameRef.current?.clientWidth || 1;
    const delta = clientX - startX.current;
    const threshold = Math.min(120, width * 0.18);

    if (delta > threshold) previous();
    if (delta < -threshold) next();
    startX.current = null;
    setDragOffset(0);
    setIsDragging(false);
  }

  return (
    <div
      ref={frameRef}
      className={`relative max-h-[72vh] w-full overflow-hidden bg-black media-checkerboard sm:max-h-[78vh] lg:max-h-none ${aspectRatioClass(aspectRatio)}`}
      onPointerDown={(event) => {
        if (slides.length <= 1) return;
        if ((event.target as HTMLElement).closest("button")) return;
        event.currentTarget.setPointerCapture(event.pointerId);
        startX.current = event.clientX;
        setIsDragging(true);
      }}
      onPointerMove={(event) => {
        if (startX.current === null) return;
        const rawOffset = event.clientX - startX.current;
        const atStart = active === 0 && rawOffset > 0;
        const atEnd = active === slides.length - 1 && rawOffset < 0;
        setDragOffset(atStart || atEnd ? rawOffset * 0.24 : rawOffset);
      }}
      onPointerUp={(event) => finishDrag(event.clientX)}
      onPointerCancel={() => {
        startX.current = null;
        setDragOffset(0);
        setIsDragging(false);
      }}
    >
      {slides.length > 0 ? (
        <div
          className={`flex h-full ${isDragging ? "cursor-grabbing" : "transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"}`}
          style={{
            width: `${Math.max(slides.length, 1) * 100}%`,
            transform: `translate3d(${-active * (frameWidth || 0) + dragOffset}px, 0, 0)`,
            touchAction: "pan-y",
            willChange: "transform"
          }}
        >
          {slides.map((slide, index) => (
            <div key={slide.id} className="h-full shrink-0 select-none" style={{ width: frameWidth ? `${frameWidth}px` : `${100 / Math.max(slides.length, 1)}%` }}>
              {slide.media_type === "video" ? <VideoSlide slide={slide} fitMode={fitMode} active={index === active} muted={muted} onMutedChange={setMuted} /> : <ImageSlide slide={slide} fitMode={fitMode} />}
            </div>
          ))}
        </div>
      ) : (
        <div className="flex h-full items-center justify-center text-zinc-500">No slides uploaded</div>
      )}
      <CarouselNavigation active={active} total={slides.length} onPrevious={previous} onNext={next} />
      <CarouselDots total={slides.length} active={active} />
    </div>
  );
}
