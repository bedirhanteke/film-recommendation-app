import { useState } from 'react';
import axiosClient from '../api/axiosClient';
import { useNavigate, Link } from 'react-router-dom';

function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError('');
    const formData = new FormData();
    formData.append('username', email); // Backend'de username = email
    formData.append('password', password);

    try {
      const response = await axiosClient.post('/token', formData);
      localStorage.setItem('token', response.data.access_token);
      navigate('/dashboard');
    } catch (requestError) {
      const detail = requestError?.response?.data?.detail || 'Giriş başarısız. Lütfen bilgilerinizi kontrol edin.';
      setError(detail);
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
            <p className="text-slate-400">Hoş Geldin</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {error && (
              <div className="rounded-2xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-100">
                {error}
              </div>
            )}
            <div>
              <input 
                type="email" 
                placeholder="Email" 
                value={email} 
                onChange={(e) => setEmail(e.target.value)} 
                required
                disabled={loading}
                className="w-full px-4 py-3 bg-slate-900/50 border border-slate-600 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition"
              />
            </div>
          
            {/* Şifre */}
            <div>
              <input 
                type="password" 
                placeholder="Şifre" 
                value={password} 
                onChange={(e) => setPassword(e.target.value)} 
                required
                disabled={loading}
                className="w-full px-4 py-3 bg-slate-900/50 border border-slate-600 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition"
              />
            </div>
          
            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-2xl bg-gradient-to-r from-blue-600 to-purple-600 px-6 py-3 text-lg font-semibold text-white shadow-lg transition hover:brightness-110 disabled:opacity-50 mt-6"
            >
              {loading ? 'Giriş yapılıyor...' : 'Giriş Yap'}
            </button>
          </form>
        
          {/* Alt Linkler */}
          <div className="text-center mt-6 space-y-2">
            <p className="text-slate-400 text-sm">
              Hesabın yok mu?{' '}
              <Link 
                to="/register" 
                className="text-blue-400 font-semibold hover:text-blue-300 transition"
              >
                Kayıt Ol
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

export default Login;