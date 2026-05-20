import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const HOME_BY_ROLE = {
  customer: "/customer",
  admin: "/admin",
  marketing: "/marketing",
  lapangan: "/lapangan",
  pimpinan: "/pimpinan",
};

const FEATURES = [
  {
    icon: "🏠",
    title: "Katalog Unit Lengkap",
    desc: "Telusuri semua unit rumah yang tersedia lengkap dengan foto, tipe, luas, dan harga secara transparan.",
  },
  {
    icon: "📋",
    title: "Pemesanan Online",
    desc: "Ajukan pemesanan unit langsung dari platform tanpa perlu datang ke kantor. Proses cepat dan mudah.",
  },
  {
    icon: "💳",
    title: "Rekam Pembayaran",
    desc: "DP dan pelunasan tercatat rapi. Upload bukti transfer dan pantau status pembayaran kapan saja.",
  },
  {
    icon: "🔑",
    title: "Serah Terima Digital",
    desc: "Jadwal serah terima kunci terkelola dengan baik, lengkap dengan dokumentasi foto dan catatan resmi.",
  },
  {
    icon: "📢",
    title: "Pengaduan Konsumen",
    desc: "Laporkan keluhan pasca serah terima dengan foto bukti. Tim lapangan segera ditugaskan untuk penanganan.",
  },
  {
    icon: "📊",
    title: "Laporan & Statistik",
    desc: "Pimpinan dapat memantau seluruh aktivitas penjualan, pengaduan, dan progres perbaikan secara real-time.",
  },
];

const STEPS = [
  {
    num: "01",
    title: "Daftar Akun",
    desc: "Buat akun konsumen gratis dalam hitungan menit.",
  },
  {
    num: "02",
    title: "Pilih Unit",
    desc: "Jelajahi katalog dan tentukan unit yang sesuai keinginan Anda.",
  },
  {
    num: "03",
    title: "Ajukan Pesanan",
    desc: "Isi data diri dan konfirmasi pesanan secara online.",
  },
  {
    num: "04",
    title: "Bayar & Terima Kunci",
    desc: "Proses pembayaran dan serah terima kunci tercatat otomatis.",
  },
];

const STATS = [
  { val: "50+", label: "Unit Tersedia" },
  { val: "3", label: "Tipe Hunian" },
  { val: "100%", label: "Proses Digital" },
  { val: "24/7", label: "Pantau Status" },
];

