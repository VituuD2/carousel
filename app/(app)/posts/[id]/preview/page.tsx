import Link from "next/link";
import { Pencil } from "lucide-react";
import { ShareLinkPanel } from "@/components/posts/share-link-panel";
import { InstagramPostPreview } from "@/components/preview/instagram-post-preview";
import { Button } from "@/components/ui/button";
import { getPostForPreview } from "@/lib/data";

export default async function PreviewPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const post = await getPostForPreview(id);

  return (
    <div className="grid gap-6">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">{post.title}</h1>
          <p className="text-sm text-zinc-400">Instagram Web-style preview</p>
        </div>
        <Button asChild variant="secondary">
          <Link href={`/posts/${id}/edit`}>
            <Pencil className="h-4 w-4" />
            Edit
          </Link>
        </Button>
      </div>
      <div className="mx-auto w-full max-w-6xl">
        <ShareLinkPanel postId={id} initialToken={post.share_token} initialEnabled={post.is_public} />
      </div>
      <InstagramPostPreview post={post} />
    </div>
  );
}
