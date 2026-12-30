import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import Navbar from '../components/Navbar';
import ProductCard from '../components/ProductCard';

export default function CatalogPage() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [modalQty, setModalQty] = useState(1);
  const [notice, setNotice] = useState(null);
  const [cart, setCart] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('cart')) || [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const catRes = await api.get('/categories');
        setCategories(catRes.data.data ?? catRes.data);
      } catch (err) {
        console.error('Failed to load categories:', err);
      }
    };
    fetchCategories();
  }, []);

  useEffect(() => {
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const params = {};
        if (search.trim()) params.search = search.trim();
        if (selectedCategory !== 'all') params.category_id = selectedCategory;

        const prodRes = await api.get('/products', { params });
        setProducts(prodRes.data.data ?? prodRes.data);
      } catch (err) {
        console.error('Failed to load catalog:', err);
      } finally {
        setLoading(false);
      }
    }, 200);

    return () => clearTimeout(timer);
  }, [search, selectedCategory]);

  useEffect(() => {
    if (!notice) return;
    const t = setTimeout(() => setNotice(null), 3500);
    return () => clearTimeout(t);
  }, [notice]);

  const handleOpenModal = (product) => {
    setSelectedProduct(product);
    setModalQty(1);
  };

  const addToCart = (product, amount = 1) => {
    if (!localStorage.getItem('token')) {
      setNotice({
        type: 'auth',
        message: 'Please sign in first to add items to your cart.',
      });
      return;
    }

    setCart((prev) => {
      const existing = prev.find((item) => item.id === product.id);
      let updated;
      if (existing) {
        const nextQty = Math.min(existing.qty + amount, product.stock);
        updated = prev.map((item) =>
          item.id === product.id
            ? { ...item, ...product, qty: nextQty }
            : item
        );
      } else {
        updated = [
          ...prev,
          { ...product, qty: Math.min(amount, product.stock) },
        ];
      }
      localStorage.setItem('cart', JSON.stringify(updated));
      return updated;
    });

    setNotice({
      type: 'success',
      message: `${product.name} added to cart.`,
    });
  };

  const totalCartItems = cart.reduce((sum, item) => sum + item.qty, 0);

  const formatRupiah = (num) =>
    new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0,
    }).format(num || 0);

  return (
    <div className="min-h-screen w-full bg-[#F7F7F7]">
      <Navbar cartCount={totalCartItems} />

      {notice && (
        <div className="fixed bottom-5 right-5 z-50 max-w-sm bg-[#1E1E1E] text-white px-4 py-3 rounded-xl shadow-lg flex items-center gap-3 text-sm">
          <span className="flex-1">{notice.message}</span>
          {notice.type === 'auth' ? (
            <Link
              to="/login"
              className="px-3 py-1 rounded-lg bg-[#00704A] hover:bg-[#005C3C] text-white text-xs font-semibold shrink-0 transition"
            >
              Login
            </Link>
          ) : (
            <Link
              to="/cart"
              className="px-3 py-1 rounded-lg bg-[#00704A] hover:bg-[#005C3C] text-white text-xs font-semibold shrink-0 transition"
            >
              View Cart
            </Link>
          )}
        </div>
      )}

      <main className="max-w-7xl mx-auto px-6 py-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            <button
              onClick={() => setSelectedCategory('all')}
              className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition cursor-pointer ${
                selectedCategory === 'all'
                  ? 'bg-[#1E1E1E] text-white'
                  : 'bg-white border border-neutral-300 text-neutral-700 hover:border-[#00704A]'
              }`}
            >
              All
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(String(cat.id))}
                className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition cursor-pointer ${
                  selectedCategory === String(cat.id)
                    ? 'bg-[#1E1E1E] text-white'
                    : 'bg-white border border-neutral-300 text-neutral-700 hover:border-[#00704A]'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>

          <input
            type="text"
            placeholder="Search products..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full md:w-72 px-4 py-2 bg-white border border-neutral-300 rounded-full text-sm text-[#1E1E1E] placeholder:text-neutral-400 focus:outline-none focus:border-[#00704A] focus:ring-1 focus:ring-[#00704A] transition"
          />
        </div>

        {loading ? (
          <p className="text-center text-sm text-neutral-500 py-16">
            Loading products...
          </p>
        ) : products.length === 0 ? (
          <p className="text-center text-sm text-neutral-500 py-16">
            No products found.
          </p>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            {products.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onAddToCart={(p) => addToCart(p, 1)}
                onSelect={handleOpenModal}
              />
            ))}
          </div>
        )}
      </main>

      {selectedProduct && (
        <div
          onClick={() => setSelectedProduct(null)}
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl max-w-2xl w-full overflow-hidden shadow-xl grid grid-cols-1 md:grid-cols-2 relative"
          >
            <button
              onClick={() => setSelectedProduct(null)}
              className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/90 hover:bg-neutral-100 border border-neutral-200 text-neutral-600 flex items-center justify-center text-sm font-bold cursor-pointer z-10"
            >
              ✕
            </button>

            <div className="aspect-square md:aspect-auto md:h-full bg-neutral-100">
              <img
                src={
                  selectedProduct.image ||
                  'https://placehold.co/500x500/png?text=No+Image'
                }
                alt={selectedProduct.name}
                className="w-full h-full object-cover"
              />
            </div>

            <div className="p-6 flex flex-col justify-between">
              <div>
                <span className="inline-block text-xs font-semibold uppercase tracking-wider text-[#00704A] mb-2">
                  {selectedProduct.category?.name ?? 'General'}
                </span>
                <h2 className="text-xl font-bold text-[#1E1E1E] leading-snug">
                  {selectedProduct.name}
                </h2>
                <p className="text-2xl font-bold text-[#1E1E1E] mt-3">
                  {formatRupiah(selectedProduct.price)}
                </p>

                <p className="text-xs font-medium text-neutral-500 mt-2">
                  Stock available:{' '}
                  <span
                    className={
                      selectedProduct.stock > 0
                        ? 'text-[#00704A]'
                        : 'text-red-600'
                    }
                  >
                    {selectedProduct.stock > 0
                      ? selectedProduct.stock
                      : 'Out of stock'}
                  </span>
                </p>

                <div className="border-t border-neutral-100 mt-4 pt-4">
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-neutral-400 mb-1.5">
                    Description
                  </h4>
                  <p className="text-sm text-neutral-600 leading-relaxed">
                    {selectedProduct.description || 'No description available.'}
                  </p>
                </div>
              </div>

              <div className="mt-6 space-y-3">
                {selectedProduct.stock > 0 && (
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-neutral-600">
                      Quantity
                    </span>
                    <div className="flex items-center border border-neutral-300 rounded-lg overflow-hidden">
                      <button
                        type="button"
                        onClick={() => setModalQty((q) => Math.max(1, q - 1))}
                        disabled={modalQty <= 1}
                        className="w-9 h-9 flex items-center justify-center text-neutral-700 hover:bg-neutral-100 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer font-semibold"
                      >
                        −
                      </button>
                      <input
                        type="number"
                        min="1"
                        max={selectedProduct.stock}
                        value={modalQty}
                        onChange={(e) => {
                          const val = Number(e.target.value);
                          if (val >= 1 && val <= selectedProduct.stock) {
                            setModalQty(val);
                          }
                        }}
                        className="w-12 h-9 text-center text-sm font-semibold text-[#1E1E1E] focus:outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setModalQty((q) =>
                            Math.min(selectedProduct.stock, q + 1)
                          )
                        }
                        disabled={modalQty >= selectedProduct.stock}
                        className="w-9 h-9 flex items-center justify-center text-neutral-700 hover:bg-neutral-100 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer font-semibold"
                      >
                        +
                      </button>
                    </div>
                  </div>
                )}

                <button
                  onClick={() => {
                    addToCart(selectedProduct, modalQty);
                    setSelectedProduct(null);
                  }}
                  disabled={selectedProduct.stock <= 0}
                  className="w-full bg-[#00704A] hover:bg-[#005C3C] disabled:bg-neutral-300 text-white font-semibold py-2.5 rounded-lg text-sm transition cursor-pointer disabled:cursor-not-allowed"
                >
                  {selectedProduct.stock > 0
                    ? `+ Add to Cart · ${formatRupiah(
                        selectedProduct.price * modalQty
                      )}`
                    : 'Out of Stock'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
