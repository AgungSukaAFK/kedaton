import { useEffect, useState } from "react";
import Layout from "../../components/Layout";
import api from "../../utils/axios";
import {
  CurrencyInput,
  FileInput,
  SelectInput,
  TextAreaInput,
  TextInput,
} from "../../components/FormFields";

export default function MarketingPembayaran() {
  const [pemesanan, setPemesanan] = useState([]);
  const [form, setForm] = useState({
    pemesanan_id: "",
    jenis: "dp",
    jumlah: "",
    tanggal: "",
    catatan: "",
  });
  const [buktiFile, setBuktiFile] = useState(null);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    api
      .get("/pemesanan")
      .then((r) =>
        setPemesanan(r.data.filter((p) => p.status === "dikonfirmasi")),
      );
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMsg("");
    const fd = new FormData();
    Object.entries(form).forEach(([k, v]) => fd.append(k, v));
    if (buktiFile) fd.append("bukti_foto", buktiFile);
    try {
      await api.post("/pembayaran", fd, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setMsg("Pembayaran berhasil dicatat");
      setForm({
        pemesanan_id: "",
        jenis: "dp",
        jumlah: "",
        tanggal: "",
        catatan: "",
      });
      setBuktiFile(null);
    } catch (err) {
      setMsg(err.response?.data?.message || "Gagal");
    }
  };

  return (
    <Layout>
      <h1 className="text-xl font-bold text-gray-800 mb-6">Input Pembayaran</h1>

      {msg && (
        <div className="bg-blue-50 border border-blue-200 text-blue-700 text-sm rounded p-3 mb-4">
          {msg}
        </div>
      )}

      <div className="max-w-lg bg-white rounded-lg border p-5">
        <form onSubmit={handleSubmit} className="space-y-4">
          <SelectInput
            required
            label="Pemesanan"
            value={form.pemesanan_id}
            onChange={(e) => setForm({ ...form, pemesanan_id: e.target.value })}
          >
            <option value="">-- Pilih pemesanan --</option>
            {pemesanan.map((p) => (
              <option key={p.id} value={p.id}>
                {p.nama_customer} — {p.blok_rumah}
              </option>
            ))}
          </SelectInput>
          <div className="grid grid-cols-2 gap-3">
            <SelectInput
              label="Jenis"
              value={form.jenis}
              onChange={(e) => setForm({ ...form, jenis: e.target.value })}
            >
              <option value="dp">DP (Uang Muka)</option>
              <option value="pelunasan">Pelunasan</option>
            </SelectInput>
            <TextInput
              type="date"
              required
              label="Tanggal"
              value={form.tanggal}
              onChange={(e) => setForm({ ...form, tanggal: e.target.value })}
            />
          </div>
          <CurrencyInput
            required
            label="Jumlah Pembayaran"
            value={form.jumlah}
            onValueChange={(value) => setForm({ ...form, jumlah: value })}
            placeholder="Rp 50.000.000"
          />
          <TextAreaInput
            label="Catatan"
            value={form.catatan}
            onChange={(e) => setForm({ ...form, catatan: e.target.value })}
            placeholder="Opsional"
            rows={3}
            className="min-h-[92px]"
          />
          <FileInput
            label="Bukti Transfer"
            type="file"
            accept="image/*"
            onChange={(e) => setBuktiFile(e.target.files[0])}
          />
          <button
            type="submit"
            className="w-full bg-blue-700 text-white py-2 rounded text-sm hover:bg-blue-800"
          >
            Simpan Pembayaran
          </button>
        </form>
      </div>
    </Layout>
  );
}
