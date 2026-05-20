import { useEffect, useState } from "react";
import Layout from "../../components/Layout";
import Badge from "../../components/Badge";
import api from "../../utils/axios";

export default function RiwayatPengaduan() {
  const [data, setData] = useState([]);
  const [hasUnit, setHasUnit] = useState(true);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get("/serah-terima/milik-saya"),
      api.get("/pengaduan/milik-saya"),
    ])
      .then(([serahRes, pengaduanRes]) => {
        const hasOwnedUnit = (serahRes.data || []).length > 0;
        setHasUnit(hasOwnedUnit);
        setData(hasOwnedUnit ? pengaduanRes.data : []);
      })
      .catch(() => {
        setHasUnit(false);
        setData([]);
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <Layout>
      <h1 className="text-xl font-bold text-gray-800 mb-6">
        Riwayat Pengaduan
      </h1>
      {loading ? (
        <p className="text-gray-400">Memuat...</p>
      ) : !hasUnit ? (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-sm text-blue-800">
          Fitur pengaduan hanya untuk konsumen yang sudah memiliki unit.
        </div>
      ) : (
        <div className="space-y-3">
          {data.length === 0 ? (
            <p className="text-gray-400">Belum ada pengaduan</p>
          ) : (
            data.map((p) => (
              <div key={p.id} className="bg-white rounded-lg border p-4">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="font-medium text-sm">{p.blok_rumah}</p>
                    <p className="text-sm text-gray-600 mt-1">{p.keluhan}</p>
                    <p className="text-xs text-gray-400 mt-1">
                      {new Date(p.tanggal).toLocaleDateString("id-ID")}
                    </p>
                  </div>
                  <Badge status={p.status} />
                </div>
                {(p.foto1 || p.foto2 || p.foto3) && (
                  <div className="flex gap-2 mt-3">
                    {[p.foto1, p.foto2, p.foto3].filter(Boolean).map((f, i) => (
                      <img
                        key={i}
                        src={`http://localhost:5001/uploads/${f}`}
                        alt="foto"
                        className="w-16 h-16 object-cover rounded border"
                      />
                    ))}
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      )}
    </Layout>
  );
}
