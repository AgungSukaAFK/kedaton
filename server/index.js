const express = require("express");
const cors = require("cors");
const fs = require("fs");
require("dotenv").config();

const app = express();
const PORT = process.env.PORT || 5000;

// Buat folder uploads jika belum ada
fs.mkdirSync("uploads", { recursive: true });

const allowedOrigins = [
  process.env.CLIENT_URL || "http://localhost:5173",
  "http://127.0.0.1:5173",
  "http://localhost:4173",
  "http://127.0.0.1:4173",
];

const corsOptions = {
  origin(origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }
    return callback(null, false);
  },
  methods: ["GET", "POST", "PATCH", "PUT", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
  optionsSuccessStatus: 200,
};

app.use(cors(corsOptions));
app.options(/.*/, cors(corsOptions));
app.use(express.json());
app.use("/uploads", express.static("uploads"));

// Routes
app.use("/api/auth", require("./routes/auth"));
app.use("/api/unit", require("./routes/unit"));
app.use("/api/pemesanan", require("./routes/pemesanan"));
app.use("/api/pembayaran", require("./routes/pembayaran"));
app.use("/api/survei", require("./routes/survei"));
app.use("/api/serah-terima", require("./routes/serahTerima"));
app.use("/api/pengaduan", require("./routes/pengaduan"));
app.use("/api/tugas-perbaikan", require("./routes/tugasPerbaikan"));
app.use("/api/laporan", require("./routes/laporan"));
app.use("/api/statistik", require("./routes/statistik"));
app.use("/api/user", require("./routes/user"));

app.get("/", (req, res) => {
  res.json({ message: "AIDA Server berjalan!" });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ message: err.message || "Internal server error" });
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
