import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Layout from "../../components/Layout";
import Badge from "../../components/Badge";
import api from "../../utils/axios";
import { getUnitImage } from "../../utils/unitImage";

const fmt = (n) => "Rp " + Number(n).toLocaleString("id-ID");

export default function KatalogUnit() {
  const [units, setUnits] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    api
      .get("/unit")
      .then((r) => setUnits(r.data))
      .finally(() => setLoading(false));
  }, []);

  return (
    <Layout>
      <h1 className="text-xl font-bold text-gray-800 mb-6">
        Katalog Unit Rumah
      </h1>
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
                className="w-full h-44 object-cover"
              />

              <div className="p-4">
                <div className="flex justify-between items-start mb-2 gap-2">
                  <div>
                    <h3 className="font-semibold text-gray-800">
                      Blok {u.blok_rumah}
                    </h3>
                    <p className="text-xs text-gray-500">Tipe {u.tipe}</p>
                  </div>
                  <Badge status={u.status} />
                </div>

                <p className="text-blue-700 font-bold text-lg mb-3">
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

                <p className="text-xs text-gray-600 mb-4 line-clamp-2">
                  {u.deskripsi ||
                    "Hunian modern dengan akses strategis dan lingkungan nyaman untuk keluarga."}
                </p>

                <div className="text-xs text-gray-500 mb-4">
                  Estimasi DP 20%:{" "}
                  <span className="font-semibold text-gray-700">
                    {fmt((Number(u.harga) || 0) * 0.2)}
                  </span>
                </div>

                {u.status === "tersedia" && (
                  <button
                    onClick={() =>
                      navigate("/customer/pesan", { state: { unit: u } })
                    }
                    className="w-full bg-blue-700 text-white py-2 rounded-lg text-sm font-medium hover:bg-blue-800"
                  >
                    Pesan Unit Ini
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </Layout>
  );
}
