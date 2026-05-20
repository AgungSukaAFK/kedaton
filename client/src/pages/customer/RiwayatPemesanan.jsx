import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import Layout from "../../components/Layout";
import Badge from "../../components/Badge";
import api from "../../utils/axios";
import { getUnitImage } from "../../utils/unitImage";

const fmt = (n) => "Rp " + Number(n).toLocaleString("id-ID");

export default function RiwayatPemesanan() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const { state } = useLocation();

  useEffect(() => {
    api
      .get("/pemesanan/milik-saya")
      .then((r) => setData(r.data))
      .finally(() => setLoading(false));
  }, []);

  return (
    <Layout>
      <h1 className="text-xl font-bold text-gray-800 mb-6">
        Riwayat Pemesanan
      </h1>

      {state?.msg && (
        <div className="bg-green-50 border border-green-200 text-green-700 text-sm rounded p-3 mb-4">
          {state.msg}
        </div>
      )}

      {loading ? (
        <p className="text-gray-400">Memuat...</p>
      ) : (
        <div className="space-y-4">
          {data.length === 0 ? (
            <div className="bg-white rounded-lg border shadow-sm px-4 py-8 text-center text-gray-400">
              Belum ada pesanan
            </div>
          ) : (
            data.map((p) => (
              <div
                key={p.id}
                className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden"
              >
                <div className="grid grid-cols-1 md:grid-cols-3">
                  <img
                    src={getUnitImage(p)}
                    alt={`Unit ${p.blok_rumah}`}
                    className="w-full h-52 md:h-full object-cover"
                  />

                  <div className="md:col-span-2 p-5">
                    <div className="flex items-start justify-between gap-3 mb-3">
                      <div>
                        <h2 className="text-lg font-semibold text-gray-800">
                          Blok {p.blok_rumah} - Tipe {p.tipe}
                        </h2>
                        <p className="text-sm text-gray-500">
                          Tanggal pesan:{" "}
                          {new Date(p.tanggal_pesan).toLocaleDateString(
                            "id-ID",
                          )}
                        </p>
                      </div>
                      <Badge status={p.status} />
                    </div>

                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 mb-4">
                      <div className="bg-gray-50 rounded-lg p-3">
                        <p className="text-[11px] text-gray-500">Harga Unit</p>
                        <p className="text-sm font-semibold text-blue-700">
                          {fmt(p.harga)}
                        </p>
                      </div>
                      <div className="bg-gray-50 rounded-lg p-3">
                        <p className="text-[11px] text-gray-500">Luas Tanah</p>
                        <p className="text-sm font-semibold text-gray-700">
                          {p.luas_tanah || "-"} m2
                        </p>
                      </div>
                      <div className="bg-gray-50 rounded-lg p-3">
                        <p className="text-[11px] text-gray-500">
                          Luas Bangunan
                        </p>
                        <p className="text-sm font-semibold text-gray-700">
                          {p.luas_bangunan || "-"} m2
                        </p>
                      </div>
                      <div className="bg-gray-50 rounded-lg p-3">
                        <p className="text-[11px] text-gray-500">Nama KTP</p>
                        <p className="text-sm font-semibold text-gray-700 truncate">
                          {p.nama_ktp || "-"}
                        </p>
                      </div>
                    </div>

                    <p className="text-sm text-gray-600 leading-relaxed">
                      {p.deskripsi ||
                        "Informasi detail unit akan diperbarui oleh marketing."}
                    </p>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </Layout>
  );
}
