import RequireAuth from "@/app/utils/auth/require-auth";
import ReglasView from "@/app/components/postventa/reglas-view";

/** Configuración, no operación diaria: solo Administrador. */
export default function Page() {
  return (
    <RequireAuth allowedRoles={["Administrador"]}>
      <ReglasView />
    </RequireAuth>
  );
}
