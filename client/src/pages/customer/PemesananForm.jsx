import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import Layout from "../../components/Layout";
import api from "../../utils/axios";
import { useAuth } from "../../context/AuthContext";
import { getUnitImage } from "../../utils/unitImage";
import { TextAreaInput, TextInput } from "../../components/FormFields";

const fmt = (n) => "Rp " + Number(n).toLocaleString("id-ID");

export default function PemesananForm() {
  const { state } = useLocation();
  const unit = state?.unit;
  const navigate = useNavigate();
  const { user } = useAuth();
  const [form, setForm] = useState({
    nama_ktp: user?.nama || "",
    no_ktp: "",
    alamat_ktp: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  if (!unit) {
    navigate("/customer/katalog");
    return null;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await api.post("/pemesanan", { unit_id: unit.id, ...form });
      navigate("/customer/pemesanan", {
        state: {
          msg: "Pesanan berhasil diajukan! Menunggu konfirmasi marketing.",
        },
      });
    } catch (err) {
      setError(err.response?.data?.message || "Gagal mengajukan pesanan");
    } finally {
      setLoading(false);
    }
  };

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  return (
    <Layout>
      <h1 className="text-xl font-bold text-gray-800 mb-6">
        Form Pemesanan Unit
      </h1>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-1">
          <div className="bg-white border border-gray-100 rounded-xl shadow-sm overflow-hidden">
            <img
              src={getUnitImage(unit)}
              alt={`Unit ${unit.blok_rumah}`}
              className="w-full h-52 object-cover"
            />
            <div className="p-4">
              <h2 className="font-semibold text-gray-800 text-lg">
                Blok {unit.blok_rumah} - Tipe {unit.tipe}
              </h2>
              <p className="text-blue-700 text-xl font-bold mt-1">
                {fmt(unit.harga)}
              </p>

              <div className="grid grid-cols-2 gap-2 mt-4">
                <div className="bg-gray-50 rounded-lg px-3 py-2">
                  <p className="text-[11px] text-gray-500">Luas Tanah</p>
                  <p className="text-sm font-semibold text-gray-700">
                    {unit.luas_tanah || "-"} m2
                  </p>
                </div>
                <div className="bg-gray-50 rounded-lg px-3 py-2">
                  <p className="text-[11px] text-gray-500">Luas Bangunan</p>
                  <p className="text-sm font-semibold text-gray-700">
                    {unit.luas_bangunan || "-"} m2
                  </p>
                </div>
              </div>

              <div className="mt-3 text-xs text-gray-500">
                Estimasi DP 20%:{" "}
                <span className="font-semibold text-gray-700">
                  {fmt((Number(unit.harga) || 0) * 0.2)}
                </span>
              </div>

              <p className="text-sm text-gray-600 mt-3">
                {unit.deskripsi ||
                  "Hunian modern dengan lingkungan nyaman dan akses strategis."}
              </p>
            </div>
          </div>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded p-3 mb-4 xl:col-span-2">
            {error}
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          className="bg-white rounded-xl border border-gray-100 p-5 space-y-4 xl:col-span-2 shadow-sm"
        >
          <div className="pb-3 border-b border-gray-100">
            <h3 className="font-semibold text-gray-800">Data Pemesan</h3>
            <p className="text-xs text-gray-500 mt-1">
              Nama otomatis diambil dari profil, silakan sesuaikan jika berbeda
              dengan KTP.
            </p>
          </div>
          <TextInput
            required
            type="text"
            label="Nama sesuai KTP"
            value={form.nama_ktp}
            onChange={set("nama_ktp")}
            placeholder="Nama lengkap"
          />
          <TextInput
            required
            type="text"
            label="Nomor KTP"
            value={form.no_ktp}
            onChange={set("no_ktp")}
            placeholder="16 digit NIK"
          />
          <TextAreaInput
            required
            label="Alamat KTP"
            value={form.alamat_ktp}
            onChange={set("alamat_ktp")}
            rows={3}
            placeholder="Alamat sesuai KTP"
            className="min-h-[92px]"
          />
          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="flex-1 border text-gray-700 py-2 rounded-lg text-sm hover:bg-gray-50"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 bg-blue-700 text-white py-2 rounded-lg text-sm hover:bg-blue-800 disabled:opacity-50"
            >
              {loading ? "Memproses..." : "Ajukan Pesanan"}
            </button>
          </div>
        </form>
      </div>
    </Layout>
  );
}
