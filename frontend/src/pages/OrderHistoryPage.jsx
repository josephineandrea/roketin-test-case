import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import Navbar from '../components/Navbar';

export default function OrderHistoryPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState(null);
  const [error, setError] = useState('');

  const isLoggedIn = Boolean(localStorage.getItem('token'));

  const cartCount = (() => {
    try {
      const cart = JSON.parse(localStorage.getItem('cart')) || [];
      return cart.reduce((sum, item) => sum + item.qty, 0);
    } catch {
      return 0;
    }
  })();

  useEffect(() => {
    if (!isLoggedIn) {
      setLoading(false);
      return;
    }

    const fetchOrders = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await api.get('/orders');
        setOrders(res.data.data ?? res.data);
      } catch (err) {
        setError(
          err.response?.data?.message || 'Failed to load order history.'
        );
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, [isLoggedIn]);

  const formatRupiah = (num) =>
    new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0,
    }).format(num || 0);

  const formatDate = (dateStr) => {
    if (!dateStr) return '-';
    return new Date(dateStr).toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const statusBadge = (status) => {
    const s = (status || 'pending').toLowerCase();
    if (s === 'completed' || s === 'paid') {
      return 'bg-[#00704A]/10 text-[#00704A] border-[#00704A]/20';
    }
    if (s === 'shipped') {
      return 'bg-blue-50 text-blue-700 border-blue-200';
    }
    if (s === 'cancelled' || s === 'canceled') {
      return 'bg-red-50 text-red-600 border-red-200';
    }
    return 'bg-amber-50 text-amber-700 border-amber-200';
  };

  return (
    <div className="min-h-screen w-full bg-[#F7F7F7]">
      <Navbar cartCount={cartCount} />

      <main className="max-w-6xl mx-auto px-6 py-8">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-[#1E1E1E] tracking-tight">
            Order History
          </h1>
          <p className="text-sm text-neutral-500 mt-1">
            View your past orders, shipping details, and current status.
          </p>
        </div>

        {!isLoggedIn ? (
          <div className="bg-white border border-neutral-200 rounded-xl p-12 text-center">
            <p className="text-neutral-500 text-sm mb-4">
              Please login first to view your order history.
            </p>
            <Link
              to="/login"
              className="inline-block bg-[#00704A] hover:bg-[#005C3C] text-white font-semibold px-6 py-2.5 rounded-lg text-sm transition"
            >
              Login
            </Link>
          </div>
        ) : error ? (
          <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700">
            {error}
          </div>
        ) : loading ? (
          <p className="text-center text-sm text-neutral-500 py-16">
            Loading orders...
          </p>
        ) : orders.length === 0 ? (
          <div className="bg-white border border-neutral-200 rounded-xl p-12 text-center">
            <p className="text-neutral-500 text-sm mb-4">
              You haven&apos;t placed any orders yet.
            </p>
            <Link
              to="/"
              className="inline-block bg-[#00704A] hover:bg-[#005C3C] text-white font-semibold px-6 py-2.5 rounded-lg text-sm transition"
            >
              Browse Catalog
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => {
              const isOpen = expandedId === order.id;
              const items =
                order.order_details ?? order.items ?? order.order_items ?? [];
              const totalPrice =
                order.total_price ??
                order.total ??
                items.reduce(
                  (sum, it) =>
                    sum + (it.price ?? 0) * (it.quantity ?? it.qty ?? 1),
                  0
                );

              return (
                <div
                  key={order.id}
                  className="bg-white border border-neutral-200 rounded-xl overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => setExpandedId(isOpen ? null : order.id)}
                    className="w-full px-5 py-4 flex flex-wrap items-center justify-between gap-4 hover:bg-neutral-50 transition cursor-pointer text-left"
                  >
                    <div>
                      <div className="flex items-center gap-2.5">
                        <span className="text-sm font-bold text-[#1E1E1E]">
                          Order #{order.id}
                        </span>
                        <span
                          className={`text-[11px] font-semibold uppercase tracking-wider px-2.5 py-0.5 rounded-full border ${statusBadge(
                            order.status
                          )}`}
                        >
                          {order.status || 'pending'}
                        </span>
                      </div>
                      <p className="text-xs text-neutral-400 mt-1">
                        {formatDate(order.created_at)}
                        {order.customer_name ? ` · ${order.customer_name}` : ''}
                        {items.length > 0 ? ` · ${items.length} item(s)` : ''}
                      </p>
                    </div>

                    <div className="flex items-center gap-4">
                      <span className="text-base font-bold text-[#1E1E1E]">
                        {formatRupiah(totalPrice)}
                      </span>
                      <span className="text-xs font-medium text-[#00704A]">
                        {isOpen ? 'Hide' : 'Details'}
                      </span>
                    </div>
                  </button>

                  {isOpen && (
                    <div className="border-t border-neutral-100 bg-[#FAFAFA] px-5 py-4 space-y-4">
                      {(order.customer_phone || order.shipping_address) && (
                        <div className="bg-white border border-neutral-200 rounded-lg p-3.5 text-sm space-y-1">
                          <div className="text-[11px] font-semibold uppercase tracking-wider text-neutral-400">
                            Shipping Information
                          </div>
                          <p className="font-medium text-[#1E1E1E]">
                            {order.customer_name}
                            {order.customer_phone
                              ? ` · ${order.customer_phone}`
                              : ''}
                          </p>
                          <p className="text-neutral-600 whitespace-pre-line">
                            {order.shipping_address || '-'}
                          </p>
                        </div>
                      )}

                      <div className="space-y-2">
                        <div className="text-[11px] font-semibold uppercase tracking-wider text-neutral-400">
                          Ordered Items
                        </div>
                        {items.length === 0 ? (
                          <p className="text-xs text-neutral-400">
                            No item details available.
                          </p>
                        ) : (
                          items.map((item, idx) => {
                            const qty = item.quantity ?? item.qty ?? 1;
                            const unitPrice =
                              item.price ?? item.product?.price ?? 0;
                            const subtotal = item.subtotal ?? unitPrice * qty;
                            return (
                              <div
                                key={item.id ?? idx}
                                className="flex items-center justify-between gap-3 bg-white border border-neutral-200 rounded-lg px-3.5 py-2.5 text-sm"
                              >
                                <div className="flex items-center gap-3 min-w-0">
                                  <img
                                    src={
                                      item.product?.image ||
                                      'https://placehold.co/64x64/png?text=No+Img'
                                    }
                                    alt={item.product?.name || 'Product'}
                                    className="w-10 h-10 rounded-md object-cover bg-neutral-100 border border-neutral-200 shrink-0"
                                  />
                                  <div className="min-w-0">
                                    <p className="font-medium text-[#1E1E1E] truncate">
                                      {item.product?.name ??
                                        item.product_name ??
                                        `Product #${item.product_id}`}
                                    </p>
                                    <p className="text-xs text-neutral-400">
                                      {formatRupiah(unitPrice)} × {qty}
                                    </p>
                                  </div>
                                </div>
                                <span className="font-semibold text-[#1E1E1E] shrink-0">
                                  {formatRupiah(subtotal)}
                                </span>
                              </div>
                            );
                          })
                        )}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
