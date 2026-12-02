import RequireAuth from "../utils/auth/require-auth";
import Navbar from "../components/plataforma/nav-bar";
import PlataformaEducativa from "../components/plataforma/menu";
import BottomNav from "../components/plataforma/bottom-nav";

interface Children {
  children: React.ReactNode;
}

export default function Layout({ children }: Children) {
  const allowedRoles = ["Estudiante", "Docente", "Guest"];
  return (
    <RequireAuth allowedRoles={allowedRoles}>
      <div className="h-screen bg-gray-50 flex">
        <PlataformaEducativa />
        <div className="flex-1 flex flex-col overflow-hidden md:ml-64">
          <Navbar />
          <main id="plataforma-main" className="flex-1 overflow-auto pb-16 md:pb-0">
            {children}
          </main>
        </div>
        <BottomNav />
      </div>
    </RequireAuth>
  );
}