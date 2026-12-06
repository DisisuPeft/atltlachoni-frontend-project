"use client";

import { useState } from "react";
import { useRetrieveUserQuery } from "@/redux/features/auth/authApiSlice";
import Link from "next/link";
import Image from "next/image";
import { DynamicIcon } from "@/app/ui/icon/dynamic-icon";
import { usePathname } from "next/navigation";
import { ChevronLeft, ChevronRight, Menu, X } from "lucide-react";

function rolPrincipal(roles: { nombre: string }[] | undefined) {
  if (!roles?.length) return "Usuario";
  const prioridad = ["Administrador", "Tutor", "Vendedor"];
  const encontrado = prioridad.find((r) => roles.some((rol) => rol.nombre === r));
  return encontrado ?? roles[0].nombre;
}

export default function ModulosGrid() {
  const { data: user } = useRetrieveUserQuery();
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const isActive = (href: string) => pathname.startsWith(href);

  return (
    <>
      {/* Mobile backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-30 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Mobile FAB trigger */}
      <button
        className="fixed bottom-6 left-4 z-50 lg:hidden flex items-center justify-center w-11 h-11 rounded-full bg-[#0B2540] shadow-lg transition-transform active:scale-95"
        onClick={() => setMobileOpen(true)}
        aria-label="Abrir menú"
      >
        <Menu size={20} color="#fff" />
      </button>

      {/* Sidebar */}
      <aside
        className={[
          "flex flex-col bg-[#0B2540] shrink-0 transition-all duration-300 overflow-hidden",
          /* mobile: fixed overlay */
          "fixed inset-y-0 left-0 z-40 w-64",
          mobileOpen ? "translate-x-0 shadow-2xl" : "-translate-x-full",
          /* desktop: static panel, respects collapsed width */
          "lg:static lg:inset-auto lg:z-auto lg:translate-x-0 lg:shadow-none",
          collapsed ? "lg:w-[68px]" : "lg:w-60",
        ].join(" ")}
      >
        {/* Header */}
        <div
          className={[
            "flex items-center h-14 sm:h-16 shrink-0 px-3",
            collapsed ? "justify-center" : "justify-between",
          ].join(" ")}
        >
          {!collapsed && (
            <Link href="/dashboard" className="flex items-center gap-2 min-w-0">
              <Image
                src="/assets/logos/Logo CINFA-01.webp"
                alt="CINFA"
                width={28}
                height={28}
                className="shrink-0"
              />
              <div className="min-w-0">
                <p className="text-white font-bold text-sm leading-tight truncate">CINFA</p>
                <p className="text-blue-200/60 text-[11px] leading-tight truncate">Administración</p>
              </div>
            </Link>
          )}

          {/* Desktop collapse toggle */}
          <button
            className="hidden lg:flex items-center justify-center w-7 h-7 rounded-md text-blue-200/60 hover:bg-white/10 hover:text-white transition-colors shrink-0"
            onClick={() => setCollapsed(!collapsed)}
            aria-label={collapsed ? "Expandir sidebar" : "Colapsar sidebar"}
          >
            {collapsed ? <ChevronRight size={15} /> : <ChevronLeft size={15} />}
          </button>

          {/* Mobile close */}
          <button
            className="lg:hidden flex items-center justify-center w-7 h-7 rounded-md text-blue-200/60 hover:bg-white/10"
            onClick={() => setMobileOpen(false)}
          >
            <X size={16} />
          </button>
        </div>

        {!collapsed && (
          <p className="px-5 pt-1 pb-2 text-[10px] font-semibold text-blue-200/40 uppercase tracking-widest">
            Módulos
          </p>
        )}

        {/* Nav items */}
        <nav className="flex-1 overflow-y-auto py-1 px-3 space-y-1">
          {user?.modulos_accesibles?.map((m) => {
            const active = isActive(m.href);
            return (
              <Link
                key={m.uuid}
                href={{ pathname: m.href, query: { ref: m.uuid } }}
                onClick={() => setMobileOpen(false)}
                title={collapsed ? m.nombre : undefined}
                className={[
                  "group relative flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm transition-colors",
                  active
                    ? "bg-[#1C3D5A] text-white font-semibold"
                    : "text-blue-100/70 hover:bg-white/5 hover:text-white",
                ].join(" ")}
              >
                <span className="shrink-0">
                  <DynamicIcon
                    iconName={m.icon}
                    size={18}
                    color={active ? "#ffffff" : "#93b5d6"}
                  />
                </span>

                {!collapsed && (
                  <span className="truncate leading-tight">{m.nombre}</span>
                )}

                {/* Tooltip when collapsed (desktop) */}
                {collapsed && (
                  <span className="pointer-events-none absolute left-full ml-3 whitespace-nowrap rounded-md bg-gray-900 px-2.5 py-1.5 text-xs text-white opacity-0 shadow-md transition-opacity group-hover:opacity-100 z-50">
                    {m.nombre}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        {/* Usuario */}
        <Link
          href="/dashboard/perfil"
          className={[
            "flex items-center gap-3 border-t border-white/10 hover:bg-white/5 transition-colors min-w-0 shrink-0",
            collapsed ? "justify-center py-3" : "px-5 py-4",
          ].join(" ")}
        >
          <div className="w-9 h-9 rounded-full bg-[#0056D2] flex items-center justify-center shrink-0">
            <span className="text-white text-xs font-bold">
              {user?.nombre_completo?.[0] ?? "U"}
            </span>
          </div>
          {!collapsed && (
            <>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-white truncate">
                  {user?.nombre_completo ?? "—"}
                </p>
                <p className="text-xs text-blue-200/60 truncate">
                  {rolPrincipal(user?.roles_list)}
                </p>
              </div>
              <ChevronRight className="w-4 h-4 text-blue-200/50 shrink-0" />
            </>
          )}
        </Link>
      </aside>
    </>
  );
}