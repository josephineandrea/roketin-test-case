import { useEffect, useState } from 'react';
import api from '../../services/api';

export default function CategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [name, setName] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const fetchCategories = async () => {
    setLoading(true);
    try {
      const res = await api.get('/categories');
      setCategories(res.data.data ?? res.data);
    } catch (err) {
      setError('Failed to load categories.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;

    setSubmitting(true);
    setError('');

    try {
      if (editingId) {
        await api.put(`/categories/${editingId}`, { name });
      } else {
        await api.post('/categories', { name });
      }
      setName('');
      setEditingId(null);
      fetchCategories();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save category.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (category) => {
    setEditingId(category.id);
    setName(category.name);
    setError('');
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setName('');
    setError('');
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this category?')) return;

    try {
      await api.delete(`/categories/${id}`);
      fetchCategories();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete category.');
    }
  };

  return (
    <div className="w-full">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-[#1E1E1E] tracking-tight">
          Categories
        </h2>
        <p className="text-sm text-neutral-500 mt-1">
          Manage product categories for your store.
        </p>
      </div>

      {error && (
        <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">
          {error}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="bg-white border border-neutral-200 rounded-xl p-5 mb-6 flex flex-col sm:flex-row gap-3 items-stretch sm:items-end"
      >
        <div className="flex-1">
          <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-600 mb-1.5">
            {editingId ? 'Edit Category Name' : 'New Category Name'}
          </label>
          <input
            type="text"
            required
            placeholder="e.g. Coffee, Merchandise, Snacks"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full px-3.5 py-2.5 bg-white border border-neutral-300 rounded-lg text-sm text-[#1E1E1E] placeholder:text-neutral-400 focus:outline-none focus:border-[#00704A] focus:ring-1 focus:ring-[#00704A] transition"
          />
        </div>

        <div className="flex gap-2">
          <button
            type="submit"
            disabled={submitting}
            className="bg-[#00704A] hover:bg-[#005C3C] disabled:bg-neutral-400 text-white font-semibold px-5 py-2.5 rounded-lg text-sm transition cursor-pointer disabled:cursor-not-allowed"
          >
            {submitting ? 'Saving...' : editingId ? 'Update' : 'Add Category'}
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
        {loading ? (
          <p className="text-center text-sm text-neutral-500 py-10">
            Loading categories...
          </p>
        ) : categories.length === 0 ? (
          <p className="text-center text-sm text-neutral-500 py-10">
            No categories yet. Add one above.
          </p>
        ) : (
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-neutral-50 border-b border-neutral-200">
                <th className="py-3 px-5 text-xs font-semibold uppercase tracking-wider text-neutral-500 w-16">
                  No
                </th>
                <th className="py-3 px-5 text-xs font-semibold uppercase tracking-wider text-neutral-500">
                  Category Name
                </th>
                <th className="py-3 px-5 text-xs font-semibold uppercase tracking-wider text-neutral-500 w-36">
                  Products
                </th>
                <th className="py-3 px-5 text-xs font-semibold uppercase tracking-wider text-neutral-500 text-right w-40">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {categories.map((cat, index) => (
                <tr key={cat.id} className="hover:bg-neutral-50/70 transition">
                  <td className="py-3.5 px-5 text-sm text-neutral-500">
                    {index + 1}
                  </td>
                  <td className="py-3.5 px-5 text-sm font-medium text-[#1E1E1E]">
                    {cat.name}
                  </td>
                  <td className="py-3.5 px-5 text-sm">
                    <span className="inline-block px-2.5 py-0.5 rounded-full text-xs font-medium bg-neutral-100 text-neutral-700">
                      {cat.products_count ?? 0} product{(cat.products_count ?? 0) === 1 ? '' : 's'}
                    </span>
                  </td>
                  <td className="py-3.5 px-5 text-sm text-right space-x-3">
                    <button
                      onClick={() => handleEdit(cat)}
                      className="font-medium text-[#00704A] hover:underline cursor-pointer"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(cat.id)}
                      disabled={(cat.products_count ?? 0) > 0}
                      title={
                        (cat.products_count ?? 0) > 0
                          ? 'Cannot delete category with existing products'
                          : 'Delete category'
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
    </div>
  );
}