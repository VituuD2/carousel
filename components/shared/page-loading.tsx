export function PageLoading() {
  return (
    <div className="mx-auto grid max-w-6xl gap-6 page-enter">
      <div className="space-y-3">
        <div className="h-8 w-56 rounded-md bg-zinc-800 loading-shimmer" />
        <div className="h-4 w-80 max-w-full rounded-md bg-zinc-900 loading-shimmer" />
      </div>
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_420px]">
        <div className="h-96 rounded-lg border border-zinc-800 bg-zinc-950 loading-shimmer" />
        <div className="h-96 rounded-lg border border-zinc-800 bg-zinc-950 loading-shimmer" />
      </div>
    </div>
  );
}
