"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { LayoutGrid, Search } from "lucide-react";
import Badge from "../plataforma/badge";
import { UserMenu } from "../plataforma/drop-down-menu";
import { useRetrieveUserQuery } from "@/redux/features/auth/authApiSlice";
import { currentNavLabel } from "./nav-items";

export default function Navbar() {
  const pathname = usePathname();
  const { data: user } = useRetrieveUserQuery();
  const esDocente = user?.roles_list?.some((r) => r.nombre === "Docente") ?? false;
  const seccion = currentNavLabel(pathname, esDocente);

  return (
    <header className="sticky top-0 z-30 bg-white border-b border-gray-200">
      <div className="flex items-center h-14 md:h-16 px-4 md:px-6 gap-3 md:gap-6">
        {/* Logo — solo móvil, en desktop ya vive en el sidebar */}
        <Link href="/plataforma" className="flex md:hidden items-center gap-2 shrink-0">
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
        <div className="hidden md:flex items-center gap-2 shrink-0">
          <Link
            href="/plataforma"
            className="w-8 h-8 rounded-lg flex items-center justify-center text-gray-400 hover:text-[#0056D2] hover:bg-gray-50 transition-colors"
            title="Ir al inicio"
          >
            <LayoutGrid className="w-4 h-4" />
          </Link>
          <span className="text-sm text-gray-400">
            CINFA <span className="mx-1">/</span>
            <span className="text-gray-700 font-medium">{seccion}</span>
          </span>
        </div>

        {/* Buscador */}
        <div className="hidden md:flex flex-1 max-w-lg mx-auto">
          <div className="relative flex items-center w-full">
            <Search className="w-4 h-4 text-gray-400 absolute left-3.5" />
            <input
              type="text"
              placeholder="Buscar clases o materiales"
              className="w-full h-10 pl-10 pr-4 rounded-lg border border-gray-200 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:border-[#0056D2] focus:ring-1 focus:ring-[#0056D2] bg-gray-50"
            />
          </div>
        </div>

        {/* Espaciador en móvil */}
        <div className="flex-1 md:hidden" />

        {/* Right icons */}
        <div className="flex items-center gap-2 md:gap-3">
          <Badge />
          <UserMenu />
        </div>
      </div>
    </header>
  );
}