export default function LandingPage() {
  const { user } = useAuth();
  const dashboardLink = user ? HOME_BY_ROLE[user.role] || "/" : null;

  return (
    <div className="min-h-screen font-sans text-gray-800">
      {/* ── Navbar ── */}
      <header className="sticky top-0 z-50 bg-white border-b border-gray-100 shadow-sm">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-blue-700 flex items-center justify-center">
              <span className="text-white font-bold text-sm">A</span>
            </div>
            <div>
              <p className="font-bold text-blue-900 leading-none text-sm">
                AIDA
              </p>
              <p className="text-xs text-gray-400 leading-none">
                Kedaton Grande
              </p>
            </div>
          </div>

          <nav className="hidden md:flex items-center gap-7 text-sm text-gray-600">
            <a href="#fitur" className="hover:text-blue-700 transition-colors">
              Fitur
            </a>
            <a
              href="#cara-kerja"
              className="hover:text-blue-700 transition-colors"
            >
              Cara Kerja
            </a>
            <a
              href="#tentang"
              className="hover:text-blue-700 transition-colors"
            >
              Tentang
            </a>
          </nav>

          <div className="flex items-center gap-3">
            {user ? (
              <Link
                to={dashboardLink}
                className="bg-blue-700 text-white text-sm px-4 py-2 rounded-lg hover:bg-blue-800 transition-colors"
              >
                Masuk ke Dashboard
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="text-sm text-gray-600 hover:text-blue-700 transition-colors"
                >
                  Masuk
                </Link>
                <Link
                  to="/register"
                  className="bg-blue-700 text-white text-sm px-4 py-2 rounded-lg hover:bg-blue-800 transition-colors"
                >
                  Daftar Gratis
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* ── Hero ── */}
      <section className="bg-gradient-to-br from-blue-900 via-blue-800 to-blue-700 text-white py-24 px-6 relative overflow-hidden">
        {/* dekoratif lingkaran */}
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-blue-600 opacity-30 rounded-full" />
        <div className="absolute bottom-0 -left-16 w-72 h-72 bg-blue-500 opacity-20 rounded-full" />

        <div className="max-w-6xl mx-auto relative">
          <div className="max-w-2xl">
            <span className="inline-block bg-blue-600 text-blue-100 text-xs font-medium px-3 py-1 rounded-full mb-4">
              Perumahan Kedaton Grande
            </span>
            <h1 className="text-4xl md:text-5xl font-bold leading-tight mb-5">
              Kelola Properti Impian Anda
              <br />
              <span className="text-yellow-300">Lebih Mudah & Transparan</span>
            </h1>
            <p className="text-blue-100 text-lg leading-relaxed mb-8">
              AIDA adalah platform digital untuk pemesanan unit, pembayaran,
              serah terima kunci, hingga penanganan pengaduan — semua dalam satu
              sistem yang terintegrasi.
            </p>
            <div className="flex flex-wrap gap-4">
              {user ? (
                <Link
                  to={dashboardLink}
                  className="bg-yellow-400 text-gray-900 font-semibold px-6 py-3 rounded-lg hover:bg-yellow-300 transition-colors shadow-md"
                >
                  Buka Dashboard →
                </Link>
              ) : (
                <>
                  <Link
                    to="/register"
                    className="bg-yellow-400 text-gray-900 font-semibold px-6 py-3 rounded-lg hover:bg-yellow-300 transition-colors shadow-md"
                  >
                    Mulai Sekarang →
                  </Link>
                  <Link
                    to="/login"
                    className="border border-white/40 text-white px-6 py-3 rounded-lg hover:bg-white/10 transition-colors"
                  >
                    Sudah punya akun
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ── Stats ── */}
      <section className="bg-white border-b border-gray-100">
        <div className="max-w-6xl mx-auto px-6 py-10 grid grid-cols-2 md:grid-cols-4 gap-6">
          {STATS.map((s) => (
            <div key={s.label} className="text-center">
              <p className="text-3xl font-bold text-blue-700">{s.val}</p>
              <p className="text-sm text-gray-500 mt-1">{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── Fitur ── */}
      <section id="fitur" className="py-20 px-6 bg-gray-50">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <span className="text-blue-700 text-sm font-semibold uppercase tracking-wide">
              Fitur Platform
            </span>
            <h2 className="text-3xl font-bold text-gray-900 mt-2">
              Semua Yang Anda Butuhkan
            </h2>
            <p className="text-gray-500 mt-3 max-w-xl mx-auto">
              Dari pencarian unit hingga penanganan pengaduan, semuanya tersedia
              dalam satu platform yang mudah digunakan.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {FEATURES.map((f) => (
              <div
                key={f.title}
                className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 hover:shadow-md hover:-translate-y-0.5 transition-all"
              >
                <div className="text-3xl mb-4">{f.icon}</div>
                <h3 className="font-semibold text-gray-900 mb-2">{f.title}</h3>
                <p className="text-sm text-gray-500 leading-relaxed">
                  {f.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Cara Kerja ── */}
      <section id="cara-kerja" className="py-20 px-6 bg-white">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <span className="text-blue-700 text-sm font-semibold uppercase tracking-wide">
              Proses Mudah
            </span>
            <h2 className="text-3xl font-bold text-gray-900 mt-2">
              Cara Kerjanya
            </h2>
            <p className="text-gray-500 mt-3">
              Hanya 4 langkah untuk mendapatkan hunian impian Anda.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            {STEPS.map((s, i) => (
              <div key={s.num} className="text-center relative">
                {i < STEPS.length - 1 && (
                  <div className="hidden md:block absolute top-7 left-1/2 w-full h-0.5 bg-blue-100" />
                )}
                <div className="relative inline-flex items-center justify-center w-14 h-14 rounded-full bg-blue-700 text-white font-bold text-lg mb-4 shadow-md">
                  {s.num}
                </div>
                <h3 className="font-semibold text-gray-900 mb-2">{s.title}</h3>
                <p className="text-sm text-gray-500">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Tentang ── */}
      <section id="tentang" className="py-20 px-6 bg-blue-50">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row gap-12 items-center">
          <div className="flex-1">
            <span className="text-blue-700 text-sm font-semibold uppercase tracking-wide">
              Tentang Kami
            </span>
            <h2 className="text-3xl font-bold text-gray-900 mt-2 mb-4">
              PT. Inti Sarana Putra Perkasa
            </h2>
            <p className="text-gray-600 leading-relaxed mb-4">
              Kami adalah pengembang perumahan Kedaton Grande yang berkomitmen
              menghadirkan hunian berkualitas dengan layanan purna jual terbaik.
              Platform AIDA hadir untuk memastikan setiap proses — dari
              pemesanan hingga serah terima kunci — berjalan transparan dan
              efisien.
            </p>
            <p className="text-gray-600 leading-relaxed">
              Dengan sistem digital ini, konsumen dapat memantau status properti
              mereka kapan saja dan di mana saja, sementara tim internal dapat
              mengelola seluruh operasional perumahan dengan lebih terstruktur.
            </p>
          </div>
          <div className="flex-1 grid grid-cols-2 gap-4">
            {[
              { icon: "✅", text: "Proses pemesanan transparan" },
              { icon: "🏗️", text: "Pengembang terpercaya" },
              { icon: "🛡️", text: "Data konsumen aman" },
              { icon: "📱", text: "Akses dari mana saja" },
              { icon: "🎯", text: "Tim profesional" },
              { icon: "⚡", text: "Respons cepat" },
            ].map((item) => (
              <div
                key={item.text}
                className="flex items-center gap-3 bg-white rounded-lg p-4 shadow-sm"
              >
                <span className="text-xl">{item.icon}</span>
                <span className="text-sm text-gray-700 font-medium">
                  {item.text}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA Banner ── */}
      {!user && (
        <section className="bg-gradient-to-r from-blue-800 to-blue-700 py-16 px-6 text-center text-white">
          <h2 className="text-3xl font-bold mb-3">
            Siap Memiliki Hunian Impian?
          </h2>
          <p className="text-blue-100 mb-8 max-w-lg mx-auto">
            Daftar sekarang dan mulai perjalanan Anda bersama Perumahan Kedaton
            Grande.
          </p>
          <div className="flex justify-center gap-4 flex-wrap">
            <Link
              to="/register"
              className="bg-yellow-400 text-gray-900 font-semibold px-8 py-3 rounded-lg hover:bg-yellow-300 transition-colors shadow-md"
            >
              Daftar Sebagai Konsumen
            </Link>
            <Link
              to="/login"
              className="border border-white/50 text-white px-8 py-3 rounded-lg hover:bg-white/10 transition-colors"
            >
              Login
            </Link>
          </div>
        </section>
      )}

      {/* ── Footer ── */}
      <footer className="bg-blue-900 text-blue-100 py-10 px-6">
        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center">
                <span className="text-white font-bold text-sm">A</span>
              </div>
              <span className="font-bold text-white">AIDA System</span>
            </div>
            <p className="text-sm text-blue-300 leading-relaxed">
              Platform layanan properti digital untuk Perumahan Kedaton Grande.
            </p>
          </div>
          <div>
            <h4 className="font-semibold text-white mb-3">Navigasi</h4>
            <ul className="space-y-2 text-sm text-blue-300">
              <li>
                <a href="#fitur" className="hover:text-white transition-colors">
                  Fitur
                </a>
              </li>
              <li>
                <a
                  href="#cara-kerja"
                  className="hover:text-white transition-colors"
                >
                  Cara Kerja
                </a>
              </li>
              <li>
                <a
                  href="#tentang"
                  className="hover:text-white transition-colors"
                >
                  Tentang Kami
                </a>
              </li>
              <li>
                <Link
                  to="/login"
                  className="hover:text-white transition-colors"
                >
                  Login
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold text-white mb-3">Perusahaan</h4>
            <p className="text-sm text-blue-300">
              PT. Inti Sarana Putra Perkasa
            </p>
            <p className="text-sm text-blue-300 mt-1">
              Perumahan Kedaton Grande
            </p>
          </div>
        </div>
        <div className="max-w-6xl mx-auto mt-8 pt-6 border-t border-blue-800 text-center text-xs text-blue-400">
          © {new Date().getFullYear()} AIDA — PT. Inti Sarana Putra Perkasa. All
          rights reserved.
        </div>
      </footer>
    </div>
  );
}
