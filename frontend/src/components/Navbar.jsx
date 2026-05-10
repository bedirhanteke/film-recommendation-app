import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import logo from "../assets/enneagram.png";

const Navbar = () => {
  const [isAuthed, setIsAuthed] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    setIsAuthed(!!localStorage.getItem("token"));
  }, []);

  const handleDashboard = () => {
    if (!localStorage.getItem("token")) {
      navigate("/login", { state: { from: "/dashboard" } });
      return;
    }
    navigate("/dashboard");
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    setIsAuthed(false);
    navigate("/login");
  };

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-slate-900/90 backdrop-blur border-b border-slate-700">
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between gap-3">
        <Link to="/" className="flex items-center gap-2 min-w-fit">
          <img src={logo} alt="Cinenneagram" className="h-9 w-9 rounded-full" />
          <span className="text-white font-semibold text-lg">Cinenneagram</span>
        </Link>

        <div className="flex items-center gap-2 min-w-fit">
          <button
            onClick={handleDashboard}
            className="h-10 px-4 rounded-lg bg-purple-600 text-white hover:bg-purple-700"
          >
            Film Cini
          </button>

          {isAuthed ? (
            <button
              onClick={handleLogout}
              className="h-10 px-4 rounded-lg bg-slate-700 text-white hover:bg-slate-600"
            >
              Çıkış
            </button>
          ) : (
            <>
              <Link
                to="/login"
                className="h-10 px-4 rounded-lg bg-slate-700 text-white hover:bg-slate-600 flex items-center"
              >
                Giriş
              </Link>
              <Link
                to="/register"
                className="h-10 px-4 rounded-lg bg-slate-100 text-slate-900 hover:bg-white flex items-center"
              >
                Kayıt
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
