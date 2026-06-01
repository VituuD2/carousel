import Link from "next/link";
import { Eye, Pencil, Trash2 } from "lucide-react";
import { deletePost } from "@/app/(app)/posts/actions";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { StatusBadge, VerifiedBadge } from "@/components/ui/badge";
import { SubmitButton } from "@/components/shared/submit-button";
import type { Post } from "@/lib/types";

export function PostCard({ post }: { post: Post }) {
  return (
    <Card>
      <CardContent className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="truncate font-medium">{post.title}</h3>
            <StatusBadge>{post.status ?? "draft"}</StatusBadge>
          </div>
          <div className="mt-1 flex items-center gap-1 text-sm text-zinc-400">
            <span>@{post.profiles?.username ?? "profile"}</span>
            {post.profiles?.is_verified ? <VerifiedBadge /> : null}
            <span>·</span>
            <span>{post.slides_count ?? 0} slides</span>
            <span>·</span>
            <span>{post.aspect_ratio}</span>
          </div>
        </div>
        <div className="flex gap-2">
          <Button asChild variant="secondary" size="sm">
            <Link href={`/posts/${post.id}/preview`}>
              <Eye className="h-4 w-4" />
              Preview
            </Link>
          </Button>
          <Button asChild variant="outline" size="sm">
            <Link href={`/posts/${post.id}/edit`}>
              <Pencil className="h-4 w-4" />
              Edit
            </Link>
          </Button>
          <form action={deletePost.bind(null, post.id)}>
            <SubmitButton variant="ghost" size="icon" aria-label="Delete post" pendingLabel="">
              <Trash2 className="h-4 w-4" />
            </SubmitButton>
          </form>
        </div>
      </CardContent>
    </Card>
  );
}
