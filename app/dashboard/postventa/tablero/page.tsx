import { PageHeader } from "@/app/components/postventa/shared";
import TableroView from "@/app/components/postventa/tablero-view";

export default function Page() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Pipeline de postventa"
        description="Arrastra las cuentas entre etapas. Selecciona varias para moverlas o asignarles tutor de una vez."
      />
      <TableroView />
    </div>
  );
}
