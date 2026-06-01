"use client";

import { useEffect, useRef, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { fitModeClass } from "@/lib/utils";
import type { Slide } from "@/lib/types";

export function VideoSlide({
  slide,
  fitMode,
  active,
  muted,
  onMutedChange
}: {
  slide: Slide;
  fitMode: string;
  active: boolean;
  muted: boolean;
  onMutedChange: (muted: boolean) => void;
}) {
  const ref = useRef<HTMLVideoElement>(null);
  const [loading, setLoading] = useState(true);
  const [manuallyPaused, setManuallyPaused] = useState(false);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    video.load();
    if (video.readyState >= 1) setLoading(false);
  }, [slide.signed_url]);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;

    if (!active) {
      video.pause();
      return;
    }

    if (manuallyPaused) return;

    video.muted = muted;
    const playAttempt = video.play();
    if (playAttempt) {
      playAttempt.catch(() => {
        video.muted = true;
        onMutedChange(true);
        void video.play().catch(() => undefined);
      });
    }
  }, [active, muted, manuallyPaused, onMutedChange]);

  useEffect(() => {
    if (active) setManuallyPaused(false);
  }, [active]);

  if (!slide.signed_url) {
    return <div className="flex h-full items-center justify-center text-sm text-zinc-500">Video unavailable</div>;
  }

  return (
    <div className="relative h-full w-full">
      <video
        ref={ref}
        src={slide.signed_url}
        className={`h-full w-full ${fitModeClass(fitMode)}`}
        muted={muted}
        playsInline
        loop
        preload="auto"
        onLoadedMetadata={() => setLoading(false)}
        onLoadedData={() => setLoading(false)}
        onCanPlayThrough={() => setLoading(false)}
        onPlaying={() => setLoading(false)}
        onWaiting={() => {
          const video = ref.current;
          if (!video || video.readyState < 3) setLoading(true);
        }}
        onCanPlay={() => setLoading(false)}
        onClick={() => {
          if (!active) return;
          const video = ref.current;
          if (!video) return;
          if (video.paused) {
            setManuallyPaused(false);
            void video.play();
          } else {
            setManuallyPaused(true);
            video.pause();
          }
        }}
      />
      {loading ? <div className="absolute inset-0 grid place-items-center bg-black/35 text-sm text-zinc-300">Loading video...</div> : null}
      <Button type="button" variant="secondary" size="icon" className="absolute bottom-4 right-4 rounded-full bg-black/60" onClick={() => onMutedChange(!muted)} aria-label="Toggle mute">
        {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
      </Button>
    </div>
  );
}
