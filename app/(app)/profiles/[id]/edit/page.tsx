import { ProfileForm } from "@/components/profiles/profile-form";
import { getProfile } from "@/lib/data";

export default async function EditProfilePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const profile = await getProfile(id);
  return (
    <div className="mx-auto max-w-2xl">
      <ProfileForm profile={profile} />
    </div>
  );
}
