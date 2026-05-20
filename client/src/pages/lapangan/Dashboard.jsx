import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  CalendarDays,
  Camera,
  CheckCircle2,
  ClipboardCheck,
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

export default function LapanganDashboard() {
  const [tugas, setTugas] = useState([]);
  const [survei, setSurvei] = useState([]);

  useEffect(() => {
    Promise.all([
      api.get("/tugas-perbaikan/milik-saya").catch(() => ({ data: [] })),
      api.get("/survei").catch(() => ({ data: [] })),
    ]).then(([tugasRes, surveiRes]) => {
      setTugas(tugasRes.data || []);
      setSurvei(surveiRes.data || []);
    });
  }, []);

  const tugasAktif = tugas.filter(
    (item) => item.status === "sedang_dikerjakan",
  ).length;
  const tugasSelesai = tugas.filter((item) => item.status === "selesai").length;

  return (
    <Layout>
      <div className="mb-6 grid gap-5 xl:grid-cols-[1.5fr_1fr]">
        <section className="rounded-3xl bg-gradient-to-br from-amber-600 via-orange-600 to-red-600 p-6 text-white shadow-lg">
          <p className="text-sm font-medium text-orange-100">
            Dashboard Lapangan
          </p>
          <h1 className="mt-2 text-3xl font-bold">
            Fokus pada tugas aktif dan bukti penyelesaian.
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-orange-50">
            Lihat daftar tugas perbaikan yang ditugaskan, pantau status progres,
            dan pastikan setiap penyelesaian dilengkapi dokumentasi foto.
          </p>
        </section>

        <Panel
          title="Catatan Operasional"
          subtitle="Hal yang perlu diperhatikan di lapangan."
        >
          <div className="space-y-3 text-sm text-gray-600">
            <div className="rounded-2xl bg-orange-50 px-4 py-3">
              Upload bukti foto wajib saat tugas ditandai selesai.
            </div>
            <div className="rounded-2xl bg-blue-50 px-4 py-3">
              Pantau juga jadwal survei terbaru dari tim marketing.
            </div>
          </div>
        </Panel>
      </div>

      <div className="mb-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          icon={Wrench}
          label="Total Tugas"
          value={tugas.length}
          hint="Semua penugasan Anda"
        />
        <MetricCard
          icon={ClipboardCheck}
          label="Sedang Dikerjakan"
          value={tugasAktif}
          tone="amber"
          hint="Prioritas hari ini"
        />
        <MetricCard
          icon={CheckCircle2}
          label="Tugas Selesai"
          value={tugasSelesai}
          tone="emerald"
          hint="Selesai dengan bukti"
        />
        <MetricCard
          icon={CalendarDays}
          label="Survei Terjadwal"
          value={survei.filter((item) => item.status === "dijadwalkan").length}
          tone="violet"
          hint="Informasi jadwal tim"
        />
      </div>

      <div className="grid gap-5 xl:grid-cols-2">
        <Panel
          title="Distribusi Status Tugas"
          subtitle="Komposisi pekerjaan yang ditugaskan ke Anda."
        >
          <MiniBarChart
            items={[
              { label: "Dikerjakan", value: tugasAktif },
              { label: "Selesai", value: tugasSelesai },
            ]}
            color="bg-orange-500"
          />
        </Panel>

        <Panel
          title="Checklist Cepat"
          subtitle="Ringkasan kerja lapangan harian."
        >
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-2xl border border-gray-100 bg-gray-50 p-4">
              <Camera size={18} className="text-orange-500" />
              <p className="mt-3 text-sm font-semibold text-gray-800">
                Dokumentasi
              </p>
              <p className="mt-1 text-xs text-gray-500">
                Pastikan foto before/after tersimpan jelas.
              </p>
            </div>
            <Link
              to="/lapangan/tugas"
              className="rounded-2xl border border-gray-100 bg-gray-50 p-4 hover:border-orange-200 hover:bg-orange-50"
            >
              <Wrench size={18} className="text-orange-500" />
              <p className="mt-3 text-sm font-semibold text-gray-800">
                Buka Tugas
              </p>
              <p className="mt-1 text-xs text-gray-500">
                Masuk ke daftar tugas lapangan.
              </p>
            </Link>
          </div>
        </Panel>

        <Panel
          title="Tugas Terbaru"
          subtitle="Empat tugas terakhir yang masuk."
          className="xl:col-span-2"
        >
          <QuickTable
            rows={tugas.slice(0, 4)}
            emptyText="Belum ada tugas perbaikan."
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
      </div>
    </Layout>
  );
}
