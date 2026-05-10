import { useState } from "react";
import axiosClient from "../api/axiosClient";
import { useNavigate, Link } from "react-router-dom";

function toMovielensAgeCode(age) {
  // Gerçek yaş -> MovieLens code
  if (!age || Number.isNaN(age)) return 25;
  const a = Number(age);
  if (a < 18) return 1;
  if (a <= 24) return 18;
  if (a <= 34) return 25;
  if (a <= 44) return 35;
  if (a <= 49) return 45;
  if (a <= 55) return 50;
  return 56;
}

export default function Register() {
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    age: "",
    enneagram_type: "",
    instinctual_variant: "",
  });
  
  const [loading, setLoading] = useState(false);
  const [validationErrors, setValidationErrors] = useState({});
  const [submissionError, setSubmissionError] = useState("");
  const navigate = useNavigate();

  const handleChange = ({ target }) => {
    const { name, value } = target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setValidationErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.email.trim()) {
      newErrors.email = "Email adresi gerekli";
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = "Geçerli bir email adresi girin";
    }

    if (!formData.password) {
      newErrors.password = "Şifre gerekli";
    } else if (formData.password.length < 6) {
      newErrors.password = "Şifre en az 6 karakter olmalı";
    }

    if (!formData.age) {
      newErrors.age = "Yaş gerekli";
    } else {
      const age = Number(formData.age);
      if (age < 1 || age > 120) {
        newErrors.age = "Geçerli bir yaş girin (1-120)";
      }
    }

    if (!formData.enneagram_type) {
      newErrors.enneagram_type = "Enneagram tipi seçin";
    }

    if (!formData.instinctual_variant) {
      newErrors.instinctual_variant = "İçgüdüsel varyant seçin";
    }

    setValidationErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setLoading(true);

    const payload = {
      email: formData.email.trim(),
      password: formData.password,
      enneagram_type: String(formData.enneagram_type).trim(),
      instinctual_variant: String(formData.instinctual_variant).trim().toLowerCase(),
      age_code: toMovielensAgeCode(Number(formData.age)),
    };

    try {
      await axiosClient.post("/register", payload);
      navigate("/login");
    } catch (requestError) {
      const detail =
        requestError?.response?.data?.detail ||
        requestError?.response?.data?.message ||
        "Kayıt sırasında bir hata oluştu.";
      setSubmissionError(detail);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 pt-24"
         style={{
           background: 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)'
         }}>
      
      {/* Ana Kart */}
      <div className="w-full max-w-md">
        <div className="bg-slate-800/60 backdrop-blur-lg border border-slate-700/50 rounded-2xl shadow-2xl p-8"
             style={{
               boxShadow: '0 20px 60px rgba(0, 0, 0, 0.5)'
             }}>
          
          {/* Başlık */}
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold text-white mb-2">
              Cinenneagram
            </h2>
            <p className="text-slate-400">Hesap Oluştur</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {submissionError && (
              <div className="rounded-2xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-100">
                {submissionError}
              </div>
            )}
            <div>
              <input
                type="email"
                name="email"
                placeholder="Email"
                className={`w-full px-4 py-3 bg-slate-900/50 border rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 transition ${
                  validationErrors.email
                    ? "border-red-500 focus:ring-red-500/50"
                    : "border-slate-600 focus:ring-blue-500/50 focus:border-blue-500"
                }`}
                value={formData.email}
                onChange={handleChange}
                disabled={loading}
              />
              {validationErrors.email && (
                <p className="text-red-400 text-sm mt-1.5 ml-1">{validationErrors.email}</p>
              )}
            </div>

            {/* Şifre */}
            <div>
              <input
                type="password"
                name="password"
                placeholder="Şifre (en az 6 karakter)"
                className={`w-full px-4 py-3 bg-slate-900/50 border rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 transition ${
                  validationErrors.password
                    ? "border-red-500 focus:ring-red-500/50"
                    : "border-slate-600 focus:ring-blue-500/50 focus:border-blue-500"
                }`}
                value={formData.password}
                onChange={handleChange}
                disabled={loading}
              />
              {validationErrors.password && (
                <p className="text-red-400 text-sm mt-1.5 ml-1">{validationErrors.password}</p>
              )}
            </div>

            {/* Yaş */}
            <div>
              <input
                type="number"
                name="age"
                placeholder="Yaş (örn: 25)"
                className={`w-full px-4 py-3 bg-slate-900/50 border rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 transition ${
                  validationErrors.age
                    ? "border-red-500 focus:ring-red-500/50"
                    : "border-slate-600 focus:ring-blue-500/50 focus:border-blue-500"
                }`}
                value={formData.age}
                onChange={handleChange}
                min={1}
                max={120}
                disabled={loading}
              />
              {validationErrors.age && (
                <p className="text-red-400 text-sm mt-1.5 ml-1">{validationErrors.age}</p>
              )}
            </div>

            {/* Enneagram Tipi */}
            <div>
              <select
                name="enneagram_type"
                value={formData.enneagram_type}
                onChange={handleChange}
                className={`w-full px-4 py-3 bg-slate-900/50 border rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 transition cursor-pointer ${
                  validationErrors.enneagram_type
                    ? "border-red-500 focus:ring-red-500/50"
                    : "border-slate-600 focus:ring-blue-500/50 focus:border-blue-500"
                }`}
                disabled={loading}
              >
                <option value="" className="bg-slate-800">Enneagram Tipi Seçin</option>
                {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
                  <option key={n} value={String(n)} className="bg-slate-800">
                    Tip {n}
                  </option>
                ))}
              </select>
              {validationErrors.enneagram_type && (
                <p className="text-red-400 text-sm mt-1.5 ml-1">{validationErrors.enneagram_type}</p>
              )}
            </div>

            {/* İçgüdüsel Varyant */}
            <div>
              <select
                name="instinctual_variant"
                value={formData.instinctual_variant}
                onChange={handleChange}
                className={`w-full px-4 py-3 bg-slate-900/50 border rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 transition cursor-pointer ${
                  validationErrors.instinctual_variant
                    ? "border-red-500 focus:ring-red-500/50"
                    : "border-slate-600 focus:ring-blue-500/50 focus:border-blue-500"
                }`}
                disabled={loading}
              >
                <option value="" className="bg-slate-800">İçgüdüsel Varyant Seçin</option>
                <option value="sp" className="bg-slate-800">SP (Self-Preservation)</option>
                <option value="so" className="bg-slate-800">SO (Social)</option>
                <option value="sx" className="bg-slate-800">SX (Sexual)</option>
              </select>
              {validationErrors.instinctual_variant && (
                <p className="text-red-400 text-sm mt-1.5 ml-1">
                  {validationErrors.instinctual_variant}
                </p>
              )}
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-2xl bg-gradient-to-r from-purple-600 to-blue-600 px-6 py-3 text-lg font-semibold text-white shadow-lg transition hover:brightness-110 disabled:opacity-50 mt-6"
            >
              {loading ? 'Kaydediliyor...' : 'Hesap Oluştur'}
            </button>
          </form>

          {/* Alt Linkler */}
          <div className="text-center mt-6 space-y-2">
            <p className="text-slate-400 text-sm">
              Zaten hesabın var mı?{" "}
              <Link
                to="/login"
                className="text-blue-400 font-semibold hover:text-blue-300 transition"
              >
                Giriş Yap
              </Link>
            </p>
            <p className="text-slate-400 text-sm">
              Enneagramını bilmiyor musun?{" "}
              <Link
                to="/enneagram-nedir"
                className="text-purple-400 font-semibold hover:text-purple-300 transition"
              >
                Öğren
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}