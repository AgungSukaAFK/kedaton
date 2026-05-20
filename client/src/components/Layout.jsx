import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import {
  LayoutDashboard,
  Home,
  ShoppingCart,
  CreditCard,
  CalendarDays,
  KeyRound,
  Megaphone,
  FileText,
  ClipboardList,
  Wrench,
  Users,
  LogOut,
  Search,
} from "lucide-react";

const ROLE_LABEL = {
  customer: "Konsumen",
  admin: "Administrator",
  marketing: "Marketing",
  lapangan: "Petugas Lapangan",
  pimpinan: "Pimpinan",
};

const MENUS = {
  customer: [
    { to: "/customer", label: "Dashboard Utama", icon: LayoutDashboard },
    { to: "/customer/katalog", label: "Katalog Unit", icon: Home },
    { to: "/customer/pemesanan", label: "Riwayat Pesanan", icon: ShoppingCart },
    {
      to: "/customer/pengaduan/buat",
      label: "Ajukan Pengaduan",
      icon: Megaphone,
      end: true,
    },
    {
      to: "/customer/pengaduan",
      label: "Riwayat Pengaduan",
      icon: ClipboardList,
      end: true,
    },
  ],
  admin: [
    { to: "/admin", label: "Dashboard Utama", icon: LayoutDashboard },
    {
      to: "/admin/serah-terima",
      label: "Menu Serah Terima Kunci",
      icon: KeyRound,
    },
    {
      to: "/admin/pengaduan",
      label: "Menu Pengaduan Konsumen",
      icon: Megaphone,
    },
    { to: "/admin/laporan", label: "Menu Laporan", icon: FileText },
  ],
  marketing: [
    { to: "/marketing", label: "Dashboard Utama", icon: LayoutDashboard },
    { to: "/marketing/unit", label: "Kelola Unit", icon: Home },
    { to: "/marketing/pemesanan", label: "Pemesanan", icon: ShoppingCart },
    { to: "/marketing/pembayaran", label: "Pembayaran", icon: CreditCard },
    { to: "/marketing/survei", label: "Jadwal Survei", icon: CalendarDays },
  ],
  lapangan: [
    { to: "/lapangan", label: "Dashboard Utama", icon: LayoutDashboard },
    { to: "/lapangan/tugas", label: "Daftar Tugas", icon: Wrench },
  ],
  pimpinan: [
    { to: "/pimpinan", label: "Dashboard Utama", icon: LayoutDashboard },
    { to: "/pimpinan/laporan", label: "Laporan", icon: FileText },
    { to: "/pimpinan/user", label: "Manajemen User", icon: Users },
  ],
};

