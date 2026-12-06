"use client";

import { useParams } from "next/navigation";
import RegistroGratisView from "@/app/components/public/registro-gratis-view";

export default function DiplomadoGratisPage() {
  const params = useParams();
  const token = typeof params.token === "string" ? params.token : "";
  return <RegistroGratisView tipo="diplomado" token={token} />;
}
