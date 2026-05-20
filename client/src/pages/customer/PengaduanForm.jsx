import { useEffect, useState } from "react";
import Layout from "../../components/Layout";
import api from "../../utils/axios";
import {
  FileInput,
  SelectInput,
  TextAreaInput,
} from "../../components/FormFields";

export default function PengaduanForm() {
  const [serahList, setSerahList] = useState([]);
  const [hasUnit, setHasUnit] = useState(true);
  const [checkingUnit, setCheckingUnit] = useState(true);
  const [form, setForm] = useState({ serah_terima_id: "", keluhan: "" });
  const [fotos, setFotos] = useState([]);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api
      .get("/serah-terima/milik-saya")
      .then((r) => {
        const rows = r.data || [];
        setHasUnit(rows.length > 0);
        setSerahList(rows.filter((s) => s.status === "selesai"));
      })
      .catch(() => {
        setHasUnit(false);
      })
      .finally(() => setCheckingUnit(false));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    if (!form.serah_terima_id)
      return setError("Pilih serah terima terlebih dahulu");
    if (!form.keluhan) return setError("Keluhan wajib diisi");

    setLoading(true);
    try {
      const fd = new FormData();
      fd.append("serah_terima_id", form.serah_terima_id);
      fd.append("keluhan", form.keluhan);
      fotos.forEach((f) => fd.append("foto", f));
      await api.post("/pengaduan", fd, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setSuccess("Pengaduan berhasil diajukan!");
      setForm({ serah_terima_id: "", keluhan: "" });
      setFotos([]);
    } catch (err) {
      setError(err.response?.data?.message || "Gagal mengajukan pengaduan");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <h1 className="text-xl font-bold text-gray-800 mb-6">Ajukan Pengaduan</h1>

      <div className="max-w-lg">
        {checkingUnit ? (
          <p className="text-gray-400 mb-4">Memuat...</p>
        ) : !hasUnit ? (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-sm text-blue-800 mb-4">
            Fitur pengaduan hanya untuk konsumen yang sudah memiliki unit.
            Silakan lanjutkan proses pemesanan terlebih dahulu.
          </div>
        ) : null}

        {!checkingUnit && !hasUnit ? null : (
          <>
            <div className="bg-yellow-50 border border-yellow-200 rounded p-3 text-sm text-yellow-800 mb-4">
              ⚠️ Pengaduan hanya dapat diajukan minimal <strong>14 hari</strong>{" "}
              setelah serah terima kunci.
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded p-3 mb-4">
                {error}
              </div>
            )}
            {success && (
              <div className="bg-green-50 border border-green-200 text-green-700 text-sm rounded p-3 mb-4">
                {success}
              </div>
            )}

            <form
              onSubmit={handleSubmit}
              className="bg-white rounded-lg border p-5 space-y-4"
            >
              <SelectInput
                required
                label="Serah Terima"
                value={form.serah_terima_id}
                onChange={(e) =>
                  setForm({ ...form, serah_terima_id: e.target.value })
                }
                helper={
                  serahList.length === 0
                    ? "Belum ada serah terima yang selesai"
                    : undefined
                }
              >
                <option value="">-- Pilih serah terima --</option>
                {serahList.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.blok_rumah} — {s.tipe} (Serah terima:{" "}
                    {s.tanggal_realisasi
                      ? new Date(s.tanggal_realisasi).toLocaleDateString(
                          "id-ID",
                        )
                      : "-"}
                    )
                  </option>
                ))}
              </SelectInput>

              <TextAreaInput
                required
                label="Keluhan"
                value={form.keluhan}
                onChange={(e) => setForm({ ...form, keluhan: e.target.value })}
                rows={4}
                placeholder="Deskripsikan keluhan Anda..."
              />

              <FileInput
                label="Foto (maks. 3)"
                helper={
                  fotos.length > 0 ? `${fotos.length} foto dipilih` : undefined
                }
                type="file"
                accept="image/*"
                multiple
                onChange={(e) =>
                  setFotos(Array.from(e.target.files).slice(0, 3))
                }
              />

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-blue-700 text-white py-2 rounded-lg text-sm hover:bg-blue-800 disabled:opacity-50"
              >
                {loading ? "Memproses..." : "Ajukan Pengaduan"}
              </button>
            </form>
          </>
        )}
      </div>
    </Layout>
  );
}
