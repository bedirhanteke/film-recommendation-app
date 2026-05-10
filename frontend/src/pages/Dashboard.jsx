import { useState } from 'react';
import axiosClient from '../api/axiosClient';
import { useNavigate } from 'react-router-dom';

function Dashboard() {
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const fetchMovieRecommendations = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await axiosClient.get('/predict');
      const movieData = response.data.recommendations || response.data;

      if (movieData && movieData.length > 0) {
        setMovies(movieData);
      } else {
        setError('Henüz film önerisi bulunamadı.');
        setMovies([]);
      }
    } catch (requestError) {
      const status = requestError?.response?.status;
      const detail = requestError?.response?.data?.detail;

      if (status === 401) {
        localStorage.removeItem('token');
        navigate('/login');
      } else {
        setError(detail || 'Film önerileri alınamadı.');
        setMovies([]);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br pt-16 from-slate-900 via-slate-800 to-slate-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold text-white mb-4">Karakterine En Uygun Filmleri Keşfet</h2>
          <p className="text-slate-400 text-lg mb-8">Enneagram tipine özel AI film analizleri</p>
          
          {!loading && (
            <button
              onClick={fetchMovieRecommendations}
              className="bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 text-white font-semibold py-4 px-8 rounded-xl transition-all duration-200 transform hover:scale-105 shadow-lg text-lg"
            >
              {movies.length > 0 ? 'Önerileri Yenile' : 'Film Önerilerini Getir'}
            </button>
          )}

          {error && (
            <div className="mx-auto mt-8 max-w-2xl rounded-2xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-100">
              {error}
            </div>
          )}
        </div>

        {/* Loading */}
        {loading && (
          <div className="flex flex-col items-center justify-center py-20">
            <div className="w-16 h-16 border-4 border-slate-700 border-t-cyan-500 rounded-full animate-spin"></div>
            <p className="text-slate-400 mt-4 text-lg">Yapay Zeka Senin İçin Seçiyor...</p>
          </div>
        )}

        {/* Movies Grid */}
        {!loading && movies.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {movies.map((movie, index) => (
              <div
                key={index}
                className="bg-slate-800 rounded-2xl overflow-hidden border border-slate-700 hover:border-cyan-500 transition-all duration-300 group"
              >
                <div className="relative h-72 bg-slate-700 overflow-hidden">
                  {movie.poster_url ? (
                    <img
                      src={movie.poster_url}
                      alt={movie.title}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                    />
                  ) : (
                    <div className="flex items-center justify-center h-full text-slate-500">Görsel Yok</div>
                  )}
                  <div className="absolute top-4 left-4 bg-cyan-500 text-white px-3 py-1 rounded-full text-sm font-bold shadow-lg">
                    #{index + 1} Öneri
                  </div>
                </div>

                <div className="p-6">
                  <h3 className="text-xl font-bold text-white mb-2 group-hover:text-cyan-400 transition-colors">
                    {movie.title}
                  </h3>
                  <div className="flex items-center text-slate-400 text-sm mb-4">
                    <span>{movie.year || 'Yıl Belirtilmedi'}</span>
                    <span className="mx-2">•</span>
                    <span className="text-cyan-400">{movie.genre || 'Tür Belirtilmedi'}</span>
                  </div>
                  
                  {movie.description && (
                    <p className="text-slate-300 text-sm line-clamp-3 mb-4 italic">
                      "{movie.description}"
                    </p>
                  )}

                  <div className="bg-slate-900/50 p-4 rounded-xl border border-slate-700">
                    <p className="text-cyan-400 text-xs font-bold uppercase tracking-wider mb-2">AI Analizi</p>
                    <p className="text-slate-300 text-sm">
                      {movie.reason || movie.recommendation_reason || "Kişilik yapınıza uygun derinlik ve tema içerir."}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default Dashboard;