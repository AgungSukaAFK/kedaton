import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ClipboardList,
  FolderClock,
  Home,
  MessageSquareWarning,
  PackageCheck,
  Search,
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

export default function CustomerDashboard() {
  const [pemesanan, setPemesanan] = useState([]);
  const [pengaduan, setPengaduan] = useState([]);

  useEffect(() => {
    api
      .get("/pemesanan/milik-saya")
      .then((r) => setPemesanan(r.data))
      .catch(() => {});
    api
      .get("/pengaduan/milik-saya")
      .then((r) => setPengaduan(r.data))
      .catch(() => {});
  }, []);

  const pesananAktif = pemesanan.filter(
    (item) => item.status === "dikonfirmasi",
  ).length;
  const keluhanSelesai = pengaduan.filter(
    (item) => item.status === "selesai",
  ).length;
  const pemesananChart = [
    {
      label: "Menunggu",
      value: pemesanan.filter((item) => item.status === "menunggu").length,
    },
    {
      label: "Dikonfirmasi",
      value: pemesanan.filter((item) => item.status === "dikonfirmasi").length,
    },
    {
      label: "Ditolak",
      value: pemesanan.filter((item) => item.status === "ditolak").length,
    },
  ];
  const pengaduanChart = [
    {
      label: "Pending",
      value: pengaduan.filter((item) => item.status === "pending").length,
    },
    {
      label: "Dikerjakan",
      value: pengaduan.filter((item) => item.status === "sedang_dikerjakan")
        .length,
    },
    {
      label: "Selesai",
      value: pengaduan.filter((item) => item.status === "selesai").length,
    },
  ];

  return (
    <Layout>
      <div className="mb-6 grid gap-5 xl:grid-cols-[1.8fr_1fr]">
        <section className="rounded-3xl bg-gradient-to-br from-blue-800 via-blue-700 to-blue-600 p-6 text-white shadow-lg">
          <p className="text-sm font-medium text-blue-100">
            Dashboard Konsumen
          </p>
          <h1 className="mt-2 text-3xl font-bold">
            Pantau proses pemesanan rumah Anda dalam satu layar.
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-blue-100">
            Lihat status pesanan, progres pengaduan, dan akses cepat ke katalog
            unit tanpa perlu berpindah-pindah halaman.
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <Link
              to="/customer/katalog"
              className="rounded-xl bg-white px-4 py-2 text-sm font-medium text-blue-700 hover:bg-blue-50"
            >
              Jelajahi Katalog
            </Link>
            <Link
              to="/customer/pemesanan"
              className="rounded-xl border border-white/30 px-4 py-2 text-sm font-medium text-white hover:bg-white/10"
            >
              Lihat Semua Pesanan
            </Link>
          </div>
        </section>

        <Panel
          title="Aksi Cepat"
          subtitle="Akses menu yang paling sering digunakan."
        >
          <div className="grid grid-cols-2 gap-3">
            <Link
              to="/customer/katalog"
              className="rounded-2xl border border-gray-100 bg-gray-50 p-4 hover:border-blue-200 hover:bg-blue-50"
            >
              <Search size={18} className="text-blue-600" />
              <p className="mt-3 text-sm font-semibold text-gray-800">
                Cari Unit
              </p>
            </Link>
            <Link
              to="/customer/pemesanan"
              className="rounded-2xl border border-gray-100 bg-gray-50 p-4 hover:border-blue-200 hover:bg-blue-50"
            >
              <ClipboardList size={18} className="text-blue-600" />
              <p className="mt-3 text-sm font-semibold text-gray-800">
                Riwayat Pesanan
              </p>
            </Link>
            <Link
              to="/customer/pengaduan/buat"
              className="rounded-2xl border border-gray-100 bg-gray-50 p-4 hover:border-blue-200 hover:bg-blue-50"
            >
              <MessageSquareWarning size={18} className="text-blue-600" />
              <p className="mt-3 text-sm font-semibold text-gray-800">
                Ajukan Pengaduan
              </p>
            </Link>
            <Link
              to="/customer/pengaduan"
              className="rounded-2xl border border-gray-100 bg-gray-50 p-4 hover:border-blue-200 hover:bg-blue-50"
            >
              <FolderClock size={18} className="text-blue-600" />
              <p className="mt-3 text-sm font-semibold text-gray-800">
                Status Keluhan
              </p>
            </Link>
          </div>
        </Panel>
      </div>

      <div className="mb-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          icon={ClipboardList}
          label="Total Pesanan"
          value={pemesanan.length}
          hint="Seluruh pengajuan unit Anda"
        />
        <MetricCard
          icon={PackageCheck}
          label="Pesanan Aktif"
          value={pesananAktif}
          tone="emerald"
          hint="Sudah dikonfirmasi marketing"
        />
        <MetricCard
          icon={MessageSquareWarning}
          label="Total Pengaduan"
          value={pengaduan.length}
          tone="amber"
          hint="Riwayat keluhan purna jual"
        />
        <MetricCard
          icon={Home}
          label="Pengaduan Selesai"
          value={keluhanSelesai}
          tone="violet"
          hint="Keluhan yang sudah ditangani"
        />
      </div>

      <div className="grid gap-5 xl:grid-cols-2">
        <Panel
          title="Ringkasan Status Pesanan"
          subtitle="Distribusi status pemesanan unit Anda."
        >
          <MiniBarChart
            items={pemesananChart}
            color="bg-blue-600"
            emptyText="Belum ada pesanan untuk ditampilkan."
          />
        </Panel>

        <Panel
          title="Ringkasan Pengaduan"
          subtitle="Status penanganan pengaduan terakhir."
        >
          <MiniBarChart
            items={pengaduanChart}
            color="bg-amber-500"
            emptyText="Belum ada pengaduan yang tercatat."
          />
        </Panel>

        <Panel
          title="Pesanan Terbaru"
          subtitle="Empat pesanan terbaru Anda."
          action={
            <Link
              to="/customer/pemesanan"
              className="text-sm font-medium text-blue-700 hover:underline"
            >
              Lihat semua
            </Link>
          }
          className="xl:col-span-2"
        >
          <QuickTable
            rows={pemesanan.slice(0, 4)}
            emptyText="Belum ada pesanan"
            columns={[
              {
                label: "Unit",
                render: (row) => `${row.blok_rumah} - ${row.tipe}`,
              },
              {
                label: "Tanggal",
                render: (row) =>
                  new Date(row.tanggal_pesan).toLocaleDateString("id-ID"),
              },
              { label: "Nama KTP", render: (row) => row.nama_ktp || "-" },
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
