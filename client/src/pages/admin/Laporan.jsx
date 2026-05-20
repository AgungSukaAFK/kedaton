import { useState } from "react";
import Layout from "../../components/Layout";
import { SelectInput, TextInput } from "../../components/FormFields";

export default function AdminLaporan() {
  const [form, setForm] = useState({
    jenis: "serah_terima",
    dari: "",
    sampai: "",
  });
  const [loading, setLoading] = useState(false);

  const handleCetak = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const token = localStorage.getItem("token");
      const url = `http://localhost:5001/api/laporan?jenis=${form.jenis}&dari=${form.dari}&sampai=${form.sampai}`;
      const res = await fetch(url, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) {
        const json = await res.json();
        alert(json.message || "Gagal generate laporan");
        return;
      }
      const blob = await res.blob();
      const link = document.createElement("a");
      link.href = URL.createObjectURL(blob);
      link.download = `laporan-${form.jenis}-${form.dari}.pdf`;
      link.click();
    } catch {
      alert("Gagal menghubungi server");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <h1 className="text-xl font-bold text-gray-800 mb-6">
        Cetak Laporan PDF
      </h1>
      <div className="max-w-md bg-white rounded-lg border p-5">
        <form onSubmit={handleCetak} className="space-y-4">
          <SelectInput
            required
            label="Jenis Laporan"
            value={form.jenis}
            onChange={(e) => setForm({ ...form, jenis: e.target.value })}
          >
            <option value="serah_terima">Serah Terima Kunci</option>
            <option value="pengaduan">Pengaduan Konsumen</option>
          </SelectInput>
          <TextInput
            type="date"
            required
            label="Dari Tanggal"
            value={form.dari}
            onChange={(e) => setForm({ ...form, dari: e.target.value })}
          />
          <TextInput
            type="date"
            required
            label="Sampai Tanggal"
            value={form.sampai}
            onChange={(e) => setForm({ ...form, sampai: e.target.value })}
          />
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-700 text-white py-2 rounded text-sm hover:bg-blue-800 disabled:opacity-50"
          >
            {loading ? "Generating..." : "⬇ Download PDF"}
          </button>
        </form>
      </div>
    </Layout>
  );
}
