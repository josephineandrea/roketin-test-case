<?php

namespace Database\Seeders;

use App\Models\User;
use App\Models\Category;
use App\Models\Product;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        User::create([
            'name' => 'Admin',
            'email' => 'admin@gmail.com',
            'password' => Hash::make('password'),
            'role' => 'admin',
        ]);

        User::create([
            'name' => 'Vale',
            'email' => 'vale@gmail.com',
            'password' => Hash::make('password'),
            'role' => 'customer',
        ]);

        $elektronik = Category::create(['name' => 'Elektronik']);
        $fashion = Category::create(['name' => 'Fashion']);
        $aksesoris = Category::create(['name' => 'Aksesoris']);
        $rumahTangga = Category::create(['name' => 'Rumah Tangga']);

        $products = [
            [
                'name' => 'Mechanical Keyboard Wireless',
                'price' => 450000,
                'description' => 'Keyboard mekanikal 75% dengan koneksi Bluetooth dan USB-C, cocok untuk ngoding seharian.',
                'image' => 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTy2qRCDrQkbseKHx9DBlqH5dU3nhChh1EcVCcvX4k0SQ&s=10',
                'stock' => 15,
                'category_id' => $elektronik->id,
            ],
            [
                'name' => 'Mouse Ergonomic Silent',
                'price' => 185000,
                'description' => 'Mouse nirkabel dengan desain ergonomis dan klik senyap.',
                'image' => 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRqg1jLMER0SxWtUfMP3jWuwFTboW8ChFOczeWsEguK2g&s=10',
                'stock' => 25,
                'category_id' => $elektronik->id,
            ],
            [
                'name' => 'Headphone Noise Cancelling',
                'price' => 890000,
                'description' => 'Audio jernih dengan fitur peredam bising aktif dan baterai tahan 30 jam.',
                'image' => 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTNgzkOQUGF4TlF3s4xj1x187_ZKfsuzLk-7Q6Vgsfvfw&s=10',
                'stock' => 8,
                'category_id' => $elektronik->id,
            ],
            [
                'name' => 'Monitor LED 24 Inch IPS',
                'price' => 1650000,
                'description' => 'Layar Full HD 75Hz dengan panel IPS untuk warna tajam dan nyaman di mata.',
                'image' => 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRAbajMG1EulyZQKttxc4rm3vT69RvO8jCs5mqsvy3XFQ&s=10',
                'stock' => 10,
                'category_id' => $elektronik->id,
            ],
            [
                'name' => 'Webcam Full HD 1080p',
                'price' => 320000,
                'description' => 'Kamera meeting jernih dilengkapi mikrofon peredam kebisingan otomatis.',
                'image' => 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT089sWVyoRdnJMqG59Sajri8IdwAuKIv3rLQ_PcUbdRg&s=10',
                'stock' => 18,
                'category_id' => $elektronik->id,
            ],
            [
                'name' => 'USB-C Hub 7-in-1',
                'price' => 260000,
                'description' => 'Ekspansi port HDMI 4K, USB 3.0, SD Card, dan Power Delivery untuk laptop modern.',
                'image' => 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcThcKrlIoGQ39q8iOnR3qW_wy9eSngYQiOYP6PPiwYm5w&s=10',
                'stock' => 22,
                'category_id' => $elektronik->id,
            ],

            [
                'name' => 'Kaos Polos Cotton Combed 30s',
                'price' => 75000,
                'description' => 'Bahan katun lembut, adem, dan nyaman dipakai untuk aktivitas sehari-hari.',
                'image' => 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQebwqE5vuuYtwvhkhk5PqJJW0qDIhlQGOXVRUF6oRL8g&s=10',
                'stock' => 50,
                'category_id' => $fashion->id,
            ],
            [
                'name' => 'Jaket Hoodie Oversize',
                'price' => 210000,
                'description' => 'Hoodie berbahan fleece tebal dengan potongan santai dan saku depan.',
                'image' => 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRRETlHzT6-zvnTNvpe9fdGXnl335xPeO1TDCxoby7ONg&s=10',
                'stock' => 20,
                'category_id' => $fashion->id,
            ],
            [
                'name' => 'Kemeja Flanel Lengan Panjang',
                'price' => 165000,
                'description' => 'Kemeja motif kotak klasik berbahan katun flanel yang hangat dan rapi.',
                'image' => 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcS0-aTtYVeNtu1px_8F_pXhbi7PEyfSHcmX7nheBc0Ccg&s=10',
                'stock' => 30,
                'category_id' => $fashion->id,
            ],
            [
                'name' => 'Celana Chino Slim Fit',
                'price' => 195000,
                'description' => 'Celana bahan twill stretch yang fleksibel dan cocok untuk kerja maupun santai.',
                'image' => 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQeiX-oFuDUvT7XXQvScqqIzlSq93eP02HcspghnufCfA&s=10',
                'stock' => 24,
                'category_id' => $fashion->id,
            ],
            [
                
                'name' => 'Sneakers Canvas Minimalis',
                'price' => 299000,
                'description' => 'Sepatu kanvas ringan dengan sol karet anti selip dan desain kasual.',
                'image' => 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQKlcD-GGg7RogUMMaEgmscotsaGaCD6xJq8svlsb4Xyg&s=10',
                'stock' => 14,
                'category_id' => $fashion->id,
            ],

            [
                'name' => 'Tas Ransel Laptop 15.6 Inch',
                'price' => 275000,
                'description' => 'Tas anti air dengan kompartemen khusus laptop dan banyak saku penyimpanan.',
                'image' => 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRo-LrO3V4f9-RnZD_YVZIMtCHDK8Iq75VBmwLMA9AXHQ&s=10',
                'stock' => 12,
                'category_id' => $aksesoris->id,
            ],
            [
                'name' => 'Tumbler Stainless 500ml',
                'price' => 95000,
                'description' => 'Botol minum insulasi vakum yang menjaga suhu panas atau dingin hingga 12 jam.',
                'image' => 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRJgIbfd6k6TEFs6gq7kjY7EjORNh7nfJw0UxmECWXzow&s=10',
                'stock' => 30,
                'category_id' => $aksesoris->id,
            ],
            [
                'name' => 'Dompet Kulit Sintetis Slim',
                'price' => 89000,
                'description' => 'Dompet tipis dengan 6 slot kartu dan kompartemen uang kertas yang rapi.',
                'image' => 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQzDrMB2BFt4xfKFAsvS9SZDeQzo6uQbOFjkwjh6c8OIw&s=10',
                'stock' => 40,
                'category_id' => $aksesoris->id,
            ],
            [
                'name' => 'Topi Baseball Twill Hitam',
                'price' => 65000,
                'description' => 'Topi kasual dengan strap belakang yang bisa disesuaikan ukurannya.',
                'image' => 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTymAW0TLpxFxeHB4XsJsqJxsoaUIo9G57OeJ9e_VRQGQ&s=10',
                'stock' => 35,
                'category_id' => $aksesoris->id,
            ],
            [
                'name' => 'Kacamata Anti Radiasi Blue Light',
                'price' => 115000,
                'description' => 'Melindungi mata dari sinar biru layar laptop dan smartphone saat bekerja lama.',
                'image' => 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ_t4pgjZ9abhAUxOUI-crTSBKL0X8-kkKQmEGnB_6YGw&s=10',
                'stock' => 28,
                'category_id' => $aksesoris->id,
            ],

            [
                'name' => 'Lampu Meja Belajar LED',
                'price' => 135000,
                'description' => 'Lampu meja minimalis dengan 3 mode pencahayaan dan pengaturan tingkat kecerahan.',
                'image' => 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQDr-eelpJjJhg5N4mwOiSr3000N3nyYRnXtfOMp2elcQ&s=10',
                'stock' => 19,
                'category_id' => $rumahTangga->id,
            ],
            [
                'name' => 'Desk Mat Kulit PU 80x40cm',
                'price' => 85000,
                'description' => 'Alas meja kerja anti air yang membuat tampilan setup meja lebih rapi dan nyaman.',
                'image' => 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR6SLGgtmoQZkLPcbprkoY80YRDUlBfzLn5SkFe1C2plQ&s=10',
                'stock' => 45,
                'category_id' => $rumahTangga->id,
            ],
            [
                'name' => 'Stand Laptop Aluminium Lipat',
                'price' => 125000,
                'description' => 'Penyangga laptop kokoh yang membantu posisi duduk lebih ergonomis dan mencegah panas.',
                'image' => 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ8P4bMde-WkW-3G16fgj6uuHZsC7ZycRlCkxMxY5V3dQ&s=10',
                'stock' => 26,
                'category_id' => $rumahTangga->id,
            ],
            [
                'name' => 'Diffuser Aromaterapi Ultrasonic',
                'price' => 175000,
                'description' => 'Pengharum ruangan dengan uap lembut dan lampu tidur hangat yang menenangkan.',
                'image' => 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcS3IgjSrKxuD2qcZE_Lwraz6UrVPifn_VYgRMrQVAmB6w&s=10',
                'stock' => 16,
                'category_id' => $rumahTangga->id,
            ],
        ];

        foreach ($products as $product) {
            Product::create($product);
        }
    }
}
