<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Category;
use App\Models\Order;
use App\Models\Product;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;

class OrderController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request): JsonResponse
    {
        $user = $request->user();
        $query = Order::with(['orderDetails.product', 'user:id,name,email'])->latest();

        if ($user->role !== 'admin') {
            $query->where('user_id', $user->id);
        }

        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('customer_name', 'like', "%{$search}%")
                  ->orWhere('customer_phone', 'like', "%{$search}%")
                  ->orWhere('shipping_address', 'like', "%{$search}%")
                  ->orWhere('id', $search);
            });
        }

        return response()->json([
            'data' => $query->get(),
        ]);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'customer_name' => 'nullable|string|max:255',
            'customer_phone' => 'required|string|max:30',
            'shipping_address' => 'required|string|max:1000',
            'items' => 'required|array|min:1',
            'items.*.product_id' => 'required|exists:products,id',
            'items.*.quantity' => 'required|integer|min:1',
        ]);

        return DB::transaction(function () use ($validated, $request) {
            $total = 0;
            $details = [];

            foreach ($validated['items'] as $item) {
                $product = Product::lockForUpdate()->findOrFail($item['product_id']);

                if ($product->stock < $item['quantity']) {
                    abort(422, "Not enough stock of {$product->name} (remaining: {$product->stock})");
                }

                $subtotal = $product->price * $item['quantity'];
                $total += $subtotal;

                $product->decrement('stock', $item['quantity']);

                $details[] = [
                    'product_id' => $product->id,
                    'quantity' => $item['quantity'],
                    'price' => $product->price,
                    'subtotal' => $subtotal,
                ];
            }

            $customerName = !empty(trim($validated['customer_name'] ?? ''))
                ? trim($validated['customer_name'])
                : ($request->user()->name ?? 'Guest');

            $order = Order::create([
                'user_id' => $request->user()->id ?? null,
                'customer_name' => $customerName,
                'customer_phone' => trim($validated['customer_phone']),
                'shipping_address' => trim($validated['shipping_address']),
                'total' => $total,
                'status' => 'completed',
            ]);

            $order->orderDetails()->createMany($details);

            return response()->json([
                'message' => 'Order successfully created',
                'data' => $order->load(['orderDetails.product', 'user:id,name,email']),
            ], 201);
        });
    }

    /**
     * Display the specified resource.
     */
    public function show(Request $request, string $id): JsonResponse
    {
        $order = Order::with(['orderDetails.product', 'user:id,name,email'])->findOrFail($id);

        if ($request->user()->role !== 'admin' && $order->user_id !== $request->user()->id) {
            return response()->json([
                'message' => 'Forbidden.',
            ], 403);
        }

        return response()->json([
            'data' => $order,
        ]);
    }

    /**
     * Admin dashboard summary statistics.
     */
    public function summary(): JsonResponse
    {
        $totalProducts = Product::count();
        $totalCategories = Category::count();
        $totalOrders = Order::count();
        $totalRevenue = Order::sum('total');
        $lowStockProducts = Product::with('category')
            ->where('stock', '<=', 5)
            ->orderBy('stock', 'asc')
            ->limit(5)
            ->get();
        $recentOrders = Order::with('orderDetails.product')
            ->latest()
            ->limit(5)
            ->get();

        return response()->json([
            'data' => [
                'total_products' => $totalProducts,
                'total_categories' => $totalCategories,
                'total_orders' => $totalOrders,
                'total_revenue' => (int) $totalRevenue,
                'low_stock_products' => $lowStockProducts,
                'recent_orders' => $recentOrders,
            ],
        ]);
    }
}
