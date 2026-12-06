"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname, useSearchParams } from "next/navigation";
import { LayoutGrid, Search } from "lucide-react";
import { UserMenu } from "../plataforma/drop-down-menu";
import NotificationBell from "./notifications/notification-bell";
import {
  useRetrieveUserQuery,
  useGetPestaniaQuery,
} from "@/redux/features/auth/authApiSlice";

export default function Navbar() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const ref = searchParams.get("ref");
  const { data: user } = useRetrieveUserQuery();
  const { data: pestanias } = useGetPestaniaQuery(ref, { skip: !ref });

  const moduloActual = user?.modulos_accesibles?.find((m) =>
    pathname.startsWith(m.href),
  );
  const tabActual = pestanias?.find((t) => pathname.includes(t.href));

  return (
    <header className="sticky top-0 z-50 bg-white border-b border-gray-200">
      <div className="flex items-center h-14 sm:h-16 px-3 sm:px-6 gap-3 md:gap-6">
        {/* Logo — solo móvil, en desktop ya vive en el sidebar */}
        <Link href="/dashboard" className="flex lg:hidden items-center gap-2 shrink-0">
          <Image
            src="/assets/logos/Logo CINFA-01.webp"
            alt="Logo CINFA"
            width={32}
            height={32}
            loading="eager"
          />
          <span className="text-base font-bold text-gray-900">CINFA</span>
        </Link>

        {/* Breadcrumb — solo desktop */}
        <div className="hidden lg:flex items-center gap-2 shrink-0 min-w-0">
          <Link
            href="/dashboard"
            className="w-8 h-8 rounded-lg flex items-center justify-center text-gray-400 hover:text-[#0056D2] hover:bg-gray-50 transition-colors shrink-0"
            title="Ir al inicio"
          >
            <LayoutGrid className="w-4 h-4" />
          </Link>
          <span className="text-sm text-gray-400 truncate">
            CINFA
            {moduloActual && (
              <>
                <span className="mx-1">/</span>
                <span className={tabActual ? undefined : "text-gray-700 font-medium"}>
                  {moduloActual.nombre}
                </span>
              </>
            )}
            {tabActual && (
              <>
                <span className="mx-1">/</span>
                <span className="text-gray-700 font-medium">{tabActual.nombre}</span>
              </>
            )}
          </span>
        </div>

        {/* Buscador */}
        <div className="hidden md:flex flex-1 max-w-lg mx-auto">
          <div className="relative flex items-center w-full">
            <Search className="w-4 h-4 text-gray-400 absolute left-3.5" />
            <input
              type="text"
              placeholder="Buscar alumno, programa o prospecto"
              className="w-full h-10 pl-10 pr-4 rounded-lg border border-gray-200 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:border-[#0056D2] focus:ring-1 focus:ring-[#0056D2] bg-gray-50"
            />
          </div>
        </div>

        {/* Espaciador en móvil */}
        <div className="flex-1 md:hidden" />

        {/* Right icons */}
        <div className="flex items-center gap-1 sm:gap-2">
          <NotificationBell />
          <UserMenu />
        </div>
      </div>
    </header>
  );
}