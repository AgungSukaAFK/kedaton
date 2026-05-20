import { useEffect, useState } from "react";
import Layout from "../../components/Layout";
import Badge from "../../components/Badge";
import api from "../../utils/axios";
import { FileInput, SelectInput, TextInput } from "../../components/FormFields";

export default function AdminSerahTerima() {
  const [data, setData] = useState([]);
  const [pemesanan, setPemesanan] = useState([]);
  const [form, setForm] = useState({
    pemesanan_id: "",
    tanggal_rencana: "",
    catatan: "",
  });
  const [fotoFile, setFotoFile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState("");

  const load = () => {
    api
      .get("/serah-terima")
      .then((r) => setData(r.data))
      .finally(() => setLoading(false));
    api
      .get("/pemesanan")
      .then((r) =>
        setPemesanan(r.data.filter((p) => p.status === "dikonfirmasi")),
      );
  };

  useEffect(() => {
    load();
  }, []);

  const handleTambah = async (e) => {
    e.preventDefault();
    setMsg("");
    try {
      await api.post("/serah-terima", form);
      setMsg("Serah terima berhasil dibuat");
      setForm({ pemesanan_id: "", tanggal_rencana: "", catatan: "" });
      load();
    } catch (err) {
      setMsg(err.response?.data?.message || "Gagal");
    }
  };

  const handleStatus = async (id, status) => {
    const fd = new FormData();
    fd.append("status", status);
    if (status === "selesai" && fotoFile)
      fd.append("foto_dokumentasi", fotoFile);
    try {
      await api.patch(`/serah-terima/${id}/status`, fd, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setMsg("Status diupdate");
      load();
    } catch (err) {
      setMsg(err.response?.data?.message || "Gagal");
    }
  };

  return (
    <Layout>
      <h1 className="text-xl font-bold text-gray-800 mb-6">
        Serah Terima Kunci
      </h1>

      {msg && (
        <div className="bg-blue-50 border border-blue-200 text-blue-700 text-sm rounded p-3 mb-4">
          {msg}
        </div>
      )}

      {/* Form tambah */}
      <div className="bg-white rounded-lg border p-4 mb-6">
        <h2 className="font-semibold text-gray-700 mb-3">
          Tambah Jadwal Serah Terima
        </h2>
        <form
          onSubmit={handleTambah}
          className="grid grid-cols-1 md:grid-cols-3 gap-3"
        >
          <SelectInput
            required
            value={form.pemesanan_id}
            onChange={(e) => setForm({ ...form, pemesanan_id: e.target.value })}
            label="Pemesanan"
          >
            <option value="">-- Pilih pemesanan --</option>
            {pemesanan.map((p) => (
              <option key={p.id} value={p.id}>
                {p.nama_customer} — {p.blok_rumah}
              </option>
            ))}
          </SelectInput>
          <TextInput
            type="date"
            required
            value={form.tanggal_rencana}
            onChange={(e) =>
              setForm({ ...form, tanggal_rencana: e.target.value })
            }
            label="Tanggal Rencana"
          />
          <div className="flex gap-2">
            <TextInput
              type="text"
              value={form.catatan}
              onChange={(e) => setForm({ ...form, catatan: e.target.value })}
              placeholder="Catatan (opsional)"
              label="Catatan"
              className="flex-1"
            />
            <button
              type="submit"
              className="mt-[30px] bg-blue-700 text-white px-4 py-2 rounded-xl text-sm hover:bg-blue-800 whitespace-nowrap h-[46px]"
            >
              Tambah
            </button>
          </div>
        </form>
      </div>

      {/* Upload foto untuk selesai */}
      <div className="bg-white rounded-lg border p-4 mb-6">
        <FileInput
          label="Foto Dokumentasi (untuk status Selesai)"
          type="file"
          accept="image/*"
          onChange={(e) => setFotoFile(e.target.files[0])}
          className="mt-1"
        />
      </div>

      {/* Tabel */}
      {loading ? (
        <p className="text-gray-400">Memuat...</p>
      ) : (
        <div className="bg-white rounded-lg border overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-gray-600">
              <tr>
                <th className="px-4 py-3 text-left">Konsumen</th>
                <th className="px-4 py-3 text-left">Unit</th>
                <th className="px-4 py-3 text-left">Tgl Rencana</th>
                <th className="px-4 py-3 text-left">Tgl Realisasi</th>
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
                      {new Date(d.tanggal_rencana).toLocaleDateString("id-ID")}
                    </td>
                    <td className="px-4 py-3">
                      {d.tanggal_realisasi
                        ? new Date(d.tanggal_realisasi).toLocaleDateString(
                            "id-ID",
                          )
                        : "-"}
                    </td>
                    <td className="px-4 py-3">
                      <Badge status={d.status} />
                    </td>
                    <td className="px-4 py-3">
                      {d.status === "draft" && (
                        <button
                          onClick={() => handleStatus(d.id, "terkonfirmasi")}
                          className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded hover:bg-blue-200"
                        >
                          Konfirmasi
                        </button>
                      )}
                      {d.status === "terkonfirmasi" && (
                        <button
                          onClick={() => handleStatus(d.id, "selesai")}
                          className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded hover:bg-green-200"
                        >
                          Selesai
                        </button>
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
