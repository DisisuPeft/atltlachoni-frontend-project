"use client";

import { useRetrieveUserQuery } from "@/redux/features/auth/authApiSlice";
import { usePathname } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { Headset, ChevronRight } from "lucide-react";
import { NAV_ITEMS, isNavActive } from "./nav-items";

const WA_SOPORTE = "https://wa.link/fgv19q";

function rolActual(roles: { nombre: string }[] | undefined) {
  if (!roles?.length) return "Usuario";
  if (roles.some((r) => r.nombre === "Docente")) return "Docente";
  if (roles.some((r) => r.nombre === "Administrador")) return "Administrador";
  if (roles.some((r) => r.nombre === "Tutor")) return "Tutor";
  return "Alumno/a";
}

export default function PlataformaEducativa() {
  const { data: user } = useRetrieveUserQuery();
  const pathname = usePathname();

  const esDocente = user?.roles_list?.some((r) => r.nombre === "Docente") ?? false;
  const navItems = NAV_ITEMS.filter((item) => !(item.soloEstudiante && esDocente));

  return (
    // Solo visible en desktop — en móvil la navegación es el BottomNav
    <aside className="hidden md:flex fixed left-0 top-0 h-screen w-64 bg-[#0B2540] flex-col z-40">
      {/* Logo */}
      <Link href="/plataforma" className="flex items-center gap-2.5 px-5 pt-5 pb-4 shrink-0">
        <Image
          src="/assets/logos/Logo CINFA-01.webp"
          alt="CINFA"
          width={32}
          height={32}
          className="shrink-0"
        />
        <div className="min-w-0">
          <p className="text-white font-bold text-base leading-tight">CINFA</p>
          <p className="text-blue-200/60 text-xs leading-tight">Campus virtual</p>
        </div>
      </Link>

      {/* Navegación */}
      <nav className="flex-1 px-3 pt-2 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = isNavActive(pathname, item.nav);
          const label = esDocente && item.docenteLabel ? item.docenteLabel : item.label;
          return (
            <Link
              key={item.id}
              href={item.nav}
              className={`flex items-center gap-3 px-3.5 py-2.5 rounded-lg transition-colors text-sm ${
                active
                  ? "bg-[#1C3D5A] text-white font-semibold"
                  : "text-blue-100/70 hover:bg-white/5 hover:text-white"
              }`}
            >
              <Icon className="w-[18px] h-[18px] shrink-0" />
              {label}
            </Link>
          );
        })}
      </nav>

      {/* Ayuda */}
      <div className="px-3 pb-2">
        <a
          href={WA_SOPORTE}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm text-blue-100/70 hover:bg-white/5 hover:text-white transition-colors"
        >
          <Headset className="w-[18px] h-[18px] shrink-0" />
          Ayuda de mi tutora
        </a>
      </div>

      {/* Usuario */}
      <Link
        href="/plataforma/profile"
        className="flex items-center gap-3 px-5 py-4 border-t border-white/10 hover:bg-white/5 transition-colors min-w-0"
      >
        <div className="w-9 h-9 rounded-full bg-[#0056D2] flex items-center justify-center shrink-0">
          <span className="text-white text-xs font-bold">
            {user?.nombre_completo?.[0] ?? "U"}
          </span>
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-white truncate">
            {user?.nombre_completo ?? "—"}
          </p>
          <p className="text-xs text-blue-200/60 truncate">
            {rolActual(user?.roles_list)}
          </p>
        </div>
        <ChevronRight className="w-4 h-4 text-blue-200/50 shrink-0" />
      </Link>
    </aside>
  );
}
