import Link from "next/link";
import { Plus } from "lucide-react";
import { PostCard } from "@/components/posts/post-card";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/shared/empty-state";
import { listPosts, listProfiles } from "@/lib/data";

export default async function PostsPage() {
  const [posts, profiles] = await Promise.all([listPosts(), listProfiles()]);

  return (
    <div className="mx-auto grid max-w-6xl gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Posts</h1>
          <p className="text-sm text-zinc-400">Build carousels and open live previews.</p>
        </div>
        <Button asChild disabled={profiles.length === 0}>
          <Link href={profiles.length ? "/posts/new" : "/profiles/new"}>
            <Plus className="h-4 w-4" />
            New post
          </Link>
        </Button>
      </div>
      {profiles.length === 0 ? (
        <EmptyState title="Create a profile first" description="Posts need a linked simulated Instagram profile before you can build a carousel." action={{ label: "Create profile", href: "/profiles/new" }} />
      ) : posts.length ? (
        <div className="grid gap-3">{posts.map((post) => <PostCard key={post.id} post={post} />)}</div>
      ) : (
        <EmptyState title="No posts yet" description="Create a post, upload up to 20 slides, and open the Instagram-style preview." action={{ label: "Create post", href: "/posts/new" }} />
      )}
    </div>
  );
}
