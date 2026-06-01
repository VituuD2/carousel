import Link from "next/link";
import { Eye } from "lucide-react";
import { MediaUploader } from "@/components/posts/media-uploader";
import { PostForm } from "@/components/posts/post-form";
import { ShareLinkPanel } from "@/components/posts/share-link-panel";
import { SlideSortableList } from "@/components/posts/slide-sortable-list";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getPostForPreview, listProfileOptions } from "@/lib/data";

export default async function EditPostPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [previewPost, profiles] = await Promise.all([getPostForPreview(id), listProfileOptions()]);
  const slides = previewPost.post_slides;

  return (
    <div className="mx-auto grid max-w-6xl gap-6 lg:grid-cols-[minmax(0,1fr)_420px]">
      <div className="grid gap-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-semibold">Edit post</h1>
          <Button asChild variant="secondary">
            <Link href={`/posts/${id}/preview`}>
              <Eye className="h-4 w-4" />
              Preview
            </Link>
          </Button>
        </div>
        <PostForm post={previewPost} profiles={profiles} />
        <ShareLinkPanel postId={id} initialToken={previewPost.share_token} initialEnabled={previewPost.is_public} />
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Slides</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4">
          {slides.length === 0 ? <MediaUploader postId={id} slideCount={0} /> : null}
          <SlideSortableList postId={id} slides={slides} />
          {slides.length > 0 ? <MediaUploader postId={id} slideCount={slides.length} /> : null}
        </CardContent>
      </Card>
    </div>
  );
}
