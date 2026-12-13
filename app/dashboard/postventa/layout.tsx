import RequireAuth from "@/app/utils/auth/require-auth";
import PostventaNav from "@/app/components/postventa/postventa-nav";

interface Children {
  children: React.ReactNode;
}

export default function Layout({ children }: Children) {
  return (
    <RequireAuth allowedRoles={["Administrador", "Tutor"]}>
      <div className="min-h-full w-full bg-[#f8fafc]">
        <PostventaNav />
        <main className="mx-auto w-full max-w-[1600px] p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </RequireAuth>
  );
}
