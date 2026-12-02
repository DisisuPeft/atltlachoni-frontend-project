"use client";

import { useRef, useState, useEffect } from "react";
import { Bell } from "lucide-react";
import {
  useGetNotificationsQuery,
  useGetUnreadNotificationsCountQuery,
  useMarkNotificationReadMutation,
} from "@/redux/features/notifications/notificationsApiSlice";

function formatFecha(iso: string) {
  try {
    return new Date(iso).toLocaleString("es-MX", {
      day: "2-digit",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return iso;
  }
}

export default function Badge() {
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const { data: unread } = useGetUnreadNotificationsCountQuery();
  const { data: notificaciones } = useGetNotificationsQuery(undefined, {
    skip: !isOpen,
  });
  const [marcarLeido] = useMarkNotificationReadMutation();

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
      return () => document.removeEventListener("mousedown", handleClickOutside);
    }
  }, [isOpen]);

  const hasUnread = (unread?.count ?? 0) > 0;

  return (
    <div className="relative" ref={menuRef}>
      <button
        type="button"
        onClick={() => setIsOpen((v) => !v)}
        className="p-2 text-gray-500 hover:text-gray-700 relative cursor-pointer rounded-lg hover:bg-gray-50 transition-colors"
        aria-label="Notificaciones"
      >
        <Bell className="w-5 h-5" />
        {hasUnread && (
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full" />
        )}
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-80 bg-white rounded-lg shadow-lg border border-gray-200 py-1 z-50">
          <div className="px-4 py-2.5 border-b border-gray-100">
            <p className="text-sm font-semibold text-gray-900">Notificaciones</p>
          </div>

          <div className="max-h-80 overflow-y-auto">
            {!notificaciones?.results?.length ? (
              <p className="px-4 py-6 text-center text-sm text-gray-400">
                Sin notificaciones
              </p>
            ) : (
              notificaciones.results.map((n) => (
                <button
                  key={n.id}
                  type="button"
                  onClick={() => {
                    if (!n.leido) marcarLeido(n.id);
                  }}
                  className={`w-full text-left px-4 py-2.5 text-sm transition-colors hover:bg-gray-50 ${
                    n.leido ? "text-gray-500" : "text-gray-800 bg-blue-50/40"
                  }`}
                >
                  <p className="font-medium truncate">
                    Nuevo lead: {n.nombre_lead}
                  </p>
                  {n.diplomado && (
                    <p className="text-xs text-gray-400 truncate">{n.diplomado}</p>
                  )}
                  <p className="text-xs text-gray-400 mt-0.5">
                    {formatFecha(n.creado_en)}
                  </p>
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
