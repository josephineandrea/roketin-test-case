import { useEffect, useState } from 'react';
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
  const [customerPhone, setCustomerPhone] = useState('');
  const [shippingAddress, setShippingAddress] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [stockNotice, setStockNotice] = useState('');
  const [completedOrder, setCompletedOrder] = useState(null);

  const saveCart = (updated) => {
    setCart(updated);
    localStorage.setItem('cart', JSON.stringify(updated));
  };

  // Sync latest stock & price from server so localStorage snapshot never goes stale
  useEffect(() => {
    if (cart.length === 0) return;
    let active = true;

    const syncStock = async () => {
      try {
        const res = await api.get('/products');
        const latestProducts = res.data.data ?? res.data;
        if (!active) return;

        let adjusted = false;
        const map = new Map(latestProducts.map((p) => [p.id, p]));
        const synced = cart
          .filter((item) => map.has(item.id))
          .map((item) => {
            const fresh = map.get(item.id);
            const nextQty =
              fresh.stock > 0 ? Math.min(item.qty, fresh.stock) : 0;
            if (nextQty !== item.qty || fresh.price !== item.price || fresh.stock !== item.stock) {
              adjusted = true;
            }
            return {
              ...item,
              name: fresh.name,
              price: fresh.price,
              stock: fresh.stock,
              image: fresh.image,
              category: fresh.category,
              qty: nextQty,
            };
          });

        if (adjusted) {
          saveCart(synced);
          setStockNotice(
            'Some cart items were updated to match the latest stock and price.'
          );
        }
      } catch {
        // Ignore sync errors silently; backend validates on checkout anyway
      }
    };

    syncStock();
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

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
  const hasOutOfStock = cart.some((item) => item.stock <= 0 || item.qty <= 0);

  const handleCheckout = async (e) => {
    e.preventDefault();
    if (cart.length === 0) return;

    if (!isLoggedIn) {
      navigate('/login');
      return;
    }

    if (hasOutOfStock) {
      setError('Please remove out-of-stock items before checking out.');
      return;
    }

    if (!customerPhone.trim() || !shippingAddress.trim()) {
      setError('Phone number and shipping address are required.');
      return;
    }

    setSubmitting(true);
    setError('');

    const payload = {
      customer_name: customerName.trim() || user?.name || 'Guest',
      customer_phone: customerPhone.trim(),
      shipping_address: shippingAddress.trim(),
      items: cart.map((item) => ({
        product_id: item.id,
        quantity: item.qty,
      })),
    };

    try {
      const res = await api.post('/orders', payload);
      const order = res.data.data ?? res.data;
      saveCart([]);
      setCompletedOrder(order);
    } catch (err) {
      const validationErrors = err.response?.data?.errors;
      const firstError = validationErrors
        ? Object.values(validationErrors).flat()[0]
        : null;
      setError(
        firstError ||
          err.response?.data?.message ||
          'Failed to place order. Please try again.'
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

  const formatDate = (dateStr) => {
    if (!dateStr) return '-';
    return new Date(dateStr).toLocaleString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (completedOrder) {
    const details =
      completedOrder.order_details ??
      completedOrder.items ??
      completedOrder.order_items ??
      [];

    return (
      <div className="min-h-screen w-full bg-[#F7F7F7]">
        <Navbar cartCount={0} />

        <main className="max-w-5xl mx-auto px-6 py-8">
          <div className="bg-white border border-neutral-200 rounded-2xl p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
            <div className="flex flex-col justify-between space-y-5">
              <div>
                <h1 className="text-2xl font-bold text-[#1E1E1E] tracking-tight">
                  Order Placed Successfully!
                </h1>
                <p className="text-sm text-neutral-500 mt-1">
                  Thank you for your order. Here is your order summary.
                </p>

                <div className="mt-5 grid grid-cols-2 gap-4 bg-neutral-50 border border-neutral-200 rounded-xl p-4 text-sm">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-neutral-400">
                      Order ID
                    </p>
                    <p className="font-bold text-[#1E1E1E] mt-0.5">
                      #{completedOrder.id}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-neutral-400">
                      Order Date
                    </p>
                    <p className="font-medium text-[#1E1E1E] mt-0.5">
                      {formatDate(completedOrder.created_at)}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-neutral-400">
                      Recipient
                    </p>
                    <p className="font-medium text-[#1E1E1E] mt-0.5">
                      {completedOrder.customer_name}
                    </p>
                    <p className="text-xs text-neutral-500">
                      {completedOrder.customer_phone}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-neutral-400">
                      Status
                    </p>
                    <span className="inline-block mt-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#00704A]/10 text-[#00704A] border border-[#00704A]/20 capitalize">
                      {completedOrder.status || 'completed'}
                    </span>
                  </div>
                  <div className="col-span-2">
                    <p className="text-xs font-semibold uppercase tracking-wider text-neutral-400">
                      Shipping Address
                    </p>
                    <p className="text-[#1E1E1E] mt-0.5 whitespace-pre-line">
                      {completedOrder.shipping_address || '-'}
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <Link
                  to="/orders"
                  className="flex-1 text-center bg-[#00704A] hover:bg-[#005C3C] text-white font-semibold py-2.5 rounded-lg text-sm transition"
                >
                  View Order History
                </Link>
                <Link
                  to="/"
                  className="flex-1 text-center border border-neutral-300 hover:bg-neutral-100 text-[#1E1E1E] font-semibold py-2.5 rounded-lg text-sm transition"
                >
                  Continue Shopping
                </Link>
              </div>
            </div>

            <div>
              <h2 className="text-xs font-semibold uppercase tracking-wider text-neutral-400 mb-3">
                Ordered Items
              </h2>
              <div className="divide-y divide-neutral-100 border border-neutral-200 rounded-xl overflow-hidden">
                <div className="max-h-72 overflow-y-auto divide-y divide-neutral-100">
                  {details.map((item, idx) => {
                    const qty = item.quantity ?? item.qty ?? 1;
                    const price = item.price ?? item.product?.price ?? 0;
                    const subtotal = item.subtotal ?? price * qty;
                    return (
                      <div
                        key={item.id ?? idx}
                        className="flex items-center justify-between px-4 py-3 text-sm bg-white gap-3"
                      >
                        <div className="min-w-0">
                          <p className="font-medium text-[#1E1E1E] truncate">
                            {item.product?.name ?? `Product #${item.product_id}`}
                          </p>
                          <p className="text-xs text-neutral-400">
                            {formatRupiah(price)} × {qty}
                          </p>
                        </div>
                        <span className="font-semibold text-[#1E1E1E] shrink-0">
                          {formatRupiah(subtotal)}
                        </span>
                      </div>
                    );
                  })}
                </div>
                <div className="flex items-center justify-between px-4 py-3.5 bg-neutral-50 text-base font-bold text-[#1E1E1E]">
                  <span>Total Payment</span>
                  <span className="text-[#00704A]">
                    {formatRupiah(completedOrder.total)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full bg-[#F7F7F7]">
      <Navbar cartCount={totalItems} />

      <main className="max-w-6xl mx-auto px-6 py-8">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-[#1E1E1E] tracking-tight">
            Shopping Cart
          </h1>
          <p className="text-sm text-neutral-500 mt-1">
            Review your items and fill in your shipping details to complete your order.
          </p>
        </div>

        {stockNotice && (
          <div className="mb-5 p-3 rounded-lg bg-amber-50 border border-amber-200 text-sm text-amber-800">
            {stockNotice}
          </div>
        )}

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
                      {item.category?.name ?? 'General'} ·{' '}
                      <span
                        className={
                          item.stock <= 0 ? 'text-red-600 font-medium' : ''
                        }
                      >
                        {item.stock > 0
                          ? `Stock: ${item.stock}`
                          : 'Out of stock'}
                      </span>
                    </p>
                    <p className="text-xs text-neutral-500 mt-1.5">
                      {formatRupiah(item.price)} / item
                    </p>
                    <p className="text-sm font-bold text-[#1E1E1E] mt-0.5">
                      Subtotal: {formatRupiah(item.price * item.qty)}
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
              className="bg-white border border-neutral-200 rounded-xl p-6 space-y-4"
            >
              <h2 className="text-base font-bold text-[#1E1E1E]">
                Order Summary
              </h2>

              {isLoggedIn && (
                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-600 mb-1.5">
                      Recipient Name
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Enter recipient name"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-white border border-neutral-300 rounded-lg text-sm text-[#1E1E1E] placeholder:text-neutral-400 focus:outline-none focus:border-[#00704A] focus:ring-1 focus:ring-[#00704A] transition"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-600 mb-1.5">
                      Phone Number
                    </label>
                    <input
                      type="tel"
                      required
                      placeholder="e.g. 081234567890"
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-white border border-neutral-300 rounded-lg text-sm text-[#1E1E1E] placeholder:text-neutral-400 focus:outline-none focus:border-[#00704A] focus:ring-1 focus:ring-[#00704A] transition"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-600 mb-1.5">
                      Shipping Address
                    </label>
                    <textarea
                      required
                      rows="3"
                      placeholder="Street, district, city, postal code..."
                      value={shippingAddress}
                      onChange={(e) => setShippingAddress(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-white border border-neutral-300 rounded-lg text-sm text-[#1E1E1E] placeholder:text-neutral-400 focus:outline-none focus:border-[#00704A] focus:ring-1 focus:ring-[#00704A] transition"
                    />
                  </div>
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
                  disabled={submitting || hasOutOfStock}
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
