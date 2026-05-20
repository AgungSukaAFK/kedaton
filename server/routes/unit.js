const router = require("express").Router();
const multer = require("multer");
const path = require("path");
const db = require("../db");
const auth = require("../middleware/auth");
const role = require("../middleware/role");

const storage = multer.diskStorage({
  destination: "uploads/",
  filename: (req, file, cb) =>
    cb(null, Date.now() + path.extname(file.originalname)),
});
const upload = multer({ storage, limits: { fileSize: 5 * 1024 * 1024 } });

// GET /api/unit - public
router.get("/", async (req, res) => {
  const [rows] = await db.query("SELECT * FROM unit ORDER BY blok_rumah");
  res.json(rows);
});

// POST /api/unit - admin, marketing
router.post(
  "/",
  auth,
  role("admin", "marketing"),
  upload.single("foto"),
  async (req, res) => {
    const { blok_rumah, tipe, luas_tanah, luas_bangunan, harga, deskripsi } =
      req.body;
    const foto = req.file ? req.file.filename : null;
    const [result] = await db.query(
      "INSERT INTO unit (blok_rumah, tipe, luas_tanah, luas_bangunan, harga, deskripsi, foto) VALUES (?, ?, ?, ?, ?, ?, ?)",
      [blok_rumah, tipe, luas_tanah, luas_bangunan, harga, deskripsi, foto],
    );
    res.json({
      message: "Unit berhasil ditambahkan",
      data: { id: result.insertId },
    });
  },
);

// PATCH /api/unit/:id - admin, marketing
router.patch(
  "/:id",
  auth,
  role("admin", "marketing"),
  upload.single("foto"),
  async (req, res) => {
    const {
      blok_rumah,
      tipe,
      luas_tanah,
      luas_bangunan,
      harga,
      deskripsi,
      status,
    } = req.body;
    const foto = req.file ? req.file.filename : undefined;

    const fields = [];
    const values = [];
    if (blok_rumah !== undefined) {
      fields.push("blok_rumah = ?");
      values.push(blok_rumah);
    }
    if (tipe !== undefined) {
      fields.push("tipe = ?");
      values.push(tipe);
    }
    if (luas_tanah !== undefined) {
      fields.push("luas_tanah = ?");
      values.push(luas_tanah);
    }
    if (luas_bangunan !== undefined) {
      fields.push("luas_bangunan = ?");
      values.push(luas_bangunan);
    }
    if (harga !== undefined) {
      fields.push("harga = ?");
      values.push(harga);
    }
    if (deskripsi !== undefined) {
      fields.push("deskripsi = ?");
      values.push(deskripsi);
    }
    if (status !== undefined) {
      fields.push("status = ?");
      values.push(status);
    }
    if (foto !== undefined) {
      fields.push("foto = ?");
      values.push(foto);
    }

    if (!fields.length)
      return res.status(400).json({ message: "Tidak ada data yang diupdate" });

    values.push(req.params.id);
    await db.query(`UPDATE unit SET ${fields.join(", ")} WHERE id = ?`, values);
    res.json({ message: "Unit berhasil diupdate" });
  },
);

// DELETE /api/unit/:id - admin
router.delete("/:id", auth, role("admin"), async (req, res) => {
  await db.query("DELETE FROM unit WHERE id = ?", [req.params.id]);
  res.json({ message: "Unit berhasil dihapus" });
});

module.exports = router;
