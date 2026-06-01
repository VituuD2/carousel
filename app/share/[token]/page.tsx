import { notFound } from "next/navigation";
import { InstagramPostPreview } from "@/components/preview/instagram-post-preview";
import { getPublicPostForPreview } from "@/lib/data";

export default async function PublicSharePage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const post = await getPublicPostForPreview(token);
  if (!post) notFound();

  return (
    <main className="min-h-screen bg-black px-2 py-3 sm:px-4 sm:py-6">
      <InstagramPostPreview post={post} />
    </main>
  );
}
