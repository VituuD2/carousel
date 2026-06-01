"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export function CarouselNavigation({ active, total, onPrevious, onNext }: { active: number; total: number; onPrevious: () => void; onNext: () => void }) {
  return (
    <>
      {active > 0 ? (
        <Button
          type="button"
          variant="secondary"
          size="icon"
          className="absolute left-3 top-1/2 z-20 h-9 w-9 -translate-y-1/2 rounded-full bg-black/60"
          onPointerDown={(event) => event.stopPropagation()}
          onPointerUp={(event) => event.stopPropagation()}
          onClick={(event) => {
            event.stopPropagation();
            onPrevious();
          }}
          aria-label="Previous slide"
        >
          <ChevronLeft className="h-5 w-5" />
        </Button>
      ) : null}
      {active < total - 1 ? (
        <Button
          type="button"
          variant="secondary"
          size="icon"
          className="absolute right-3 top-1/2 z-20 h-9 w-9 -translate-y-1/2 rounded-full bg-black/60"
          onPointerDown={(event) => event.stopPropagation()}
          onPointerUp={(event) => event.stopPropagation()}
          onClick={(event) => {
            event.stopPropagation();
            onNext();
          }}
          aria-label="Next slide"
        >
          <ChevronRight className="h-5 w-5" />
        </Button>
      ) : null}
    </>
  );
}
