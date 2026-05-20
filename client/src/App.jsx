import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import ProtectedRoute from "./components/ProtectedRoute";
import Layout from "./components/Layout";
import { AuthProvider, useAuth } from "./context/AuthContext";
import Login from "./pages/Login";
import Register from "./pages/Register";
import AdminDashboard from "./pages/admin/Dashboard";
import AdminLaporan from "./pages/admin/Laporan";
import AdminPengaduan from "./pages/admin/Pengaduan";
import AdminSerahTerima from "./pages/admin/SerahTerima";
import CustomerDashboard from "./pages/customer/Dashboard";
import KatalogUnit from "./pages/customer/KatalogUnit";
import PemesananForm from "./pages/customer/PemesananForm";
import PengaduanForm from "./pages/customer/PengaduanForm";
import RiwayatPemesanan from "./pages/customer/RiwayatPemesanan";
import RiwayatPengaduan from "./pages/customer/RiwayatPengaduan";
import MarketingDashboard from "./pages/marketing/Dashboard";
import MarketingPembayaran from "./pages/marketing/Pembayaran";
import MarketingPemesanan from "./pages/marketing/Pemesanan";
import MarketingUnit from "./pages/marketing/Unit";
import LapanganDashboard from "./pages/lapangan/Dashboard";
import PimpinanDashboard from "./pages/pimpinan/Dashboard";
import LandingPage from "./pages/LandingPage";

const HOME_BY_ROLE = {
  customer: "/customer",
  admin: "/admin",
  marketing: "/marketing",
  lapangan: "/lapangan",
  pimpinan: "/pimpinan",
};

function HomeRedirect() {
  const { user } = useAuth();
  if (!user) return <LandingPage />;
  return <Navigate to={HOME_BY_ROLE[user.role] || "/login"} replace />;
}

function PlaceholderPage({ title }) {
  return (
    <Layout>
      <h1 className="text-xl font-bold text-gray-800 mb-2">{title}</h1>
      <p className="text-sm text-gray-500">
        Halaman ini belum diimplementasikan pada tahap saat ini.
      </p>
    </Layout>
  );
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<HomeRedirect />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      <Route
        path="/customer"
        element={
          <ProtectedRoute allowedRoles={["customer"]}>
            <CustomerDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/customer/katalog"
        element={
          <ProtectedRoute allowedRoles={["customer"]}>
            <KatalogUnit />
          </ProtectedRoute>
        }
      />
      <Route
        path="/customer/pesan"
        element={
          <ProtectedRoute allowedRoles={["customer"]}>
            <PemesananForm />
          </ProtectedRoute>
        }
      />
      <Route
        path="/customer/pemesanan"
        element={
          <ProtectedRoute allowedRoles={["customer"]}>
            <RiwayatPemesanan />
          </ProtectedRoute>
        }
      />
      <Route
        path="/customer/pengaduan"
        element={
          <ProtectedRoute allowedRoles={["customer"]}>
            <RiwayatPengaduan />
          </ProtectedRoute>
        }
      />
      <Route
        path="/customer/pengaduan/buat"
        element={
          <ProtectedRoute allowedRoles={["customer"]}>
            <PengaduanForm />
          </ProtectedRoute>
        }
      />

      <Route
        path="/admin"
        element={
          <ProtectedRoute allowedRoles={["admin"]}>
            <AdminDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/serah-terima"
        element={
          <ProtectedRoute allowedRoles={["admin"]}>
            <AdminSerahTerima />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/pengaduan"
        element={
          <ProtectedRoute allowedRoles={["admin"]}>
            <AdminPengaduan />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/laporan"
        element={
          <ProtectedRoute allowedRoles={["admin"]}>
            <AdminLaporan />
          </ProtectedRoute>
        }
      />

      <Route
        path="/marketing"
        element={
          <ProtectedRoute allowedRoles={["marketing"]}>
            <MarketingDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/marketing/unit"
        element={
          <ProtectedRoute allowedRoles={["marketing"]}>
            <MarketingUnit />
          </ProtectedRoute>
        }
      />
      <Route
        path="/marketing/pemesanan"
        element={
          <ProtectedRoute allowedRoles={["marketing"]}>
            <MarketingPemesanan />
          </ProtectedRoute>
        }
      />
      <Route
        path="/marketing/pembayaran"
        element={
          <ProtectedRoute allowedRoles={["marketing"]}>
            <MarketingPembayaran />
          </ProtectedRoute>
        }
      />
      <Route
        path="/marketing/survei"
        element={
          <ProtectedRoute allowedRoles={["marketing"]}>
            <PlaceholderPage title="Jadwal Survei" />
          </ProtectedRoute>
        }
      />

      <Route
        path="/lapangan"
        element={
          <ProtectedRoute allowedRoles={["lapangan"]}>
            <LapanganDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/lapangan/tugas"
        element={
          <ProtectedRoute allowedRoles={["lapangan"]}>
            <PlaceholderPage title="Daftar Tugas Lapangan" />
          </ProtectedRoute>
        }
      />

      <Route
        path="/pimpinan"
        element={
          <ProtectedRoute allowedRoles={["pimpinan"]}>
            <PimpinanDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/pimpinan/laporan"
        element={
          <ProtectedRoute allowedRoles={["pimpinan"]}>
            <AdminLaporan />
          </ProtectedRoute>
        }
      />
      <Route
        path="/pimpinan/user"
        element={
          <ProtectedRoute allowedRoles={["pimpinan"]}>
            <PlaceholderPage title="Manajemen User" />
          </ProtectedRoute>
        }
      />

      <Route path="*" element={<HomeRedirect />} />
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  );
}
