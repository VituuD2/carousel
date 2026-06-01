import Link from "next/link";
import { Trash2 } from "lucide-react";
import { deleteProfile } from "@/app/(app)/profiles/actions";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { VerifiedBadge } from "@/components/ui/badge";
import { SubmitButton } from "@/components/shared/submit-button";
import type { Profile } from "@/lib/types";

export function ProfileCard({ profile }: { profile: Profile }) {
  return (
    <Card>
      <CardContent className="flex items-center gap-4 p-4">
        <div className="h-14 w-14 overflow-hidden rounded-full bg-zinc-800">
          {profile.avatar_url ? <img src={profile.avatar_url} alt="" className="h-full w-full object-cover" /> : null}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1 font-medium">
            <span className="truncate">{profile.display_name}</span>
            {profile.is_verified ? <VerifiedBadge /> : null}
          </div>
          <div className="truncate text-sm text-zinc-400">@{profile.username}</div>
          <div className="mt-1 text-xs text-zinc-500">{profile.posts_count ?? 0} linked posts</div>
        </div>
        <Button asChild variant="secondary" size="sm">
          <Link href={`/profiles/${profile.id}/edit`}>Edit</Link>
        </Button>
        <form action={deleteProfile.bind(null, profile.id)}>
          <SubmitButton variant="ghost" size="icon" aria-label="Delete profile" pendingLabel="">
            <Trash2 className="h-4 w-4" />
          </SubmitButton>
        </form>
      </CardContent>
    </Card>
  );
}
