import { useEffect, useState } from "react";
import Layout from "../../components/Layout";
import Badge from "../../components/Badge";
import api from "../../utils/axios";

export default function AdminPengaduan() {
  const [data, setData] = useState([]);
  const [lapangan, setLapangan] = useState([]);
  const [loading, setLoading] = useState(true);
  const [disposisi, setDisposisi] = useState({
    pengaduan_id: null,
    lapangan_id: "",
    catatan: "",
  });
  const [msg, setMsg] = useState("");

  const load = () => {
    api
      .get("/pengaduan")
      .then((r) => setData(r.data))
      .finally(() => setLoading(false));
    api
      .get("/user")
      .then((r) => setLapangan(r.data.filter((u) => u.role === "lapangan")))
      .catch(() => {});
  };

  useEffect(() => {
    load();
  }, []);

  const handleDisposisi = async (e) => {
    e.preventDefault();
    setMsg("");
    try {
      await api.post("/tugas-perbaikan", {
        pengaduan_id: disposisi.pengaduan_id,
        lapangan_id: disposisi.lapangan_id,
        catatan: disposisi.catatan,
      });
      setMsg("Tugas berhasil didisposisi");
      setDisposisi({ pengaduan_id: null, lapangan_id: "", catatan: "" });
      load();
    } catch (err) {
      setMsg(err.response?.data?.message || "Gagal");
    }
  };

  return (
    <Layout>
      <h1 className="text-xl font-bold text-gray-800 mb-6">
        Pengaduan Konsumen
      </h1>

      {msg && (
        <div className="bg-blue-50 border border-blue-200 text-blue-700 text-sm rounded p-3 mb-4">
          {msg}
        </div>
      )}

      {/* Modal disposisi */}
      {disposisi.pengaduan_id && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-sm">
            <h3 className="font-semibold mb-4">Disposisi ke Bagian Lapangan</h3>
            <form onSubmit={handleDisposisi} className="space-y-3">
              <select
                required
                value={disposisi.lapangan_id}
                onChange={(e) =>
                  setDisposisi({ ...disposisi, lapangan_id: e.target.value })
                }
                className="w-full border rounded px-3 py-2 text-sm"
              >
                <option value="">-- Pilih petugas lapangan --</option>
                {lapangan.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.nama}
                  </option>
                ))}
              </select>
              <textarea
                value={disposisi.catatan}
                onChange={(e) =>
                  setDisposisi({ ...disposisi, catatan: e.target.value })
                }
                placeholder="Catatan instruksi"
                rows={2}
                className="w-full border rounded px-3 py-2 text-sm"
              />
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setDisposisi({
                      pengaduan_id: null,
                      lapangan_id: "",
                      catatan: "",
                    })
                  }
                  className="flex-1 border text-gray-700 py-2 rounded text-sm hover:bg-gray-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-blue-700 text-white py-2 rounded text-sm hover:bg-blue-800"
                >
                  Kirim
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {loading ? (
        <p className="text-gray-400">Memuat...</p>
      ) : (
        <div className="space-y-3">
          {data.length === 0 ? (
            <p className="text-gray-400">Belum ada pengaduan</p>
          ) : (
            data.map((d) => (
              <div key={d.id} className="bg-white rounded-lg border p-4">
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <div className="flex gap-2 items-center mb-1">
                      <p className="font-medium text-sm">{d.nama_customer}</p>
                      <span className="text-xs text-gray-400">
                        — {d.blok_rumah}
                      </span>
                      <Badge status={d.status} />
                    </div>
                    <p className="text-sm text-gray-600">{d.keluhan}</p>
                    <p className="text-xs text-gray-400 mt-1">
                      {new Date(d.tanggal).toLocaleDateString("id-ID")}
                    </p>
                    {(d.foto1 || d.foto2 || d.foto3) && (
                      <div className="flex gap-2 mt-2">
                        {[d.foto1, d.foto2, d.foto3]
                          .filter(Boolean)
                          .map((f, i) => (
                            <img
                              key={i}
                              src={`http://localhost:5001/uploads/${f}`}
                              alt=""
                              className="w-14 h-14 object-cover rounded border"
                            />
                          ))}
                      </div>
                    )}
                  </div>
                  {d.status === "pending" && (
                    <button
                      onClick={() =>
                        setDisposisi({
                          pengaduan_id: d.id,
                          lapangan_id: "",
                          catatan: "",
                        })
                      }
                      className="ml-4 text-xs bg-orange-100 text-orange-700 px-3 py-1.5 rounded hover:bg-orange-200 whitespace-nowrap"
                    >
                      Disposisi
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </Layout>
  );
}
