
import { useState } from "react";
import { Outlet } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import Topbar from "../components/Topbar";

export default function DashboardLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);

  const closeMenu = () => setMobileOpen(false);

  return (
    <div className="flex h-screen w-full overflow-hidden bg-[#080f1d] text-white">
      <Sidebar
        mobileOpen={mobileOpen}
        onClose={closeMenu}
      />

      {/* MAIN CUSTOMER WORKSPACE */}
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden lg:ml-[260px]">
        <Topbar onMenuClick={() => setMobileOpen(true)} />

        {/* ONLY THIS AREA SCROLLS */}
        <main className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto overscroll-contain">
          <div className="mx-auto w-full max-w-[1600px] p-4 sm:p-6 lg:p-8">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
