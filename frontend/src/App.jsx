import { BrowserRouter, Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar.jsx";

import Home from "./pages/Home";
import Register from "./pages/Register";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import EnneagramNedir from "./pages/EnneagramNedir";
import Test from "./pages/Test";

import ProtectedRoute from "./components/ProtectedRoute";

function App() {
  return (
    <BrowserRouter>
      <Navbar />

      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<Home />} />
        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<Login />} />
        <Route path="/enneagram-nedir" element={<EnneagramNedir />} />
        <Route path="/test" element={<Test />} />

        {/* Protected Routes */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />

        {/* 404 */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  );
}

function NotFound() {
  return (
    <div
      className="min-h-screen flex items-center justify-center p-4 pt-24"
      style={{
        background: "linear-gradient(135deg, #1e293b 0%, #0f172a 100%)",
      }}
    >
      <div className="text-center">
        <div className="text-8xl mb-4">🎬</div>
        <h1 className="text-6xl font-bold text-white mb-4">404</h1>
        <p className="text-xl text-slate-400 mb-8">Sayfa bulunamadı</p>
        <a
          href="/"
          className="inline-block px-8 py-3 rounded-xl font-bold text-white transition-all duration-300"
          style={{
            background: "linear-gradient(135deg, #3b82f6, #a855f7)",
            boxShadow: "0 10px 30px rgba(59, 130, 246, 0.4)",
          }}
        >
          Ana Sayfaya Dön
        </a>
      </div>
    </div>
  );
}

export default App;
