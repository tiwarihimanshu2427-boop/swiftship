
import { Menu, UserRound, Package } from "lucide-react";
import { getUser } from "../services/api";

export default function Topbar({ onMenuClick }) {
  const user = getUser();
  const initial = (user?.name || "U").charAt(0).toUpperCase();

  return (
    <header className="relative z-30 flex h-[76px] shrink-0 items-center justify-between gap-3 border-b border-white/[0.07] bg-[#0b1423] px-4 sm:px-6 lg:px-8">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onMenuClick}
          className="rounded-lg p-2 text-slate-300 transition hover:bg-white/5 hover:text-orange-400 lg:hidden"
          aria-label="Open menu"
        >
          <Menu size={22} />
        </button>

        <div className="min-w-0">
          <h1 className="truncate text-base font-bold text-white sm:text-lg">
            Customer Workspace
          </h1>
          <p className="hidden text-[11px] text-slate-500 sm:block">
            Manage your shipments and deliveries
          </p>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-3 border-l border-white/10 pl-3 sm:gap-4 sm:pl-5">
        <div className="hidden items-center gap-2 rounded-xl border border-white/10 bg-[#101c2e] px-3 py-2 md:flex">
          <Package size={16} className="text-orange-400" />
          <span className="text-xs text-slate-400">
            Customer Portal
          </span>
        </div>

        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-orange-400 to-orange-600 text-sm font-black text-white sm:h-10 sm:w-10">
          {initial}
        </div>

        <div className="hidden min-w-0 sm:block">
          <p className="max-w-[150px] truncate text-xs font-bold text-white sm:text-sm">
            {user?.name || "Customer"}
          </p>
          <p className="mt-0.5 text-[10px] text-slate-500">
            Customer Account
          </p>
        </div>

        <UserRound size={17} className="hidden text-slate-500 md:block" />
      </div>
    </header>
  );
}
