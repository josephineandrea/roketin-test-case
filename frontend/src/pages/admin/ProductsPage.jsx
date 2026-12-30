import { useEffect, useState } from 'react';
import api from '../../services/api';

const initialForm = {
  category_id: '',
  name: '',
  price: '',
  stock: '',
  image: '',
  description: '',
};

const ITEMS_PER_PAGE = 10;

export default function ProductsPage() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [search, setSearch] = useState('');
  const [filterCategory, setFilterCategory] = useState('');

  const fetchData = async () => {
    setLoading(true);
    try {
      const [prodRes, catRes] = await Promise.all([
        api.get('/products'),
        api.get('/categories'),
      ]);
      setProducts(prodRes.data.data ?? prodRes.data);
      setCategories(catRes.data.data ?? catRes.data);
    } catch (err) {
      setError('Failed to load products or categories.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const filteredProducts = products.filter((p) => {
    const matchSearch = p.name.toLowerCase().includes(search.toLowerCase());
    const matchCategory =
      !filterCategory ||
      String(p.category_id ?? p.category?.id) === String(filterCategory);
    return matchSearch && matchCategory;
  });

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / ITEMS_PER_PAGE));
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const paginatedProducts = filteredProducts.slice(startIndex, startIndex + ITEMS_PER_PAGE);

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [filteredProducts.length, currentPage, totalPages]);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');

    const payload = {
      ...form,
      category_id: Number(form.category_id),
      price: Number(form.price),
      stock: Number(form.stock),
    };

    try {
      if (editingId) {
        await api.put(`/products/${editingId}`, payload);
      } else {
        await api.post('/products', payload);
      }
      setForm(initialForm);
      setEditingId(null);
      fetchData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save product.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (product) => {
    setEditingId(product.id);
    setForm({
      category_id: product.category_id ?? product.category?.id ?? '',
      name: product.name ?? '',
      price: product.price ?? '',
      stock: product.stock ?? '',
      image: product.image ?? '',
      description: product.description ?? '',
    });
    setError('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setForm(initialForm);
    setError('');
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this product?')) return;

    try {
      await api.delete(`/products/${id}`);
      fetchData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete product.');
    }
  };

  const formatRupiah = (num) =>
    new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0,
    }).format(num);

  return (
    <div className="max-w-6xl">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-[#1E1E1E] tracking-tight">
          Products
        </h2>
        <p className="text-sm text-neutral-500 mt-1">
          Add, edit, or remove products in your catalog.
        </p>
      </div>

      {error && (
        <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">
          {error}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="bg-white border border-neutral-200 rounded-xl p-6 mb-6 space-y-4"
      >
        <div className="text-sm font-semibold text-[#1E1E1E]">
          {editingId ? 'Edit Product' : 'Add New Product'}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="lg:col-span-2">
            <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-600 mb-1.5">
              Product Name
            </label>
            <input
              type="text"
              name="name"
              required
              placeholder="e.g. Caramel Macchiato"
              value={form.name}
              onChange={handleChange}
              className="w-full px-3.5 py-2.5 bg-white border border-neutral-300 rounded-lg text-sm text-[#1E1E1E] placeholder:text-neutral-400 focus:outline-none focus:border-[#00704A] focus:ring-1 focus:ring-[#00704A] transition"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-600 mb-1.5">
              Category
            </label>
            <select
              name="category_id"
              required
              value={form.category_id}
              onChange={handleChange}
              className="w-full px-3.5 py-2.5 bg-white border border-neutral-300 rounded-lg text-sm text-[#1E1E1E] focus:outline-none focus:border-[#00704A] focus:ring-1 focus:ring-[#00704A] transition"
            >
              <option value="">Select category</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-600 mb-1.5">
              Stock
            </label>
            <input
              type="number"
              name="stock"
              required
              min="0"
              placeholder="0"
              value={form.stock}
              onChange={handleChange}
              className="w-full px-3.5 py-2.5 bg-white border border-neutral-300 rounded-lg text-sm text-[#1E1E1E] placeholder:text-neutral-400 focus:outline-none focus:border-[#00704A] focus:ring-1 focus:ring-[#00704A] transition"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-600 mb-1.5">
              Price (IDR)
            </label>
            <input
              type="number"
              name="price"
              required
              min="0"
              placeholder="e.g. 45000"
              value={form.price}
              onChange={handleChange}
              className="w-full px-3.5 py-2.5 bg-white border border-neutral-300 rounded-lg text-sm text-[#1E1E1E] placeholder:text-neutral-400 focus:outline-none focus:border-[#00704A] focus:ring-1 focus:ring-[#00704A] transition"
            />
          </div>

          <div className="lg:col-span-3">
            <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-600 mb-1.5">
              Image URL (optional)
            </label>
            <div className="flex items-center gap-3">
              <input
                type="url"
                name="image"
                placeholder="https://example.com/image.jpg"
                value={form.image}
                onChange={handleChange}
                className="flex-1 px-3.5 py-2.5 bg-white border border-neutral-300 rounded-lg text-sm text-[#1E1E1E] placeholder:text-neutral-400 focus:outline-none focus:border-[#00704A] focus:ring-1 focus:ring-[#00704A] transition"
              />
              {form.image && (
                <img
                  src={form.image}
                  alt="Preview"
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                  }}
                  onLoad={(e) => {
                    e.currentTarget.style.display = 'block';
                  }}
                  className="w-10 h-10 rounded-lg object-cover border border-neutral-200 bg-neutral-100 shrink-0"
                />
              )}
            </div>
          </div>

          <div className="sm:col-span-2 lg:col-span-4">
            <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-600 mb-1.5">
              Description (optional)
            </label>
            <textarea
              name="description"
              rows="2"
              placeholder="Short description of the product..."
              value={form.description}
              onChange={handleChange}
              className="w-full px-3.5 py-2.5 bg-white border border-neutral-300 rounded-lg text-sm text-[#1E1E1E] placeholder:text-neutral-400 focus:outline-none focus:border-[#00704A] focus:ring-1 focus:ring-[#00704A] transition"
            />
          </div>
        </div>

        <div className="flex gap-2 pt-1">
          <button
            type="submit"
            disabled={submitting}
            className="bg-[#00704A] hover:bg-[#005C3C] disabled:bg-neutral-400 text-white font-semibold px-5 py-2.5 rounded-lg text-sm transition cursor-pointer disabled:cursor-not-allowed"
          >
            {submitting ? 'Saving...' : editingId ? 'Update Product' : 'Add Product'}
          </button>

          {editingId && (
            <button
              type="button"
              onClick={handleCancelEdit}
              className="border border-neutral-300 hover:bg-neutral-100 text-neutral-700 font-medium px-4 py-2.5 rounded-lg text-sm transition cursor-pointer"
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      <div className="bg-white border border-neutral-200 rounded-xl overflow-hidden">
        <div className="px-5 py-3.5 border-b border-neutral-200 bg-neutral-50/50 flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
          <input
            type="text"
            placeholder="Search products by name..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full sm:w-64 px-3.5 py-2 bg-white border border-neutral-300 rounded-lg text-sm text-[#1E1E1E] placeholder:text-neutral-400 focus:outline-none focus:border-[#00704A] focus:ring-1 focus:ring-[#00704A]"
          />
          <select
            value={filterCategory}
            onChange={(e) => {
              setFilterCategory(e.target.value);
              setCurrentPage(1);
            }}
            className="px-3.5 py-2 bg-white border border-neutral-300 rounded-lg text-sm text-[#1E1E1E] focus:outline-none focus:border-[#00704A] focus:ring-1 focus:ring-[#00704A]"
          >
            <option value="">All Categories</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>

        <div className="overflow-x-auto">
          {loading ? (
            <p className="text-center text-sm text-neutral-500 py-10">
              Loading products...
            </p>
          ) : filteredProducts.length === 0 ? (
            <p className="text-center text-sm text-neutral-500 py-10">
              No products found.
            </p>
          ) : (
            <table className="w-full text-left border-collapse min-w-[700px]">
              <thead>
                <tr className="bg-neutral-50 border-b border-neutral-200">
                  <th className="py-3 px-5 text-xs font-semibold uppercase tracking-wider text-neutral-500">
                    Product
                  </th>
                  <th className="py-3 px-5 text-xs font-semibold uppercase tracking-wider text-neutral-500">
                    Category
                  </th>
                  <th className="py-3 px-5 text-xs font-semibold uppercase tracking-wider text-neutral-500">
                    Price
                  </th>
                  <th className="py-3 px-5 text-xs font-semibold uppercase tracking-wider text-neutral-500">
                    Stock
                  </th>
                  <th className="py-3 px-5 text-xs font-semibold uppercase tracking-wider text-neutral-500 text-right w-36">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {paginatedProducts.map((product) => (
                  <tr key={product.id} className="hover:bg-neutral-50/70 transition">
                    <td className="py-3.5 px-5">
                      <div className="flex items-center gap-3">
                        <img
                          src={
                            product.image ||
                            'https://placehold.co/80x80/png?text=No+Img'
                          }
                          alt={product.name}
                          className="w-10 h-10 rounded-lg object-cover bg-neutral-100 border border-neutral-200 shrink-0"
                        />
                        <div>
                          <div className="text-sm font-medium text-[#1E1E1E]">
                            {product.name}
                          </div>
                          {product.description && (
                            <div className="text-xs text-neutral-400 line-clamp-1 max-w-xs">
                              {product.description}
                            </div>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-5 text-sm text-neutral-600">
                      {product.category?.name ?? '-'}
                    </td>
                    <td className="py-3.5 px-5 text-sm font-medium text-[#1E1E1E]">
                      {formatRupiah(product.price)}
                    </td>
                    <td className="py-3.5 px-5 text-sm">
                      <span
                        className={`inline-block px-2 py-0.5 rounded text-xs font-medium ${
                          product.stock > 0
                            ? 'bg-emerald-50 text-[#00704A]'
                            : 'bg-red-50 text-red-600'
                        }`}
                      >
                        {product.stock > 0 ? product.stock : 'Out of stock'}
                      </span>
                    </td>
                    <td className="py-3.5 px-5 text-sm text-right space-x-3">
                      <button
                        onClick={() => handleEdit(product)}
                        className="font-medium text-[#00704A] hover:underline cursor-pointer"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(product.id)}
                        disabled={(product.order_details_count ?? 0) > 0}
                        title={
                          (product.order_details_count ?? 0) > 0
                            ? 'Cannot delete product with existing orders'
                            : 'Delete product'
                        }
                        className="font-medium text-red-600 hover:underline cursor-pointer disabled:text-neutral-300 disabled:no-underline disabled:cursor-not-allowed"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {!loading && filteredProducts.length > 0 && (
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-5 py-3.5 border-t border-neutral-200 bg-neutral-50/50 text-sm">
            <span className="text-neutral-500">
              Showing <span className="font-medium text-[#1E1E1E]">{startIndex + 1}</span>–
              <span className="font-medium text-[#1E1E1E]">
                {Math.min(startIndex + ITEMS_PER_PAGE, filteredProducts.length)}
              </span>{' '}
              of <span className="font-medium text-[#1E1E1E]">{filteredProducts.length}</span> products
            </span>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="px-3 py-1.5 rounded-lg border border-neutral-300 bg-white text-neutral-700 font-medium hover:bg-neutral-100 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition"
              >
                Previous
              </button>

              <span className="px-2 text-neutral-600 font-medium">
                Page {currentPage} of {totalPages}
              </span>

              <button
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
                className="px-3 py-1.5 rounded-lg border border-neutral-300 bg-white text-neutral-700 font-medium hover:bg-neutral-100 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}