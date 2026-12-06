"use client";
import { Pestanias } from "@/redux/features/types/auth/auth-types";
import { DynamicIcon } from "@/app/ui/icon/dynamic-icon";

interface TabsProps {
  tabs: Pestanias[];
  activeTab?: Pestanias | undefined;
  setActiveTab: (tab: Pestanias) => void;
  pathname?: string;
}

export default function Tabs({
  tabs,
  // activeTab,
  setActiveTab,
  pathname,
}: TabsProps) {
  return (
    <div className="bg-white border-b border-gray-200 px-6">
      <nav className="-mb-px flex gap-1 overflow-x-auto" aria-label="Tabs">
        {tabs.map((tab) => {
          const isActive = pathname?.includes(tab.href);
          return (
            <button
              key={tab.uuid}
              onClick={() => setActiveTab(tab)}
              className={`relative flex items-center gap-1.5 whitespace-nowrap py-3.5 px-4 text-sm font-medium border-b-[2.5px] rounded-t-md transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0056D2]/40 cursor-pointer ${
                isActive
                  ? "border-[#0056D2] text-[#0056D2] bg-[#0056D2]/[0.04]"
                  : "border-transparent text-gray-500 hover:text-gray-800 hover:bg-gray-50 hover:border-gray-300"
              }`}
              aria-current={isActive ? "page" : undefined}
            >
              {tab.icon && (
                <DynamicIcon
                  iconName={tab.icon}
                  size={15}
                  color={isActive ? "#0056D2" : "#6b7280"}
                />
              )}
              {tab.nombre}
            </button>
          );
        })}
      </nav>
    </div>
  );
}
