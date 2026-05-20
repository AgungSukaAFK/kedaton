import { useEffect, useState } from "react";
import Layout from "../../components/Layout";
import Badge from "../../components/Badge";
import api from "../../utils/axios";

export default function MarketingPemesanan() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState("");

  const load = () =>
    api
      .get("/pemesanan")
      .then((r) => setData(r.data))
      .finally(() => setLoading(false));

  useEffect(() => {
    load();
  }, []);

  const handleStatus = async (id, status) => {
    setMsg("");
    try {
      await api.patch(`/pemesanan/${id}/status`, { status });
      setMsg(
        `Pemesanan ${status === "dikonfirmasi" ? "dikonfirmasi" : "ditolak"}`,
      );
      load();
    } catch (err) {
      setMsg(err.response?.data?.message || "Gagal");
    }
  };

  return (
    <Layout>
      <h1 className="text-xl font-bold text-gray-800 mb-6">Kelola Pemesanan</h1>

      {msg && (
        <div className="bg-blue-50 border border-blue-200 text-blue-700 text-sm rounded p-3 mb-4">
          {msg}
        </div>
      )}

      {loading ? (
        <p className="text-gray-400">Memuat...</p>
      ) : (
        <div className="bg-white rounded-lg border overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-gray-600">
              <tr>
                <th className="px-4 py-3 text-left">Konsumen</th>
                <th className="px-4 py-3 text-left">Unit</th>
                <th className="px-4 py-3 text-left">Tgl Pesan</th>
                <th className="px-4 py-3 text-left">Nama KTP</th>
                <th className="px-4 py-3 text-left">Status</th>
                <th className="px-4 py-3 text-left">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {data.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-4 py-8 text-center text-gray-400"
                  >
                    Belum ada data
                  </td>
                </tr>
              ) : (
                data.map((d) => (
                  <tr key={d.id} className="border-t">
                    <td className="px-4 py-3">{d.nama_customer}</td>
                    <td className="px-4 py-3">
                      {d.blok_rumah} — {d.tipe}
                    </td>
                    <td className="px-4 py-3">
                      {new Date(d.tanggal_pesan).toLocaleDateString("id-ID")}
                    </td>
                    <td className="px-4 py-3">{d.nama_ktp || "-"}</td>
                    <td className="px-4 py-3">
                      <Badge status={d.status} />
                    </td>
                    <td className="px-4 py-3">
                      {d.status === "menunggu" && (
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleStatus(d.id, "dikonfirmasi")}
                            className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded hover:bg-green-200"
                          >
                            Konfirmasi
                          </button>
                          <button
                            onClick={() => handleStatus(d.id, "ditolak")}
                            className="text-xs bg-red-100 text-red-700 px-2 py-1 rounded hover:bg-red-200"
                          >
                            Tolak
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
    </Layout>
  );
}
