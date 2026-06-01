import { MoreHorizontal } from "lucide-react";
import { ActionButtons } from "@/components/preview/action-buttons";
import { CarouselFrame } from "@/components/preview/carousel-frame";
import { Button } from "@/components/ui/button";
import { VerifiedBadge } from "@/components/ui/badge";
import { formatCompactNumber, formatDateLabel } from "@/lib/utils";
import type { PostWithRelations } from "@/lib/types";

const fallbackCaption = "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore.";

export function InstagramPostPreview({ post }: { post: PostWithRelations }) {
  const profile = post.profiles;
  const caption = post.caption?.trim() || fallbackCaption;

  return (
    <div className="mx-auto flex min-h-[70vh] w-full max-w-6xl items-start justify-center sm:items-center">
      <div className="grid w-full overflow-hidden border border-zinc-800 bg-black shadow-2xl sm:rounded-lg lg:grid-cols-[minmax(0,760px)_380px]">
        <div className="flex min-w-0 items-center justify-center bg-black">
          <CarouselFrame slides={post.post_slides} aspectRatio={post.aspect_ratio} fitMode={post.fit_mode} />
        </div>
        <aside className="flex min-h-0 flex-col border-t border-zinc-800 bg-zinc-950 lg:min-h-[560px] lg:border-l lg:border-t-0">
          <header className="flex items-center gap-3 border-b border-zinc-800 p-3 sm:p-4">
            <div className="h-9 w-9 shrink-0 overflow-hidden rounded-full bg-zinc-800 sm:h-10 sm:w-10">
              {profile.avatar_url ? <img src={profile.avatar_url} alt="" className="h-full w-full object-cover" /> : null}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1 text-sm font-semibold">
                <span className="truncate">{profile.username}</span>
                {profile.is_verified ? <VerifiedBadge /> : null}
              </div>
            </div>
            <Button variant="ghost" size="sm" className="px-2 text-sky-400 hover:text-sky-300 sm:px-3">Follow</Button>
            <Button variant="ghost" size="icon" aria-label="More options">
              <MoreHorizontal className="h-5 w-5" />
            </Button>
          </header>
          <div className="max-h-52 flex-1 overflow-auto p-3 sm:max-h-72 sm:p-4 lg:max-h-none">
            <div className="flex gap-3">
              <div className="hidden h-8 w-8 shrink-0 overflow-hidden rounded-full bg-zinc-800 sm:block">
                {profile.avatar_url ? <img src={profile.avatar_url} alt="" className="h-full w-full object-cover" /> : null}
              </div>
              <p className="text-sm leading-6">
                <span className="mr-1 font-semibold">{profile.username}</span>
                {caption}
              </p>
            </div>
            <div className="mt-6 hidden rounded-md border border-zinc-800 p-4 text-center text-sm text-zinc-500 sm:block">No comments yet.</div>
          </div>
          <footer className="border-t border-zinc-800 p-2.5 sm:p-3">
            <ActionButtons />
            <div className="px-1 pb-2 pt-1 text-sm font-semibold">
              {post.likes_count && post.likes_count > 0 ? `${formatCompactNumber(post.likes_count)} likes` : "Liked by user and others"}
            </div>
            <div className="px-1 text-xs uppercase text-zinc-500">{post.simulated_date || formatDateLabel(post.created_at)}</div>
            <div className="mt-3 hidden border-t border-zinc-800 px-1 pt-3 text-sm text-zinc-500 sm:block">Add a comment...</div>
          </footer>
        </aside>
      </div>
    </div>
  );
}
