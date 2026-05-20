import { useEffect, useState } from "react";
import Layout from "../../components/Layout";
import Badge from "../../components/Badge";
import api from "../../utils/axios";
import { getUnitImage } from "../../utils/unitImage";
import {
  CurrencyInput,
  FileInput,
  TextAreaInput,
  TextInput,
} from "../../components/FormFields";

const fmt = (n) => "Rp " + Number(n).toLocaleString("id-ID");

export default function MarketingUnit() {
  const [units, setUnits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({
    blok_rumah: "",
    tipe: "",
    luas_tanah: "",
    luas_bangunan: "",
    harga: "",
    deskripsi: "",
  });
  const [foto, setFoto] = useState(null);
  const [msg, setMsg] = useState("");
  const [editId, setEditId] = useState(null);

  const previewUnit = {
    ...form,
    id: editId || "preview",
    foto: null,
  };

  const load = () =>
    api
      .get("/unit")
      .then((r) => setUnits(r.data))
      .finally(() => setLoading(false));

  useEffect(() => {
    load();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMsg("");
    const fd = new FormData();
    Object.entries(form).forEach(([k, v]) => v && fd.append(k, v));
    if (foto) fd.append("foto", foto);

    try {
      if (editId) {
        await api.patch(`/unit/${editId}`, fd, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        setMsg("Unit berhasil diupdate");
      } else {
        await api.post("/unit", fd, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        setMsg("Unit berhasil ditambahkan");
      }
      setForm({
        blok_rumah: "",
        tipe: "",
        luas_tanah: "",
        luas_bangunan: "",
        harga: "",
        deskripsi: "",
      });
      setFoto(null);
      setEditId(null);
      load();
    } catch (err) {
      setMsg(err.response?.data?.message || "Gagal");
    }
  };

  const handleEdit = (u) => {
    setEditId(u.id);
    setForm({
      blok_rumah: u.blok_rumah,
      tipe: u.tipe || "",
      luas_tanah: u.luas_tanah || "",
      luas_bangunan: u.luas_bangunan || "",
      harga: u.harga,
      deskripsi: u.deskripsi || "",
    });
    window.scrollTo(0, 0);
  };

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const resetForm = () => {
    setEditId(null);
    setForm({
      blok_rumah: "",
      tipe: "",
      luas_tanah: "",
      luas_bangunan: "",
      harga: "",
      deskripsi: "",
    });
    setFoto(null);
  };

  return (
    <Layout>
      <div className="mb-6">
        <h1 className="text-xl font-bold text-gray-800">Kelola Unit</h1>
        <p className="text-sm text-gray-500 mt-1">
          Lengkapi data unit agar tampilan katalog lebih informatif untuk calon
          pembeli.
        </p>
      </div>

      {msg && (
        <div className="bg-blue-50 border border-blue-200 text-blue-700 text-sm rounded p-3 mb-4">
          {msg}
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 mb-6">
        <div className="xl:col-span-2 bg-white rounded-xl border border-gray-100 p-5 shadow-sm">
          <h2 className="font-semibold text-gray-700 mb-1">
            {editId ? "Edit Unit" : "Tambah Unit"}
          </h2>
          <p className="text-xs text-gray-500 mb-4">
            Isi detail unit selengkap mungkin supaya listing marketing dan
            katalog customer konsisten.
          </p>

          <form
            onSubmit={handleSubmit}
            className="grid grid-cols-1 md:grid-cols-2 gap-4"
          >
            <TextInput
              required={!editId}
              label="Blok Rumah"
              placeholder="Contoh: A1"
              value={form.blok_rumah}
              onChange={set("blok_rumah")}
            />

            <TextInput
              label="Tipe Unit"
              placeholder="Contoh: Tipe 36"
              value={form.tipe}
              onChange={set("tipe")}
            />

            <CurrencyInput
              required={!editId}
              label="Harga"
              value={form.harga}
              onValueChange={(value) => setForm({ ...form, harga: value })}
              placeholder="Rp 350.000.000"
            />

            <FileInput
              label="Foto Unit"
              type="file"
              accept="image/*"
              onChange={(e) => setFoto(e.target.files[0])}
            />

            <TextInput
              type="number"
              label="Luas Tanah"
              placeholder="m2"
              value={form.luas_tanah}
              onChange={set("luas_tanah")}
            />

            <TextInput
              type="number"
              label="Luas Bangunan"
              placeholder="m2"
              value={form.luas_bangunan}
              onChange={set("luas_bangunan")}
            />

            <div className="md:col-span-2">
              <TextAreaInput
                label="Deskripsi Unit"
                placeholder="Tulis keunggulan unit, lokasi, atau spesifikasi penting"
                value={form.deskripsi}
                onChange={set("deskripsi")}
                rows={4}
              />
            </div>

            <div className="md:col-span-2 flex gap-3">
              {editId && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="flex-1 border text-gray-700 py-2 rounded-lg text-sm hover:bg-gray-50"
                >
                  Batal
                </button>
              )}
              <button
                type="submit"
                className="flex-1 bg-blue-700 text-white py-2 rounded-lg text-sm hover:bg-blue-800"
              >
                {editId ? "Update Unit" : "Tambah Unit"}
              </button>
            </div>
          </form>
        </div>

        <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
          <img
            src={foto ? URL.createObjectURL(foto) : getUnitImage(previewUnit)}
            alt="Preview unit"
            className="w-full h-52 object-cover"
          />
          <div className="p-4">
            <div className="flex items-start justify-between gap-3 mb-2">
              <div>
                <h3 className="font-semibold text-gray-800">
                  Blok {form.blok_rumah || "-"}
                </h3>
                <p className="text-xs text-gray-500">
                  {form.tipe || "Tipe unit belum diisi"}
                </p>
              </div>
              <Badge status="tersedia" />
            </div>

            <p className="text-lg font-bold text-blue-700 mb-3">
              {form.harga ? fmt(form.harga) : "Harga belum diisi"}
            </p>

            <div className="grid grid-cols-2 gap-2 mb-3">
              <div className="bg-gray-50 rounded-lg px-3 py-2">
                <p className="text-[11px] text-gray-500">Luas Tanah</p>
                <p className="text-sm font-semibold text-gray-700">
                  {form.luas_tanah || "-"} m2
                </p>
              </div>
              <div className="bg-gray-50 rounded-lg px-3 py-2">
                <p className="text-[11px] text-gray-500">Luas Bangunan</p>
                <p className="text-sm font-semibold text-gray-700">
                  {form.luas_bangunan || "-"} m2
                </p>
              </div>
            </div>

            <p className="text-sm text-gray-600 leading-relaxed">
              {form.deskripsi ||
                "Preview unit akan tampil seperti ini di katalog pelanggan ketika detail sudah diisi."}
            </p>
          </div>
        </div>
      </div>

      {loading ? (
        <p className="text-gray-400">Memuat...</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {units.map((u) => (
            <div
              key={u.id}
              className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden"
            >
              <img
                src={getUnitImage(u)}
                alt={`Unit ${u.blok_rumah}`}
                className="w-full h-48 object-cover"
              />

              <div className="p-4">
                <div className="flex items-start justify-between gap-3 mb-2">
                  <div>
                    <h3 className="font-semibold text-gray-800">
                      Blok {u.blok_rumah}
                    </h3>
                    <p className="text-xs text-gray-500">
                      {u.tipe || "Tipe belum diisi"}
                    </p>
                  </div>
                  <Badge status={u.status} />
                </div>

                <p className="text-lg font-bold text-blue-700 mb-3">
                  {fmt(u.harga)}
                </p>

                <div className="grid grid-cols-2 gap-2 mb-3">
                  <div className="bg-gray-50 rounded-lg px-3 py-2">
                    <p className="text-[11px] text-gray-500">Luas Tanah</p>
                    <p className="text-sm font-semibold text-gray-700">
                      {u.luas_tanah || "-"} m2
                    </p>
                  </div>
                  <div className="bg-gray-50 rounded-lg px-3 py-2">
                    <p className="text-[11px] text-gray-500">Luas Bangunan</p>
                    <p className="text-sm font-semibold text-gray-700">
                      {u.luas_bangunan || "-"} m2
                    </p>
                  </div>
                </div>

                <p className="text-sm text-gray-600 mb-4 line-clamp-3">
                  {u.deskripsi || "Deskripsi unit belum dilengkapi."}
                </p>

                <div className="grid grid-cols-2 gap-2 text-xs text-gray-500 mb-4">
                  <div className="bg-blue-50 rounded-lg px-3 py-2">
                    Estimasi DP 20%
                    <div className="text-sm font-semibold text-blue-700 mt-1">
                      {fmt((Number(u.harga) || 0) * 0.2)}
                    </div>
                  </div>
                  <div className="bg-gray-50 rounded-lg px-3 py-2">
                    Listing ID
                    <div className="text-sm font-semibold text-gray-700 mt-1">
                      #{u.id}
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => handleEdit(u)}
                  className="w-full bg-blue-100 text-blue-700 py-2 rounded-lg text-sm font-medium hover:bg-blue-200"
                >
                  Edit Data Unit
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </Layout>
  );
}
