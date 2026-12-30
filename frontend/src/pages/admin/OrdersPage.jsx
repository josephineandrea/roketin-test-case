import { Fragment, useEffect, useState } from 'react';
import api from '../../services/api';

export default function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [expandedId, setExpandedId] = useState(null);
  const [search, setSearch] = useState('');

  const fetchOrders = async (searchVal = search) => {
    setLoading(true);
    setError('');
    try {
      const params = {};
      if (searchVal.trim()) params.search = searchVal.trim();
      const res = await api.get('/orders', { params });
      setOrders(res.data.data ?? res.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load orders.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const t = setTimeout(() => {
      fetchOrders(search);
    }, 200);
    return () => clearTimeout(t);
  }, [search]);

  const toggleExpand = (id) => {
    setExpandedId((prev) => (prev === id ? null : id));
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

  return (
    <div className="max-w-6xl">
      <div className="mb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-[#1E1E1E] tracking-tight">
            Orders
          </h2>
          <p className="text-sm text-neutral-500 mt-1">
            Inspect customer orders, shipping addresses, and purchased items.
          </p>
        </div>

        <input
          type="text"
          placeholder="Search ID, name, phone, address..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full sm:w-72 px-3.5 py-2 bg-white border border-neutral-300 rounded-lg text-sm text-[#1E1E1E] placeholder:text-neutral-400 focus:outline-none focus:border-[#00704A] focus:ring-1 focus:ring-[#00704A]"
        />
      </div>

      {error && (
        <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="bg-white border border-neutral-200 rounded-xl overflow-x-auto">
        {loading ? (
          <p className="text-center text-sm text-neutral-500 py-10">
            Loading orders...
          </p>
        ) : orders.length === 0 ? (
          <p className="text-center text-sm text-neutral-500 py-10">
            No orders found.
          </p>
        ) : (
          <table className="w-full text-left border-collapse min-w-[780px]">
            <thead>
              <tr className="bg-neutral-50 border-b border-neutral-200">
                <th className="py-3 px-5 text-xs font-semibold uppercase tracking-wider text-neutral-500 w-24">
                  Order ID
                </th>
                <th className="py-3 px-5 text-xs font-semibold uppercase tracking-wider text-neutral-500">
                  Customer
                </th>
                <th className="py-3 px-5 text-xs font-semibold uppercase tracking-wider text-neutral-500">
                  Date
                </th>
                <th className="py-3 px-5 text-xs font-semibold uppercase tracking-wider text-neutral-500">
                  Items
                </th>
                <th className="py-3 px-5 text-xs font-semibold uppercase tracking-wider text-neutral-500">
                  Total
                </th>
                <th className="py-3 px-5 text-xs font-semibold uppercase tracking-wider text-neutral-500">
                  Status
                </th>
                <th className="py-3 px-5 text-xs font-semibold uppercase tracking-wider text-neutral-500 text-right w-28">
                  Details
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {orders.map((order) => {
                const items =
                  order.order_details ?? order.items ?? order.order_items ?? [];
                const isExpanded = expandedId === order.id;

                return (
                  <Fragment key={order.id}>
                    <tr className="hover:bg-neutral-50/70 transition">
                      <td className="py-3.5 px-5 text-sm font-semibold text-neutral-700">
                        #{order.id}
                      </td>
                      <td className="py-3.5 px-5">
                        <div className="text-sm font-medium text-[#1E1E1E]">
                          {order.customer_name ?? 'Guest'}
                        </div>
                        {order.customer_phone && (
                          <div className="text-xs text-neutral-400">
                            {order.customer_phone}
                          </div>
                        )}
                      </td>
                      <td className="py-3.5 px-5 text-sm text-neutral-500">
                        {formatDate(order.created_at)}
                      </td>
                      <td className="py-3.5 px-5 text-sm text-neutral-600">
                        {items.reduce(
                          (sum, it) => sum + (it.quantity ?? it.qty ?? 1),
                          0
                        )}{' '}
                        pcs
                      </td>
                      <td className="py-3.5 px-5 text-sm font-semibold text-[#1E1E1E]">
                        {formatRupiah(order.total_price ?? order.total)}
                      </td>
                      <td className="py-3.5 px-5 text-sm">
                        <span className="inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#00704A]/10 text-[#00704A] border border-[#00704A]/20 capitalize">
                          {order.status ?? 'completed'}
                        </span>
                      </td>
                      <td className="py-3.5 px-5 text-sm text-right">
                        <button
                          onClick={() => toggleExpand(order.id)}
                          className="font-medium text-[#00704A] hover:underline cursor-pointer"
                        >
                          {isExpanded ? 'Hide' : 'View'}
                        </button>
                      </td>
                    </tr>

                    {isExpanded && (
                      <tr className="bg-neutral-50/80">
                        <td colSpan="7" className="px-5 py-4 space-y-4">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-white border border-neutral-200 rounded-lg p-4 text-sm">
                            <div>
                              <div className="text-[11px] font-semibold uppercase tracking-wider text-neutral-400 mb-1">
                                Customer Account
                              </div>
                              <p className="font-medium text-[#1E1E1E]">
                                {order.customer_name}
                              </p>
                              {order.user?.email && (
                                <p className="text-xs text-neutral-500">
                                  {order.user.email}
                                </p>
                              )}
                              <p className="text-xs text-neutral-500">
                                Phone: {order.customer_phone || '-'}
                              </p>
                            </div>
                            <div>
                              <div className="text-[11px] font-semibold uppercase tracking-wider text-neutral-400 mb-1">
                                Shipping Address
                              </div>
                              <p className="text-neutral-700 whitespace-pre-line">
                                {order.shipping_address || 'No shipping address provided.'}
                              </p>
                            </div>
                          </div>

                          {items.length === 0 ? (
                            <p className="text-xs text-neutral-500">
                              No item details available.
                            </p>
                          ) : (
                            <div className="space-y-2">
                              <div className="text-[11px] font-semibold uppercase tracking-wider text-neutral-500">
                                Ordered Items
                              </div>
                              {items.map((item, idx) => {
                                const qty = item.quantity ?? item.qty ?? 1;
                                const price =
                                  item.price ?? item.product?.price ?? 0;
                                const subtotal = item.subtotal ?? price * qty;
                                return (
                                  <div
                                    key={item.id ?? idx}
                                    className="flex items-center justify-between text-sm bg-white border border-neutral-200 rounded-lg px-4 py-2.5 gap-3"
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
                                          {formatRupiah(price)} × {qty}
                                        </p>
                                      </div>
                                    </div>
                                    <span className="font-semibold text-[#1E1E1E] shrink-0">
                                      {formatRupiah(subtotal)}
                                    </span>
                                  </div>
                                );
                              })}
                            </div>
                          )}
                        </td>
                      </tr>
                    )}
                  </Fragment>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
