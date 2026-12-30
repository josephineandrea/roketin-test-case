# AI Usage Documentation

## Tools Used
- **Gemini:** Used as a coding assistant for brainstorming architecture, generating React/Tailwind UI components, debugging API integration errors, and drafting documentation.

## Example Prompts for Crucial Logic

### 1. Shopping Cart State & Stock Validation (`localStorage`)
> "Buat halaman CartPage.jsx untuk aplikasi MiniShop menggunakan React dan Tailwind CSS (tema hitam, putih, dan hijau #00704A). Ambil data cart dari localStorage, tambahkan tombol +/- untuk ubah quantity yang otomatis dibatasi sesuai stok produk, tombol remove item, kalkulasi total otomatis, dan paksa user login sebelum bisa checkout."

### 2. Auth Integration & Order Checkout Flow
> "Di React dengan Axios, saya mendapat error 'Unauthenticated.' saat mengakses GET /api/orders padahal sudah login, dan error 'Undefined variable $request' saat checkout POST /api/orders di Laravel. Bagaimana cara memperbaikinya menggunakan Axios interceptor dan DB::transaction?"

### 3. Role-Based Login Redirect & Layout Consistency
> "Bantu rapikan LoginPage.jsx dan App.jsx agar setelah login, role admin diarahkan ke /admin dan customer diarahkan ke / (Catalog), serta pastikan halaman utama localhost langsung membuka Catalog tanpa wajib login terlebih dahulu."