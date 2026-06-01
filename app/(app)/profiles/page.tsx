import Link from "next/link";
import { Plus } from "lucide-react";
import { ProfileCard } from "@/components/profiles/profile-card";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/shared/empty-state";
import { listProfiles } from "@/lib/data";

export default async function ProfilesPage() {
  const profiles = await listProfiles();
  return (
    <div className="mx-auto grid max-w-5xl gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Profiles</h1>
          <p className="text-sm text-zinc-400">Simulated Instagram identities for previews.</p>
        </div>
        <Button asChild>
          <Link href="/profiles/new">
            <Plus className="h-4 w-4" />
            New profile
          </Link>
        </Button>
      </div>
      {profiles.length ? (
        <div className="grid gap-3">{profiles.map((profile) => <ProfileCard key={profile.id} profile={profile} />)}</div>
      ) : (
        <EmptyState title="No profiles yet" description="Create a profile first so posts can show avatar, username, bio, and verification state." action={{ label: "Create profile", href: "/profiles/new" }} />
      )}
    </div>
  );
}
