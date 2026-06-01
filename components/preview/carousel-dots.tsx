export function CarouselDots({ total, active }: { total: number; active: number }) {
  if (total <= 1) return null;
  return (
    <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 gap-1.5">
      {Array.from({ length: total }).map((_, index) => (
        <span key={index} className={`h-1.5 w-1.5 rounded-full ${index === active ? "bg-sky-400" : "bg-white/50"}`} />
      ))}
    </div>
  );
}