export default function Layout({ children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const menus = MENUS[user?.role] || [];

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const initials = user?.nama
    ? user.nama
        .split(" ")
        .map((w) => w[0])
        .join("")
        .slice(0, 2)
        .toUpperCase()
    : "?";

  return (
    <div className="flex h-screen bg-[#eef4fb]">
      {/* Sidebar */}
      <aside className="relative w-72 shrink-0 overflow-hidden border-r border-blue-900/10 bg-gradient-to-b from-[#1e4f94] via-[#2d65ad] to-[#457ac2] text-white shadow-[0_20px_60px_rgba(23,65,126,0.22)]">
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute -top-10 -right-10 h-36 w-36 rounded-full bg-white/10 blur-2xl" />
          <div className="absolute bottom-20 -left-8 h-32 w-32 rounded-full bg-sky-200/10 blur-2xl" />
        </div>

        <div className="relative flex h-full flex-col px-4 py-5">
          {/* Logo */}
          <div className="rounded-3xl border border-white/15 bg-white/8 px-4 py-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] backdrop-blur-sm">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white text-lg text-blue-700 shadow-sm shrink-0">
                <span>🏛️</span>
              </div>
              <div>
                <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-blue-100/80">
                  AIDA System
                </p>
                <p className="mt-1 font-semibold leading-tight text-white">
                  Perumahan Kedaton Grande
                </p>
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between rounded-2xl bg-white/10 px-3 py-3">
              <div>
                <p className="text-[11px] uppercase tracking-[0.18em] text-blue-100/70">
                  Active Workspace
                </p>
                <p className="mt-1 text-sm font-medium text-white">
                  Dashboard Internal
                </p>
              </div>
              <div className="rounded-full border border-emerald-200/20 bg-emerald-300/15 px-2.5 py-1 text-[11px] font-medium text-emerald-100">
                Online
              </div>
            </div>
          </div>

          <div className="mt-4 rounded-3xl border border-white/12 bg-white/10 p-4 backdrop-blur-sm">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-sm font-bold text-blue-700 shadow-sm">
                {initials}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-white">
                  {user?.nama || "Pengguna"}
                </p>
                <p className="mt-0.5 text-xs text-blue-100/80">
                  {ROLE_LABEL[user?.role] || "Role"}
                </p>
              </div>
            </div>

            <div className="mt-3 flex items-center justify-between rounded-2xl bg-blue-950/20 px-3 py-2 text-xs text-blue-100/85">
              <span>Akses</span>
              <span className="rounded-full border border-white/10 bg-white/10 px-2 py-0.5 font-medium text-white">
                {user?.role || "-"}
              </span>
            </div>
          </div>

          {/* Nav */}
          <div className="mt-5 px-2">
            <p className="px-3 text-[11px] font-medium uppercase tracking-[0.22em] text-blue-100/70">
              Main Navigation
            </p>
          </div>

          <nav className="mt-2 flex-1 space-y-1.5 overflow-y-auto px-2 py-2">
            {menus.map((m) => {
              const Icon = m.icon;
              return (
                <NavLink
                  key={m.to}
                  to={m.to}
                  end={m.end ?? m.to.split("/").length === 2}
                  className={({ isActive }) =>
                    `group flex items-center gap-3 rounded-2xl px-3.5 py-3 text-sm transition-all duration-200 ${
                      isActive
                        ? "bg-white text-blue-800 shadow-[0_12px_24px_rgba(15,55,120,0.18)] font-semibold"
                        : "text-blue-50/90 hover:bg-white/10 hover:text-white"
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      <div
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-colors ${
                          isActive
                            ? "bg-blue-100 text-blue-700"
                            : "bg-white/10 text-blue-50 group-hover:bg-white/15"
                        }`}
                      >
                        <Icon size={17} className="shrink-0" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <span className="block truncate">{m.label}</span>
                      </div>
                      <div
                        className={`h-2 w-2 rounded-full transition-opacity ${
                          isActive
                            ? "bg-blue-500 opacity-100"
                            : "bg-white/40 opacity-0 group-hover:opacity-100"
                        }`}
                      />
                    </>
                  )}
                </NavLink>
              );
            })}
          </nav>

          {/* Logout */}
          <div className="mt-3 border-t border-white/10 px-2 pt-4">
            <button
              onClick={handleLogout}
              className="flex w-full items-center gap-3 rounded-2xl border border-white/12 bg-white/10 px-3.5 py-3 text-sm text-blue-50 transition-all hover:bg-white/16"
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/10">
                <LogOut size={17} />
              </div>
              <div className="flex-1 text-left">
                <span className="block font-medium">Logout</span>
                <span className="block text-xs text-blue-100/70">
                  Keluar dari sesi aplikasi
                </span>
              </div>
            </button>
          </div>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Topbar */}
        <header className="h-16 shrink-0 border-b border-slate-200/80 bg-white/90 px-6 backdrop-blur-sm flex items-center justify-between">
          <div>
            <p className="text-sm font-semibold text-slate-700">
              {ROLE_LABEL[user?.role] || "Dashboard"}
            </p>
            <p className="text-xs text-slate-400">
              Selamat datang kembali di panel AIDA
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="relative hidden md:block">
              <Search
                size={15}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="text"
                placeholder="Search..."
                className="w-60 rounded-full border border-slate-200 bg-slate-50 py-2 pl-9 pr-4 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-200"
              />
            </div>
            <div className="flex items-center gap-3 rounded-full border border-slate-200 bg-white px-2 py-1 shadow-sm">
              <div className="text-right hidden sm:block">
                <p className="text-xs font-medium text-slate-700">
                  {user?.nama || "Pengguna"}
                </p>
                <p className="text-[11px] text-slate-400">
                  {ROLE_LABEL[user?.role] || "Role"}
                </p>
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-blue-700 to-blue-500 text-sm font-semibold text-white">
                {initials}
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-auto">
          <div className="p-6">{children}</div>
        </main>
      </div>
    </div>
  );
}
