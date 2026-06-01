export function LoadingState({ label = "Loading..." }: { label?: string }) {
  return (
    <div className="flex min-h-40 items-center justify-center text-sm text-zinc-400">
      <div className="mr-3 h-4 w-4 animate-spin rounded-full border-2 border-zinc-700 border-t-white" />
      {label}
    </div>
  );
}
