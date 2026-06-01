import { EmptyState } from "@/components/shared/empty-state";
import { PostForm } from "@/components/posts/post-form";
import { listProfileOptions } from "@/lib/data";

export default async function NewPostPage() {
  const profiles = await listProfileOptions();
  return (
    <div className="mx-auto max-w-3xl">
      {profiles.length ? (
        <PostForm profiles={profiles} />
      ) : (
        <EmptyState title="No profiles available" description="Create a simulated Instagram profile before creating posts." action={{ label: "Create profile", href: "/profiles/new" }} />
      )}
    </div>
  );
}
