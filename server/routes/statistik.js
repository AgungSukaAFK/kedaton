const router = require("express").Router();
const db = require("../db");
const auth = require("../middleware/auth");
const role = require("../middleware/role");

// GET /api/statistik - admin, pimpinan
router.get("/", auth, role("admin", "pimpinan"), async (req, res) => {
  const [[unitStats]] = await db.query(`
    SELECT
      COUNT(*) AS total_unit,
      SUM(status = 'terjual') AS unit_terjual,
      SUM(status = 'tersedia') AS unit_tersedia,
      SUM(status = 'dipesan') AS unit_dipesan
    FROM unit
  `);

  const [[pengaduanStats]] = await db.query(`
    SELECT
      COUNT(*) AS total_pengaduan,
      SUM(status = 'selesai') AS pengaduan_selesai,
      SUM(status = 'pending') AS pengaduan_pending,
      SUM(status = 'sedang_dikerjakan') AS pengaduan_dikerjakan
    FROM pengaduan
  `);

  const [perBulan] = await db.query(`
    SELECT DATE_FORMAT(tanggal, '%Y-%m') AS bulan, COUNT(*) AS total
    FROM pengaduan
    GROUP BY bulan
    ORDER BY bulan DESC
    LIMIT 12
  `);

  const [[pemesananStats]] = await db.query(`
    SELECT COUNT(*) AS total FROM pemesanan
  `);

  res.json({
    ...unitStats,
    ...pengaduanStats,
    total_pemesanan: pemesananStats.total,
    pengaduan_per_bulan: perBulan,
  });
});

module.exports = router;
