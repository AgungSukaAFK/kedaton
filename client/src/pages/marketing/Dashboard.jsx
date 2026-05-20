import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { CalendarDays, Home, PackageCheck, ReceiptText } from "lucide-react";
import Layout from "../../components/Layout";
import Badge from "../../components/Badge";
import api from "../../utils/axios";
import {
  MetricCard,
  MiniBarChart,
  Panel,
  QuickTable,
} from "../../components/DashboardWidgets";

export default function MarketingDashboard() {
  const [pemesanan, setPemesanan] = useState([]);
  const [survei, setSurvei] = useState([]);
  const [unit, setUnit] = useState([]);

  useEffect(() => {
    Promise.all([
      api.get("/pemesanan").catch(() => ({ data: [] })),
      api.get("/survei").catch(() => ({ data: [] })),
      api.get("/unit").catch(() => ({ data: [] })),
    ]).then(([pem, surv, unitRes]) => {
      setPemesanan(pem.data || []);
      setSurvei(surv.data || []);
      setUnit(unitRes.data || []);
    });
  }, []);

  const pemesananMenunggu = pemesanan.filter(
    (item) => item.status === "menunggu",
  ).length;
  const pemesananKonfirmasi = pemesanan.filter(
    (item) => item.status === "dikonfirmasi",
  ).length;
  const unitTerjual = unit.filter((item) => item.status === "terjual").length;
  const unitTersedia = unit.filter((item) => item.status === "tersedia").length;

  return (
    <Layout>
      <div className="mb-6 grid gap-5 xl:grid-cols-[1.6fr_1fr]">
        <section className="rounded-3xl bg-gradient-to-br from-emerald-700 via-teal-700 to-blue-700 p-6 text-white shadow-lg">
          <p className="text-sm font-medium text-emerald-100">
            Dashboard Marketing
          </p>
          <h1 className="mt-2 text-3xl font-bold">
            Monitor pipeline penjualan dan unit aktif.
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-emerald-50">
            Dari prospek masuk sampai pembayaran dan survei, seluruh aktivitas
            marketing bisa dipantau lebih cepat dari dashboard ini.
          </p>
        </section>

        <Panel
          title="Quick Actions"
          subtitle="Akses cepat ke workflow marketing."
        >
          <div className="grid gap-3">
            <Link
              to="/marketing/unit"
              className="rounded-2xl border border-gray-100 bg-gray-50 px-4 py-3 text-sm font-medium text-gray-700 hover:border-emerald-200 hover:bg-emerald-50"
            >
              Kelola Listing Unit
            </Link>
            <Link
              to="/marketing/pemesanan"
              className="rounded-2xl border border-gray-100 bg-gray-50 px-4 py-3 text-sm font-medium text-gray-700 hover:border-emerald-200 hover:bg-emerald-50"
            >
              Tinjau Pemesanan
            </Link>
            <Link
              to="/marketing/pembayaran"
              className="rounded-2xl border border-gray-100 bg-gray-50 px-4 py-3 text-sm font-medium text-gray-700 hover:border-emerald-200 hover:bg-emerald-50"
            >
              Catat Pembayaran
            </Link>
          </div>
        </Panel>
      </div>

      <div className="mb-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          icon={ReceiptText}
          label="Pemesanan Menunggu"
          value={pemesananMenunggu}
          tone="amber"
          hint="Butuh follow up"
        />
        <MetricCard
          icon={PackageCheck}
          label="Sudah Dikonfirmasi"
          value={pemesananKonfirmasi}
          tone="emerald"
          hint="Siap ke proses berikutnya"
        />
        <MetricCard
          icon={CalendarDays}
          label="Survei Aktif"
          value={survei.filter((item) => item.status === "dijadwalkan").length}
          hint="Jadwal survei berjalan"
        />
        <MetricCard
          icon={Home}
          label="Unit Tersedia"
          value={unitTersedia}
          tone="violet"
          hint={`${unitTerjual} unit sudah terjual`}
        />
      </div>

      <div className="grid gap-5 xl:grid-cols-2">
        <Panel
          title="Pipeline Pemesanan"
          subtitle="Distribusi status pemesanan saat ini."
        >
          <MiniBarChart
            items={[
              { label: "Menunggu", value: pemesananMenunggu },
              { label: "Dikonfirmasi", value: pemesananKonfirmasi },
              {
                label: "Ditolak",
                value: pemesanan.filter((item) => item.status === "ditolak")
                  .length,
              },
            ]}
            color="bg-emerald-600"
          />
        </Panel>

        <Panel
          title="Status Listing Unit"
          subtitle="Snapshot ketersediaan unit di katalog."
        >
          <MiniBarChart
            items={[
              { label: "Tersedia", value: unitTersedia },
              {
                label: "Dipesan",
                value: unit.filter((item) => item.status === "dipesan").length,
              },
              { label: "Terjual", value: unitTerjual },
            ]}
            color="bg-blue-600"
          />
        </Panel>

        <Panel
          title="Pemesanan Terbaru"
          subtitle="Empat pemesanan terbaru dari calon konsumen."
          action={
            <Link
              to="/marketing/pemesanan"
              className="text-sm font-medium text-blue-700 hover:underline"
            >
              Lihat semua
            </Link>
          }
        >
          <QuickTable
            rows={pemesanan.slice(0, 4)}
            emptyText="Belum ada pemesanan."
            columns={[
              { label: "Konsumen", key: "nama_customer" },
              {
                label: "Unit",
                render: (row) => `${row.blok_rumah} - ${row.tipe}`,
              },
              {
                label: "Tanggal",
                render: (row) =>
                  new Date(row.tanggal_pesan).toLocaleDateString("id-ID"),
              },
              {
                label: "Status",
                render: (row) => <Badge status={row.status} />,
              },
            ]}
          />
        </Panel>

        <Panel
          title="Jadwal Survei"
          subtitle="Survei terbaru untuk dipantau tim marketing."
          action={
            <Link
              to="/marketing/survei"
              className="text-sm font-medium text-blue-700 hover:underline"
            >
              Kelola
            </Link>
          }
        >
          <QuickTable
            rows={survei.slice(0, 4)}
            emptyText="Belum ada jadwal survei."
            columns={[
              { label: "Konsumen", key: "nama_customer" },
              { label: "Unit", key: "blok_rumah" },
              {
                label: "Tanggal",
                render: (row) =>
                  new Date(row.tanggal).toLocaleDateString("id-ID"),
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
