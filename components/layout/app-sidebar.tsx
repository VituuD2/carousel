import Link from "next/link";
import { redirect } from "next/navigation";
import { BarChart3, Images, LayoutDashboard, LogOut, UserCircle } from "lucide-react";
import { SubmitButton } from "@/components/shared/submit-button";
import { createClient } from "@/lib/supabase/server";

const items = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/profiles", label: "Profiles", icon: UserCircle },
  { href: "/posts", label: "Posts", icon: Images },
  { href: "/posts", label: "Preview", icon: BarChart3 }
];

async function signOut() {
  "use server";
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}

export function AppSidebar() {
  return (
    <aside className="fixed inset-y-0 left-0 hidden w-64 border-r border-zinc-800 bg-black/40 p-4 backdrop-blur md:flex md:flex-col">
      <Link href="/dashboard" className="mb-8 block">
        <div className="text-lg font-semibold tracking-tight">Carousel Preview Studio</div>
        <div className="text-xs text-zinc-500">Instagram web mockups</div>
      </Link>
      <nav className="flex flex-1 flex-col gap-1">
        {items.map((item) => (
          <Link key={`${item.href}-${item.label}`} href={item.href} className="flex items-center gap-3 rounded-md px-3 py-2 text-sm text-zinc-300 transition hover:bg-zinc-900 hover:text-white">
            <item.icon className="h-4 w-4" />
            {item.label}
          </Link>
        ))}
      </nav>
      <form action={signOut}>
        <SubmitButton variant="ghost" className="w-full justify-start text-zinc-300" pendingLabel="Logging out...">
          <LogOut className="h-4 w-4" />
          Logout
        </SubmitButton>
      </form>
    </aside>
  );
}
