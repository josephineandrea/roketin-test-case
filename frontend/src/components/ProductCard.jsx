export default function ProductCard({ product, onAddToCart, onSelect }) {
  const formatRupiah = (num) =>
    new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0,
    }).format(num || 0);

  return (
    <div
      onClick={() => onSelect?.(product)}
      className="bg-white border border-neutral-200 rounded-xl overflow-hidden flex flex-col justify-between hover:shadow-md transition cursor-pointer"
    >
      <div>
        <div className="aspect-square bg-neutral-100 overflow-hidden">
          <img
            src={
              product.image ||
              'https://placehold.co/400x400/png?text=No+Image'
            }
            alt={product.name}
            className="w-full h-full object-cover"
          />
        </div>

        <div className="p-3.5">
          <h3 className="text-sm text-[#1E1E1E] line-clamp-2 min-h-[2.5rem] leading-snug">
            {product.name}
          </h3>
          <p className="text-base font-bold text-[#1E1E1E] mt-1.5">
            {formatRupiah(product.price)}
          </p>
          <div className="flex items-center justify-between text-xs text-neutral-500 mt-1.5">
            <span className="truncate">{product.category?.name ?? 'General'}</span>
            <span>Stock: {product.stock}</span>
          </div>
        </div>
      </div>

      <div className="p-3.5 pt-0">
        <button
          onClick={(e) => {
            e.stopPropagation();
            onAddToCart(product);
          }}
          disabled={product.stock <= 0}
          className="w-full bg-[#00704A] hover:bg-[#005C3C] disabled:bg-neutral-300 text-white font-semibold py-2 rounded-lg text-sm transition cursor-pointer disabled:cursor-not-allowed"
        >
          {product.stock > 0 ? '+ Add to Cart' : 'Out of Stock'}
        </button>
      </div>
    </div>
  );
}