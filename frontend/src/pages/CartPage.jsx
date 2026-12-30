import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../services/api';
import Navbar from '../components/Navbar';

export default function CartPage() {
  const navigate = useNavigate();

  const token = localStorage.getItem('token');
  const isLoggedIn = Boolean(token);

  const user = (() => {
    try {
      return JSON.parse(localStorage.getItem('user'));
    } catch {
      return null;
    }
  })();

  const [cart, setCart] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('cart')) || [];
    } catch {
      return [];
    }
  });
  const [customerName, setCustomerName] = useState(user?.name || '');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const saveCart = (updated) => {
    setCart(updated);
    localStorage.setItem('cart', JSON.stringify(updated));
  };

  const updateQty = (id, delta) => {
    const updated = cart.map((item) => {
      if (item.id !== id) return item;
      const nextQty = item.qty + delta;
      if (nextQty < 1 || nextQty > item.stock) return item;
      return { ...item, qty: nextQty };
    });
    saveCart(updated);
  };

  const removeItem = (id) => {
    const updated = cart.filter((item) => item.id !== id);
    saveCart(updated);
  };

  const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);
  const totalPrice = cart.reduce((sum, item) => sum + item.price * item.qty, 0);

  const handleCheckout = async (e) => {
    e.preventDefault();
    if (cart.length === 0) return;

    if (!isLoggedIn) {
      navigate('/login');
      return;
    }

    setSubmitting(true);
    setError('');

    const payload = {
      customer_name: customerName.trim() || 'Guest',
      items: cart.map((item) => ({
        product_id: item.id,
        quantity: item.qty,
        price: item.price,
      })),
    };

    try {
      await api.post('/orders', payload);
      saveCart([]);
      navigate('/orders');
    } catch (err) {
      setError(
        err.response?.data?.message || 'Failed to place order. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const formatRupiah = (num) =>
    new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0,
    }).format(num || 0);

  return (
    <div className="min-h-screen w-full bg-[#F7F7F7]">
      <Navbar cartCount={totalItems} />

      <main className="max-w-6xl mx-auto px-6 py-8">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-[#1E1E1E] tracking-tight">
            Shopping Cart
          </h1>
          <p className="text-sm text-neutral-500 mt-1">
            Review your items and complete your order.
          </p>
        </div>

        {error && (
          <div className="mb-5 p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">
            {error}
          </div>
        )}

        {cart.length === 0 ? (
          <div className="bg-white border border-neutral-200 rounded-xl p-12 text-center">
            <p className="text-neutral-500 text-sm mb-4">
              Your cart is currently empty.
            </p>
            <Link
              to="/"
              className="inline-block bg-[#00704A] hover:bg-[#005C3C] text-white font-semibold px-6 py-2.5 rounded-lg text-sm transition"
            >
              Browse Catalog
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
            <div className="lg:col-span-2 bg-white border border-neutral-200 rounded-xl divide-y divide-neutral-100">
              {cart.map((item) => (
                <div
                  key={item.id}
                  className="p-4 sm:p-5 flex items-center gap-4"
                >
                  <img
                    src={
                      item.image ||
                      'https://placehold.co/120x120/png?text=No+Image'
                    }
                    alt={item.name}
                    className="w-20 h-20 rounded-lg object-cover bg-neutral-100 border border-neutral-200 shrink-0"
                  />

                  <div className="flex-1 min-w-0">
                    <h3 className="text-sm sm:text-base font-semibold text-[#1E1E1E] truncate">
                      {item.name}
                    </h3>
                    <p className="text-xs text-neutral-400 mt-0.5">
                      {item.category?.name ?? 'General'} · Stock: {item.stock}
                    </p>
                    <p className="text-sm font-bold text-[#1E1E1E] mt-2">
                      {formatRupiah(item.price)}
                    </p>
                  </div>

                  <div className="flex flex-col items-end gap-2">
                    <div className="flex items-center border border-neutral-300 rounded-lg overflow-hidden">
                      <button
                        type="button"
                        onClick={() => updateQty(item.id, -1)}
                        disabled={item.qty <= 1}
                        className="w-8 h-8 flex items-center justify-center text-neutral-700 hover:bg-neutral-100 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer font-semibold"
                      >
                        −
                      </button>
                      <span className="w-9 text-center text-sm font-semibold text-[#1E1E1E]">
                        {item.qty}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateQty(item.id, 1)}
                        disabled={item.qty >= item.stock}
                        className="w-8 h-8 flex items-center justify-center text-neutral-700 hover:bg-neutral-100 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer font-semibold"
                      >
                        +
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => removeItem(item.id)}
                      className="text-xs font-medium text-red-600 hover:underline cursor-pointer"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <form
              onSubmit={handleCheckout}
              className="bg-white border border-neutral-200 rounded-xl p-6 space-y-5"
            >
              <h2 className="text-base font-bold text-[#1E1E1E]">
                Order Summary
              </h2>

              {isLoggedIn && (
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-600 mb-1.5">
                    Customer Name
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Enter your name"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-white border border-neutral-300 rounded-lg text-sm text-[#1E1E1E] placeholder:text-neutral-400 focus:outline-none focus:border-[#00704A] focus:ring-1 focus:ring-[#00704A] transition"
                  />
                </div>
              )}

              <div className="border-t border-neutral-100 pt-4 space-y-2 text-sm">
                <div className="flex justify-between text-neutral-500">
                  <span>Total Items</span>
                  <span>{totalItems}</span>
                </div>
                <div className="flex justify-between text-base font-bold text-[#1E1E1E] pt-1">
                  <span>Total Price</span>
                  <span>{formatRupiah(totalPrice)}</span>
                </div>
              </div>

              {isLoggedIn ? (
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full bg-[#00704A] hover:bg-[#005C3C] disabled:bg-neutral-400 text-white font-semibold py-2.5 rounded-lg text-sm transition cursor-pointer disabled:cursor-not-allowed"
                >
                  {submitting ? 'Placing Order...' : 'Place Order'}
                </button>
              ) : (
                <Link
                  to="/login"
                  className="block text-center w-full bg-[#1E1E1E] hover:bg-neutral-800 text-white font-semibold py-2.5 rounded-lg text-sm transition"
                >
                  Login to Checkout
                </Link>
              )}
            </form>
          </div>
        )}
      </main>
    </div>
  );
}