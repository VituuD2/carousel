import { AppSidebar } from "@/components/layout/app-sidebar";
import { requireUser } from "@/lib/data";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  await requireUser();
  return (
    <div className="min-h-screen">
      <AppSidebar />
      <main className="page-enter px-4 py-6 md:ml-64 md:px-8">{children}</main>
    </div>
  );
}
