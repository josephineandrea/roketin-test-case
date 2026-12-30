import { Fragment, useEffect, useState } from 'react';
import api from '../../services/api';

export default function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [expandedId, setExpandedId] = useState(null);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const res = await api.get('/orders');
      setOrders(res.data.data ?? res.data);
    } catch (err) {
      setError('Failed to load orders.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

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
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-[#1E1E1E] tracking-tight">
          Orders
        </h2>
        <p className="text-sm text-neutral-500 mt-1">
          View customer order history and purchased items.
        </p>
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
            No orders yet.
          </p>
        ) : (
          <table className="w-full text-left border-collapse min-w-[700px]">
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
                  Total
                </th>
                <th className="py-3 px-5 text-xs font-semibold uppercase tracking-wider text-neutral-500">
                  Status
                </th>
                <th className="py-3 px-5 text-xs font-semibold uppercase tracking-wider text-neutral-500 text-right w-32">
                  Details
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {orders.map((order) => {
                const items = order.items ?? order.order_items ?? [];
                const isExpanded = expandedId === order.id;

                return (
                  <Fragment key={order.id}>
                    <tr className="hover:bg-neutral-50/70 transition">
                      <td className="py-3.5 px-5 text-sm font-medium text-neutral-600">
                        #{order.id}
                      </td>
                      <td className="py-3.5 px-5 text-sm font-medium text-[#1E1E1E]">
                        {order.customer_name ?? 'Guest'}
                      </td>
                      <td className="py-3.5 px-5 text-sm text-neutral-500">
                        {formatDate(order.created_at)}
                      </td>
                      <td className="py-3.5 px-5 text-sm font-semibold text-[#1E1E1E]">
                        {formatRupiah(order.total_price ?? order.total)}
                      </td>
                      <td className="py-3.5 px-5 text-sm">
                        <span className="inline-block px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-50 text-[#00704A] capitalize">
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
                        <td colSpan="6" className="px-5 py-4">
                          {items.length === 0 ? (
                            <p className="text-xs text-neutral-500">
                              No item details available.
                            </p>
                          ) : (
                            <div className="space-y-2">
                              <div className="text-xs font-semibold uppercase tracking-wider text-neutral-500 mb-2">
                                Ordered Items
                              </div>
                              {items.map((item, idx) => (
                                <div
                                  key={item.id ?? idx}
                                  className="flex items-center justify-between text-sm bg-white border border-neutral-200 rounded-lg px-4 py-2.5"
                                >
                                  <div>
                                    <span className="font-medium text-[#1E1E1E]">
                                      {item.product?.name ?? item.product_name ?? `Product #${item.product_id}`}
                                    </span>
                                    <span className="text-neutral-400 ml-2">
                                      x{item.quantity ?? item.qty ?? 1}
                                    </span>
                                  </div>
                                  <span className="font-medium text-[#1E1E1E]">
                                    {formatRupiah(
                                      (item.price ?? 0) * (item.quantity ?? item.qty ?? 1)
                                    )}
                                  </span>
                                </div>
                              ))}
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