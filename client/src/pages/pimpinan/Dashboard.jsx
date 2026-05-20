import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { BarChart3, Building2, ShieldCheck, Users, Wrench } from "lucide-react";
import Layout from "../../components/Layout";
import Badge from "../../components/Badge";
import api from "../../utils/axios";
import {
  MetricCard,
  MiniBarChart,
  Panel,
  QuickTable,
} from "../../components/DashboardWidgets";

function formatMonth(value) {
  if (!value) return "-";
  const [year, month] = value.split("-");
  return new Date(Number(year), Number(month) - 1, 1).toLocaleDateString(
    "id-ID",
    {
      month: "short",
      year: "2-digit",
    },
  );
}

export default function PimpinanDashboard() {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [tugas, setTugas] = useState([]);

  useEffect(() => {
    Promise.all([
      api.get("/statistik").catch(() => ({ data: null })),
      api.get("/user").catch(() => ({ data: [] })),
      api.get("/tugas-perbaikan").catch(() => ({ data: [] })),
    ]).then(([statsRes, usersRes, tugasRes]) => {
      setStats(statsRes.data);
      setUsers(usersRes.data || []);
      setTugas(tugasRes.data || []);
    });
  }, []);

  const roleItems = [
    "admin",
    "marketing",
    "lapangan",
    "customer",
    "pimpinan",
  ].map((role) => ({
    label: role.charAt(0).toUpperCase() + role.slice(1),
    value: users.filter((user) => user.role === role).length,
  }));

  const trendItems = (stats?.pengaduan_per_bulan || [])
    .slice()
    .reverse()
    .map((item) => ({ label: formatMonth(item.bulan), value: item.total }));

  return (
    <Layout>
      <div className="mb-6 grid gap-5 xl:grid-cols-[1.6fr_1fr]">
        <section className="rounded-3xl bg-gradient-to-br from-indigo-900 via-blue-900 to-slate-900 p-6 text-white shadow-lg">
          <p className="text-sm font-medium text-indigo-100">
            Dashboard Pimpinan
          </p>
          <h1 className="mt-2 text-3xl font-bold">
            Snapshot eksekutif untuk penjualan, pengaduan, dan tim.
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-indigo-100">
            Lihat indikator utama bisnis perumahan, performa tim lapangan, serta
            tren keluhan pelanggan dalam tampilan yang lebih ringkas.
          </p>
        </section>

        <Panel title="Akses Eksekutif" subtitle="Masuk cepat ke modul penting.">
          <div className="grid gap-3">
            <Link
              to="/pimpinan/laporan"
              className="rounded-2xl border border-gray-100 bg-gray-50 px-4 py-3 text-sm font-medium text-gray-700 hover:border-indigo-200 hover:bg-indigo-50"
            >
              Lihat Laporan PDF
            </Link>
            <Link
              to="/pimpinan/user"
              className="rounded-2xl border border-gray-100 bg-gray-50 px-4 py-3 text-sm font-medium text-gray-700 hover:border-indigo-200 hover:bg-indigo-50"
            >
              Manajemen User
            </Link>
          </div>
        </Panel>
      </div>

      <div className="mb-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          icon={Building2}
          label="Total Unit"
          value={stats?.total_unit}
          hint={`${stats?.unit_terjual || 0} unit terjual`}
        />
        <MetricCard
          icon={BarChart3}
          label="Total Pemesanan"
          value={stats?.total_pemesanan}
          tone="emerald"
          hint={`${stats?.unit_dipesan || 0} unit sedang diproses`}
        />
        <MetricCard
          icon={ShieldCheck}
          label="Total Pengaduan"
          value={stats?.total_pengaduan}
          tone="amber"
          hint={`${stats?.pengaduan_selesai || 0} selesai`}
        />
        <MetricCard
          icon={Users}
          label="Total User"
          value={users.length}
          tone="violet"
          hint="Semua role aktif"
        />
      </div>

      <div className="grid gap-5 xl:grid-cols-2">
        <Panel
          title="Tren Pengaduan"
          subtitle="Pengaduan per bulan sebagai indikator layanan."
        >
          <MiniBarChart
            items={trendItems}
            color="bg-indigo-600"
            emptyText="Belum ada tren pengaduan."
          />
        </Panel>

        <Panel
          title="Komposisi Role User"
          subtitle="Distribusi akun aktif per role."
        >
          <MiniBarChart
            items={roleItems}
            color="bg-slate-700"
            emptyText="Belum ada user."
          />
        </Panel>

        <Panel
          title="Tugas Perbaikan Terbaru"
          subtitle="Overview tugas yang sedang berjalan di lapangan."
          className="xl:col-span-2"
          action={
            <Link
              to="/pimpinan/laporan"
              className="text-sm font-medium text-blue-700 hover:underline"
            >
              Buka laporan
            </Link>
          }
        >
          <QuickTable
            rows={tugas.slice(0, 5)}
            emptyText="Belum ada tugas perbaikan."
            columns={[
              { label: "Konsumen", key: "nama_customer" },
              { label: "Unit", key: "blok_rumah" },
              { label: "Petugas", key: "nama_lapangan" },
              {
                label: "Status",
                render: (row) => <Badge status={row.status} />,
              },
              {
                label: "Tanggal Assign",
                render: (row) =>
                  new Date(row.tanggal_assign).toLocaleDateString("id-ID"),
              },
            ]}
          />
        </Panel>
      </div>
    </Layout>
  );
}
