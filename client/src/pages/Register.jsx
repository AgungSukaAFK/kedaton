import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import api from "../utils/axios";
import { TextInput } from "../components/FormFields";

export default function Register() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    nama: "",
    email: "",
    password: "",
    konfirmasi: "",
    no_hp: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (form.password !== form.konfirmasi)
      return setError("Konfirmasi password tidak sesuai");

    setLoading(true);
    try {
      await api.post("/auth/register", {
        nama: form.nama,
        email: form.email,
        password: form.password,
        no_hp: form.no_hp,
      });
      navigate("/login", {
        state: { msg: "Registrasi berhasil! Silakan login." },
      });
    } catch (err) {
      setError(err.response?.data?.message || "Registrasi gagal");
    } finally {
      setLoading(false);
    }
  };

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  return (
    <div className="min-h-screen bg-blue-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow p-8 w-full max-w-sm">
        <div className="text-center mb-6">
          <h1 className="text-2xl font-bold text-blue-800">AIDA</h1>
          <p className="text-sm text-gray-500 mt-1">Daftar Akun Konsumen</p>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded p-3 mb-4">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3">
          {[
            {
              key: "nama",
              label: "Nama Lengkap",
              type: "text",
              placeholder: "Nama sesuai KTP",
            },
            {
              key: "email",
              label: "Email",
              type: "email",
              placeholder: "email@example.com",
            },
            {
              key: "no_hp",
              label: "No. HP",
              type: "text",
              placeholder: "08xx...",
            },
            {
              key: "password",
              label: "Password",
              type: "password",
              placeholder: "••••••••",
            },
            {
              key: "konfirmasi",
              label: "Konfirmasi Password",
              type: "password",
              placeholder: "••••••••",
            },
          ].map((f) => (
            <TextInput
              key={f.key}
              type={f.type}
              label={f.label}
              required={f.key !== "no_hp"}
              value={form[f.key]}
              onChange={set(f.key)}
              placeholder={f.placeholder}
            />
          ))}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-700 text-white py-2 rounded-lg text-sm font-medium hover:bg-blue-800 disabled:opacity-50 mt-2"
          >
            {loading ? "Memproses..." : "Daftar"}
          </button>
        </form>

        <p className="text-center text-sm text-gray-500 mt-4">
          Sudah punya akun?{" "}
          <Link
            to="/login"
            className="text-blue-700 font-medium hover:underline"
          >
            Login
          </Link>
        </p>
      </div>
    </div>
  );
}
