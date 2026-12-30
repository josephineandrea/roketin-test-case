import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';

export default function DashboardPage() {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchSummary = async () => {
      setLoading(true);
      try {
        const res = await api.get('/admin/summary');
        const payload = res.data?.data ?? res.data;
        if (!payload || typeof payload !== 'object' || !('total_products' in payload)) {
          setError('Unexpected response from server.');
          setSummary(null);
        } else {
          setSummary({
            total_products: payload.total_products ?? 0,
            total_categories: payload.total_categories ?? 0,
            total_orders: payload.total_orders ?? 0,
            pending_orders: payload.pending_orders ?? 0,
            total_revenue: payload.total_revenue ?? 0,
            recent_orders: Array.isArray(payload.recent_orders) ? payload.recent_orders : [],
            low_stock_products: Array.isArray(payload.low_stock_products) ? payload.low_stock_products : [],
          });
        }
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load dashboard summary.');
      } finally {
        setLoading(false);
      }
    };
    fetchSummary();
  }, []);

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

  const statusBadge = (status) => {
    const s = (status || 'pending').toLowerCase();
    if (s === 'completed' || s === 'paid') {
      return 'bg-[#00704A]/10 text-[#00704A]';
    }
    if (s === 'shipped') return 'bg-blue-50 text-blue-700';
    if (s === 'cancelled') return 'bg-red-50 text-red-600';
    return 'bg-amber-50 text-amber-700';
  };

  return (
    <div className="max-w-6xl">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-[#1E1E1E] tracking-tight">
          Dashboard
        </h2>
        <p className="text-sm text-neutral-500 mt-1">
          Overview of your MiniShop store performance, orders, and inventory.
        </p>
      </div>

      {error && (
        <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">
          {error}
        </div>
      )}

      {loading ? (
        <p className="text-sm text-neutral-500 py-10">Loading dashboard...</p>
      ) : summary ? (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white border border-neutral-200 rounded-xl p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-neutral-400">
                Total Revenue
              </p>
              <p className="text-2xl font-bold text-[#00704A] mt-2">
                {formatRupiah(summary.total_revenue)}
              </p>
              <p className="text-xs text-neutral-400 mt-1">
                From all completed orders
              </p>
            </div>

            <div className="bg-white border border-neutral-200 rounded-xl p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-neutral-400">
                Total Orders
              </p>
              <p className="text-2xl font-bold text-[#1E1E1E] mt-2">
                {summary.total_orders}
              </p>
              <Link
                to="/admin/orders"
                className="text-xs text-[#00704A] font-medium hover:underline mt-1 inline-block"
              >
                View orders
              </Link>
            </div>

            <div className="bg-white border border-neutral-200 rounded-xl p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-neutral-400">
                Products
              </p>
              <p className="text-2xl font-bold text-[#1E1E1E] mt-2">
                {summary.total_products}
              </p>
              <Link
                to="/admin/products"
                className="text-xs text-[#00704A] font-medium hover:underline mt-1 inline-block"
              >
                Manage products
              </Link>
            </div>

            <div className="bg-white border border-neutral-200 rounded-xl p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-neutral-400">
                Categories
              </p>
              <p className="text-2xl font-bold text-[#1E1E1E] mt-2">
                {summary.total_categories}
              </p>
              <Link
                to="/admin/categories"
                className="text-xs text-[#00704A] font-medium hover:underline mt-1 inline-block"
              >
                Manage categories
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white border border-neutral-200 rounded-xl overflow-hidden">
              <div className="px-5 py-4 border-b border-neutral-200 flex items-center justify-between">
                <h3 className="text-sm font-bold text-[#1E1E1E]">
                  Recent Orders
                </h3>
                <Link
                  to="/admin/orders"
                  className="text-xs font-medium text-[#00704A] hover:underline"
                >
                  View all
                </Link>
              </div>
              {summary.recent_orders.length === 0 ? (
                <p className="text-sm text-neutral-400 px-5 py-8 text-center">
                  No orders yet.
                </p>
              ) : (
                <div className="divide-y divide-neutral-100">
                  {summary.recent_orders.map((order) => (
                    <div
                      key={order.id}
                      className="px-5 py-3.5 flex items-center justify-between text-sm"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-[#1E1E1E]">
                            #{order.id} · {order.customer_name}
                          </span>
                          <span
                            className={`text-[11px] font-medium px-2 py-0.5 rounded-full capitalize ${statusBadge(
                              order.status
                            )}`}
                          >
                            {order.status}
                          </span>
                        </div>
                        <p className="text-xs text-neutral-400 mt-0.5">
                          {formatDate(order.created_at)}
                        </p>
                      </div>
                      <span className="font-semibold text-[#1E1E1E]">
                        {formatRupiah(order.total)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="bg-white border border-neutral-200 rounded-xl overflow-hidden">
              <div className="px-5 py-4 border-b border-neutral-200 flex items-center justify-between">
                <h3 className="text-sm font-bold text-[#1E1E1E]">
                  Low Stock Alert (≤ 5)
                </h3>
                <Link
                  to="/admin/products"
                  className="text-xs font-medium text-[#00704A] hover:underline"
                >
                  Restock
                </Link>
              </div>
              {summary.low_stock_products.length === 0 ? (
                <p className="text-sm text-neutral-400 px-5 py-8 text-center">
                  All products have healthy stock levels.
                </p>
              ) : (
                <div className="divide-y divide-neutral-100">
                  {summary.low_stock_products.map((product) => (
                    <div
                      key={product.id}
                      className="px-5 py-3.5 flex items-center justify-between text-sm"
                    >
                      <div className="min-w-0">
                        <p className="font-medium text-[#1E1E1E] truncate">
                          {product.name}
                        </p>
                        <p className="text-xs text-neutral-400">
                          {product.category?.name ?? 'General'}
                        </p>
                      </div>
                      <span
                        className={`px-2.5 py-0.5 rounded text-xs font-semibold shrink-0 ${
                          product.stock === 0
                            ? 'bg-red-50 text-red-600'
                            : 'bg-amber-50 text-amber-700'
                        }`}
                      >
                        {product.stock === 0
                          ? 'Out of stock'
                          : `${product.stock} left`}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
