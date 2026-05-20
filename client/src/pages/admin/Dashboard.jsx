import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  AlertCircle,
  FileText,
  Home,
  KeyRound,
  ShieldAlert,
  TrendingUp,
  Wrench,
} from "lucide-react";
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

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [pengaduan, setPengaduan] = useState([]);
  const [tugas, setTugas] = useState([]);
  const [serahTerima, setSerahTerima] = useState([]);

  useEffect(() => {
    Promise.all([
      api.get("/statistik").catch(() => ({ data: null })),
      api.get("/pengaduan").catch(() => ({ data: [] })),
      api.get("/tugas-perbaikan").catch(() => ({ data: [] })),
      api.get("/serah-terima").catch(() => ({ data: [] })),
    ]).then(([statsRes, pengaduanRes, tugasRes, serahRes]) => {
      setStats(statsRes.data);
      setPengaduan(pengaduanRes.data || []);
      setTugas(tugasRes.data || []);
      setSerahTerima(serahRes.data || []);
    });
  }, []);

  const complaintTrend = (stats?.pengaduan_per_bulan || [])
    .slice()
    .reverse()
    .map((item) => ({ label: formatMonth(item.bulan), value: item.total }));

  const pendingPengaduan = pengaduan
    .filter((item) => item.status === "pending")
    .slice(0, 4);
  const recentHandovers = serahTerima.slice(0, 4);

  return (
    <Layout>
      <div className="mb-6 grid gap-5 xl:grid-cols-[1.6fr_1fr]">
        <section className="rounded-3xl bg-gradient-to-br from-slate-900 via-slate-800 to-blue-800 p-6 text-white shadow-lg">
          <p className="text-sm font-medium text-blue-100">Dashboard Admin</p>
          <h1 className="mt-2 text-3xl font-bold">
            Pusat kendali operasional Kedaton Grande.
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-200">
            Pantau stok unit, pengaduan pelanggan, disposisi lapangan, dan
            jadwal serah terima dari satu dashboard yang lebih ringkas.
          </p>
        </section>

        <Panel title="Quick Actions" subtitle="Akses modul operasional utama.">
          <div className="grid grid-cols-1 gap-3">
            <Link
              to="/admin/serah-terima"
              className="flex items-center justify-between rounded-2xl border border-gray-100 bg-gray-50 px-4 py-3 hover:border-blue-200 hover:bg-blue-50"
            >
              <span className="flex items-center gap-3 text-sm font-medium text-gray-700">
                <KeyRound size={16} className="text-blue-600" /> Kelola Serah
                Terima
              </span>
              <span className="text-xs text-blue-700">Buka</span>
            </Link>
            <Link
              to="/admin/pengaduan"
              className="flex items-center justify-between rounded-2xl border border-gray-100 bg-gray-50 px-4 py-3 hover:border-blue-200 hover:bg-blue-50"
            >
              <span className="flex items-center gap-3 text-sm font-medium text-gray-700">
                <ShieldAlert size={16} className="text-orange-500" /> Tindak
                Lanjut Pengaduan
              </span>
              <span className="text-xs text-blue-700">Buka</span>
            </Link>
            <Link
              to="/admin/laporan"
              className="flex items-center justify-between rounded-2xl border border-gray-100 bg-gray-50 px-4 py-3 hover:border-blue-200 hover:bg-blue-50"
            >
              <span className="flex items-center gap-3 text-sm font-medium text-gray-700">
                <FileText size={16} className="text-emerald-600" /> Cetak
                Laporan
              </span>
              <span className="text-xs text-blue-700">Buka</span>
            </Link>
          </div>
        </Panel>
      </div>

      <div className="mb-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          icon={Home}
          label="Total Unit"
          value={stats?.total_unit}
          hint={`Tersedia ${stats?.unit_tersedia || 0} unit`}
        />
        <MetricCard
          icon={TrendingUp}
          label="Unit Terjual"
          value={stats?.unit_terjual}
          tone="emerald"
          hint={`Dipesan ${stats?.unit_dipesan || 0} unit`}
        />
        <MetricCard
          icon={AlertCircle}
          label="Total Pengaduan"
          value={stats?.total_pengaduan}
          tone="amber"
          hint={`Pending ${stats?.pengaduan_pending || 0}`}
        />
        <MetricCard
          icon={Wrench}
          label="Tugas Lapangan"
          value={tugas.length}
          tone="violet"
          hint={`${tugas.filter((item) => item.status === "selesai").length} selesai`}
        />
      </div>

      <div className="grid gap-5 xl:grid-cols-2">
        <Panel title="Tren Pengaduan Bulanan" subtitle="12 bulan terakhir.">
          <MiniBarChart
            items={complaintTrend}
            color="bg-blue-700"
            emptyText="Belum ada tren pengaduan."
          />
        </Panel>

        <Panel
          title="Komposisi Pengaduan"
          subtitle="Snapshot status pengaduan saat ini."
        >
          <MiniBarChart
            items={[
              { label: "Pending", value: stats?.pengaduan_pending || 0 },
              { label: "Dikerjakan", value: stats?.pengaduan_dikerjakan || 0 },
              { label: "Selesai", value: stats?.pengaduan_selesai || 0 },
            ]}
            color="bg-orange-500"
          />
        </Panel>

        <Panel
          title="Pengaduan Perlu Tindakan"
          subtitle="Daftar pengaduan pending terbaru."
          action={
            <Link
              to="/admin/pengaduan"
              className="text-sm font-medium text-blue-700 hover:underline"
            >
              Kelola
            </Link>
          }
        >
          <QuickTable
            rows={pendingPengaduan}
            emptyText="Tidak ada pengaduan yang menunggu tindakan."
            columns={[
              { label: "Konsumen", key: "nama_customer" },
              { label: "Unit", key: "blok_rumah" },
              {
                label: "Keluhan",
                render: (row) => (
                  <span className="line-clamp-2">{row.keluhan}</span>
                ),
              },
              {
                label: "Status",
                render: (row) => <Badge status={row.status} />,
              },
            ]}
          />
        </Panel>

        <Panel
          title="Serah Terima Terbaru"
          subtitle="Pantau jadwal dan realisasi kunci."
          action={
            <Link
              to="/admin/serah-terima"
              className="text-sm font-medium text-blue-700 hover:underline"
            >
              Lihat semua
            </Link>
          }
        >
          <QuickTable
            rows={recentHandovers}
            emptyText="Belum ada jadwal serah terima."
            columns={[
              { label: "Konsumen", key: "nama_customer" },
              {
                label: "Unit",
                render: (row) => `${row.blok_rumah} - ${row.tipe}`,
              },
              {
                label: "Rencana",
                render: (row) =>
                  new Date(row.tanggal_rencana).toLocaleDateString("id-ID"),
              },
              {
                label: "Status",
                render: (row) => <Badge status={row.status} />,
              },
            ]}
          />
        </Panel>
      </div>
    </Layout>
  );
}
