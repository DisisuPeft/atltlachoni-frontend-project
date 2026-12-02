import { Home, BookOpen, PlayCircle, type LucideIcon } from "lucide-react";

export interface NavItem {
  id: number;
  nav: string;
  label: string;
  docenteLabel?: string;
  icon: LucideIcon;
  soloEstudiante?: boolean;
}

// Fuente única de verdad para el sidebar, el bottom nav móvil y el
// breadcrumb del header — los tres deben mostrar la misma sección activa.
export const NAV_ITEMS: NavItem[] = [
  { id: 1, nav: "/plataforma", label: "Inicio", icon: Home },
  {
    id: 2,
    nav: "/plataforma/educacion",
    label: "Mi Aprendizaje",
    docenteLabel: "Gestión docente",
    icon: BookOpen,
  },
  {
    id: 3,
    nav: "/plataforma/ponencias",
    label: "Ponencias",
    icon: PlayCircle,
    soloEstudiante: true,
  },
];

export function isNavActive(pathname: string, nav: string) {
  return nav === "/plataforma" ? pathname === "/plataforma" : pathname.startsWith(nav);
}

export function currentNavLabel(pathname: string, esDocente: boolean): string {
  if (pathname.startsWith("/plataforma/profile")) return "Mi perfil";
  const item = [...NAV_ITEMS].reverse().find((i) => isNavActive(pathname, i.nav));
  if (!item) return "Inicio";
  return esDocente && item.docenteLabel ? item.docenteLabel : item.label;
}
