import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import api from '../services/api';

const navItems = [
  { label: 'Dashboard', to: '/admin/dashboard' },
  { label: 'Categories', to: '/admin/categories' },
  { label: 'Products', to: '/admin/products' },
  { label: 'Orders', to: '/admin/orders' },
];

export default function AdminLayout() {
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await api.post('/logout');
    } catch {
    } finally {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      localStorage.removeItem('cart');
      navigate('/login');
    }
  };

  return (
    <div className="h-screen w-full bg-[#F7F7F7] flex overflow-hidden">
      <aside className="w-60 h-full bg-white border-r border-neutral-200 flex flex-col justify-between shrink-0">
        <div>
          <div className="px-6 py-6 border-b border-neutral-100">
            <div className="w-7 h-1 bg-[#00704A] mb-3" />
            <h1 className="text-xl font-bold text-[#1E1E1E] tracking-tight">
              MiniShop
            </h1>
            <p className="text-xs text-neutral-400 mt-0.5">Admin Panel</p>
          </div>

          <nav className="p-4 space-y-1">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `block px-4 py-2.5 rounded-lg text-sm font-medium transition ${
                    isActive
                      ? 'bg-[#00704A] text-white'
                      : 'text-neutral-600 hover:bg-neutral-100 hover:text-[#1E1E1E]'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="p-4 border-t border-neutral-100 space-y-1">
          <NavLink
            to="/"
            className="block px-4 py-2 rounded-lg text-sm font-medium text-neutral-600 hover:bg-neutral-100 hover:text-[#1E1E1E] transition"
          >
            View Storefront
          </NavLink>
          <button
            onClick={handleLogout}
            className="w-full text-left px-4 py-2.5 rounded-lg text-sm font-medium text-neutral-600 hover:bg-red-50 hover:text-red-600 transition cursor-pointer"
          >
            Logout
          </button>
        </div>
      </aside>

      <main className="flex-1 h-full p-8 overflow-y-auto">
        <Outlet />
      </main>
    </div>
  );
}