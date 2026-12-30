import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import api from '../services/api';

export default function Navbar({ cartCount = 0 }) {
  const [openProfile, setOpenProfile] = useState(false);
  const navigate = useNavigate();

  const isLoggedIn = Boolean(localStorage.getItem('token'));

  const user = (() => {
    try {
      return JSON.parse(localStorage.getItem('user'));
    } catch {
      return null;
    }
  })();

  const initial = (user?.name || 'U').charAt(0).toUpperCase();

  const handleLogout = async () => {
    try {
      await api.post('/logout');
    } catch {
    } finally {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      localStorage.removeItem('cart');
      setOpenProfile(false);
      navigate('/login');
    }
  };

  const navClass = ({ isActive }) =>
    `text-sm font-medium transition ${
      isActive ? 'text-[#00704A]' : 'text-neutral-600 hover:text-[#1E1E1E]'
    }`;

  return (
    <header className="sticky top-0 z-20 bg-white border-b border-neutral-200 w-full">
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        <Link to="/" className="text-xl font-bold text-[#1E1E1E] tracking-tight">
          MiniShop
        </Link>

        <nav className="flex items-center gap-6">
          <NavLink to="/" end className={navClass}>
            Catalog
          </NavLink>

          <NavLink to="/cart" className={navClass}>
            Cart
            {cartCount > 0 && (
              <span className="ml-1.5 inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 text-xs font-bold bg-[#00704A] text-white rounded-full">
                {cartCount}
              </span>
            )}
          </NavLink>

          <NavLink to="/orders" className={navClass}>
            Order History
          </NavLink>

          {isLoggedIn && user?.role === 'admin' && (
            <NavLink to="/admin/dashboard" className={navClass}>
              Admin
            </NavLink>
          )}

          {isLoggedIn ? (
            <div className="relative">
              <button
                onClick={() => setOpenProfile((prev) => !prev)}
                title={user?.name || 'Profile'}
                className="w-9 h-9 rounded-full bg-[#1E1E1E] hover:bg-[#00704A] text-white text-sm font-semibold flex items-center justify-center transition cursor-pointer"
              >
                {initial}
              </button>

              {openProfile && (
                <div
                  onMouseLeave={() => setOpenProfile(false)}
                  className="absolute right-0 mt-2 w-44 bg-white border border-neutral-200 rounded-xl shadow-sm py-1.5 z-30"
                >
                  <div className="px-4 py-2 border-b border-neutral-100">
                    <div className="text-sm font-medium text-[#1E1E1E] truncate">
                      {user?.name || 'User'}
                    </div>
                    <div className="text-xs text-neutral-400 truncate">
                      {user?.email || 'Account'}
                    </div>
                  </div>
                  <button
                    onClick={handleLogout}
                    className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition cursor-pointer"
                  >
                    Logout
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link
              to="/login"
              className="px-4 py-1.5 rounded-full bg-[#00704A] hover:bg-[#005C3C] text-white text-sm font-semibold transition"
            >
              Login
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}