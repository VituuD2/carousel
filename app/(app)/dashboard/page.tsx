import Link from "next/link";
import { Images, Plus, UserCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { listPosts, listProfiles } from "@/lib/data";

export default async function DashboardPage() {
  const [profiles, posts] = await Promise.all([listProfiles(), listPosts()]);

  return (
    <div className="mx-auto grid max-w-6xl gap-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Dashboard</h1>
          <p className="text-sm text-zinc-400">Create profiles, assemble carousels, and preview them like Instagram Web.</p>
        </div>
        <Button asChild>
          <Link href="/posts/new">
            <Plus className="h-4 w-4" />
            New post
          </Link>
        </Button>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <UserCircle className="h-4 w-4" />
              Profiles
            </CardTitle>
          </CardHeader>
          <CardContent className="text-3xl font-semibold">{profiles.length}</CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Images className="h-4 w-4" />
              Posts
            </CardTitle>
          </CardHeader>
          <CardContent className="text-3xl font-semibold">{posts.length}</CardContent>
        </Card>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Recent posts</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3">
          {posts.slice(0, 5).map((post) => (
            <Link key={post.id} href={`/posts/${post.id}/preview`} className="flex items-center justify-between rounded-md border border-zinc-800 p-3 hover:bg-zinc-900">
              <div>
                <div className="font-medium">{post.title}</div>
                <div className="text-sm text-zinc-500">@{post.profiles?.username ?? "profile"} · {post.slides_count ?? 0} slides</div>
              </div>
              <span className="text-sm text-zinc-400">Preview</span>
            </Link>
          ))}
          {posts.length === 0 ? <p className="text-sm text-zinc-400">No posts yet.</p> : null}
        </CardContent>
      </Card>
    </div>
  );
}
