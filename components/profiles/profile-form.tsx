import { createProfile, updateProfile } from "@/app/(app)/profiles/actions";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { SubmitButton } from "@/components/shared/submit-button";
import type { Profile } from "@/lib/types";

export function ProfileForm({ profile }: { profile?: Profile }) {
  const action = profile ? updateProfile.bind(null, profile.id) : createProfile;

  return (
    <Card>
      <CardHeader>
        <CardTitle>{profile ? "Edit profile" : "New profile"}</CardTitle>
      </CardHeader>
      <CardContent>
        <form action={action} className="grid gap-5" encType="multipart/form-data">
          <div className="grid gap-2">
            <Label htmlFor="display_name">Display name</Label>
            <Input id="display_name" name="display_name" defaultValue={profile?.display_name} required />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="username">Username</Label>
            <Input id="username" name="username" defaultValue={profile?.username} required />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="avatar">Avatar</Label>
            <Input id="avatar" name="avatar" type="file" accept="image/png,image/jpeg,image/webp" />
          </div>
          <label className="flex items-center gap-3 text-sm text-zinc-200">
            <Checkbox name="is_verified" defaultChecked={Boolean(profile?.is_verified)} value="true" />
            Verified account
          </label>
          <div className="grid gap-2">
            <Label htmlFor="bio">Bio</Label>
            <Textarea id="bio" name="bio" defaultValue={profile?.bio ?? ""} />
          </div>
          <SubmitButton pendingLabel={profile ? "Saving..." : "Creating..."}>{profile ? "Save profile" : "Create profile"}</SubmitButton>
        </form>
      </CardContent>
    </Card>
  );
}
