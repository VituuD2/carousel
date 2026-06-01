import { fitModeClass } from "@/lib/utils";
import type { Slide } from "@/lib/types";

export function ImageSlide({ slide, fitMode }: { slide: Slide; fitMode: string }) {
  if (!slide.signed_url) {
    return <div className="flex h-full items-center justify-center text-sm text-zinc-500">Image unavailable</div>;
  }
  return <img src={slide.signed_url} alt={slide.original_name ?? ""} className={`h-full w-full ${fitModeClass(fitMode)}`} draggable={false} loading="eager" decoding="async" />;
}
