import CuentaDetailView from "@/app/components/postventa/cuenta-detail-view";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <CuentaDetailView id={Number(id)} />;
}
