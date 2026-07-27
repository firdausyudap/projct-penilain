// --- Data Dummy (Ganti dengan Fetch API ke Backend nanti) ---
let dummyProducts = [
    { id: 1, nama: "Kopi Arabika", kategori: "Minuman", harga: 15000, stok: 50 },
    { id: 2, nama: "Roti Coklat", kategori: "Makanan", harga: 8000, stok: 120 },
    { id: 3, nama: "Air Mineral 600ml", kategori: "Minuman", harga: 3000, stok: 200 },
    { id: 4, nama: "Kentang Goreng Porsi Besar", kategori: "Makanan", harga: 20000, stok: 75 },
    { id: 5, nama: "Teh Tarik", kategori: "Minuman", harga: 10000, stok: 0 },
    { id: 6, nama: "Donat Coklat", kategori: "Makanan", harga: 7000, stok: 4 },
    { id: 7, nama: "Es Teh Manis", kategori: "Minuman", harga: 5000, stok: 150 },
    { id: 8, nama: "Burger Sapi Spesial", kategori: "Makanan", harga: 35000, stok: 30 },
];

let dummyTransactions = [
    { id: 101, tanggal: "2024-07-25 10:30:00", total: 41000, items: [{nama: "Kopi Arabika", jumlah: 1, subtotal: 15000}, {nama: "Roti Coklat", jumlah: 1, subtotal: 8000}, {nama: "Air Mineral 600ml", jumlah: 4, subtotal: 12000}, {nama: "Teh Tarik", jumlah: 1, subtotal: 6000}] },
    { id: 102, tanggal: "2024-07-26 14:15:00", total: 70000, items: [{nama: "Burger Sapi Spesial", jumlah: 2, subtotal: 70000}] },
    { id: 103, tanggal: "2024-07-27 09:05:00", total: 25000, items: [{nama: "Kentang Goreng Porsi Besar", jumlah: 1, subtotal: 20000}, {nama: "Air Mineral 600ml", jumlah: 1, subtotal: 3000}] },
];

let currentProducts = [...dummyProducts]; // Salinan untuk produk yang ditampilkan/dicari
let cart = []; // Array untuk menampung item keranjang
let user = null; // Menyimpan info user yang login

const TAX_RATE = 0.11; // 11%

// --- DOM Elements ---
const sidebarItems = document.querySelectorAll('.nav-item');
const pages = document.querySelectorAll('.page');
const loginForm = document.getElementById('login-form');
const usernameInput = document.getElementById('username');
const passwordInput = document.getElementById('password');
const loginMessage = document.getElementById('login-message');
const logoutButton = document.getElementById('logout-button');
const adminNameDisplay = document.querySelectorAll('.user-profile, #admin-name-sidebar'); // Tampilkan di header & sidebar

const current_date_el = document.getElementById('current-date');
const total_revenue_el = document.getElementById('total-revenue');
const total_transactions_el = document.getElementById('total-transactions');
const total_items_sold_el = document.getElementById('total-items-sold');
const low_stock_count_el = document.getElementById('low-stock-count');
const best_seller_table_body = document.getElementById('best-seller-table');
const low_stock_list_el = document.getElementById('low-stock-list');

const jumlah_transaksi_stat_el = document.getElementById('jumlah-transaksi');
const total_pendapatan_stat_el = document.getElementById('total-pendapatan');
const produk_terlaris_stat_el = document.getElementById('produk-terlaris');
const stok_menipis_list_stat_el = document.getElementById('stok-menipis-list');

const productForm = document.getElementById('product-form');
const productIdInput = document.getElementById('product-id');
const productNameInput = document.getElementById('nama');
const productCategoryInput = document.getElementById('kategori');
const productPriceInput = document.getElementById('harga');
const productStockInput = document.getElementById('stok');
const productFormTitle = document.getElementById('form-title');
const btnCancel = document.getElementById('btn-cancel');
const productTableBody = document.getElementById('product-table-body');
const searchInputProduk = document.getElementById('search-input-produk');

const searchProdukInput = document.getElementById('searchProduk');
const produkGrid = document.getElementById('produkGrid');
const filterKategoriSelect = document.getElementById('filterKategori');
const kategoriGrid = document.getElementById('kategoriGrid');

const cartCountEl = document.getElementById('cart-count');
const cartTableBody = document.getElementById('cart-table-body');
const cartSubtotalEl = document.getElementById('cart-subtotal');
const cartDiscountInput = document.getElementById('cart-discount');
const cartDiscountAmountEl = document.getElementById('cart-discount-amount');
const cartTaxEl = document.getElementById('cart-tax');
const cartTotalEl = document.getElementById('cart-total');
const uangDiterimaInput = document.getElementById('uang-diterima');
const uangKembalianEl = document.getElementById('uang-kembalian');
const checkoutButton = document.getElementById('checkout-button');
const clearCartButton = document.getElementById('clear-cart-button');
const cartEmptyMessage = document.getElementById('cart-empty-message');
const cartTableWrapper = document.getElementById('cart-table-wrapper');
const cartSummary = document.getElementById('cart-summary');

const riwayatBody = document.getElementById('riwayatBody');
const refreshRiwayatButton = document.getElementById('refresh-riwayat');

const modalDetailTransaksi = document.getElementById('modal-detail-transaksi');
const modalTransaksiIdEl = document.getElementById('modal-transaksi-id');
const modalTanggalEl = document.getElementById('modal-tanggal');
const modalTotalEl = document.getElementById('modal-total');
const modalDetailBody = document.getElementById('modal-detail-body');
const closeModalButton = modalDetailTransaksi.querySelector('.close-button');


// --- Helper Functions ---

// Format Rupiah
function formatRupiah(angka, prefix = 'Rp ') {
    if (angka === null || isNaN(angka)) return prefix + '0';
    const number_string = String(angka).replace(/[^,\d]/g, '');
    const split = number_string.split(',');
    const sisa = split[0].length % 3;
    const ribuan = split[0].substr(0, sisa);
    const mahrom = split[0].substr(sisa).match(/\d{3}/gi);

    let rupiah = ribuan;
    if (mahrom) {
        const separator = sisa ? '.' : '';
        rupiah += separator + mahrom.join('.');
    }
    return prefix + rupiah;
}

// Update Cart Count
function updateCartCount() {
    const count = cart.reduce((sum, item) => sum + item.jumlah, 0);
    cartCountEl.textContent = count;
}

// Calculate Cart Totals
function calculateCartTotals() {
    let subtotal = 0;
    cart.forEach(item => {
        subtotal += item.harga * item.jumlah;
    });

    const discountPercent = parseFloat(cartDiscountInput.value) || 0;
    const discountAmount = (subtotal * (discountPercent / 100));
    const tax = subtotal * TAX_RATE;
    const total = subtotal - discountAmount + tax;

    cartSubtotalEl.textContent = formatRupiah(subtotal);
    cartDiscountAmountEl.textContent = `Rp ${discountAmount.toFixed(0)}`;
    cartTaxEl.textContent = formatRupiah(tax);
    cartTotalEl.textContent = formatRupiah(total);

    // Updateuang kembalian
    const uangDiterima = parseFloat(uangDiterimaInput.value) || 0;
    const kembalian = uangDiterima - total;
    uangKembalianEl.textContent = formatRupiah(kembalian);

    // Enable/disable checkout button
    checkoutButton.disabled = cart.length === 0 || total <= 0;
}

// Show/Hide Cart Elements based on cart content
function toggleCartUI() {
    if (cart.length === 0) {
        cartEmptyMessage.style.display = 'block';
        cartTableWrapper.style.display = 'none';
        cartSummary.style.display = 'none';
        checkoutButton.disabled = true;
    } else {
        cartEmptyMessage.style.display = 'none';
        cartTableWrapper.style.display = 'block';
        cartSummary.style.display = 'block';
        checkoutButton.disabled = false;
    }
}

// Render Cart Table
function renderCartTable() {
    cartTableBody.innerHTML = '';
    cart.forEach((item, index) => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${item.nama}</td>
            <td>${formatRupiah(item.harga)}</td>
            <td>
                <div class="cart-item-quantity">
                    <button class="btn-quantity" onclick="updateCartItem(${index}, -1)">-</button>
                    <span>${item.jumlah}</span>
                    <button class="btn-quantity" onclick="updateCartItem(${index}, 1)">+</button>
                </div>
            </td>
            <td>${formatRupiah(item.harga * item.jumlah)}</td>
            <td class="actions">
                <button class="btn btn-danger btn-small" onclick="removeFromCart(${index})">Hapus</button>
            </td>
        `;
        cartTableBody.appendChild(row);
    });
    updateCartCount();
    calculateCartTotals();
    toggleCartUI();
}

// Update Cart Item Quantity
function updateCartItem(index, quantityChange) {
    const item = cart[index];
    item.jumlah += quantityChange;

    if (item.jumlah <= 0) {
        // Remove item if quantity is 0 or less
        cart.splice(index, 1);
    } else {
        // Update stock if it's lower than the quantity
        const product = currentProducts.find(p => p.id === item.id);
        if (product && item.jumlah > product.stok) {
            item.jumlah = product.stok; // Cap quantity to available stock
        }
    }
    renderCartTable();
}

// Remove Item from Cart
function removeFromCart(index) {
    cart.splice(index, 1);
    renderCartTable();
}

// Add Item to Cart
function addToCart(productId) {
    const product = currentProducts.find(p => p.id === productId);
    if (!product) return;

    // Check stock
    if (product.stok <= 0) {
        alert(`Maaf, stok ${product.nama} habis.`);
        return;
    }

    const existingItemIndex = cart.findIndex(item => item.id === productId);

    if (existingItemIndex > -1) {
        // Item already in cart, increase quantity
        const item = cart[existingItemIndex];
        // Check if adding one more exceeds stock
        const productStock = currentProducts.find(p => p.id === productId)?.stok || 0;
        if (item.jumlah < productStock) {
            item.jumlah++;
        } else {
            alert(`Jumlah maksimum ${product.nama} yang bisa ditambahkan adalah ${productStock}.`);
        }
    } else {
        // Add new item to cart
        cart.push({ ...product, jumlah: 1 });
    }
    renderCartTable();
    // Optionally, navigate to cart page
    // showPage('cart');
}

// --- Authentication ---
function login(event) {
    event.preventDefault(); // Prevent form submission
    const username = usernameInput.value.trim();
    const password = passwordInput.value.trim();

    // Dummy validation
    if (username === 'owner' && password === 'Yudagagah05') {
        user = { name: 'Admin', role: 'owner' }; // Simpan info user
        loginMessage.style.display = 'none';
        loginForm.reset();
        showPage('dashboard'); // Pindah ke dashboard setelah login
        updateAdminName(user.name);
        // Mark nav item as active
        document.querySelector('.nav-item.active')?.classList.remove('active');
        document.querySelector('.nav-item[data-target="dashboard"]').classList.add('active');

    } else {
        loginMessage.textContent = 'Username atau Password salah!';
        loginMessage.className = 'error'; // Apply error styling
        loginMessage.style.display = 'block';
    }
}

function logout() {
    user = null;
    // Reset cart and UI elements
    cart = [];
    renderCartTable();
    updateAdminName("Admin"); // Reset display name
    // Reset form fields
    usernameInput.value = '';
    passwordInput.value = '';
    loginMessage.style.display = 'none';
    // Show login page
    showPage('login');
    // Reset active nav item
    document.querySelector('.nav-item.active')?.classList.remove('active');
    document.querySelector('.nav-item[data-target="dashboard"]').classList.add('active'); // Default to dashboard after login
}

function updateAdminName(name) {
    adminNameDisplay.forEach(el => el.textContent = name);
}

// --- Page Navigation ---
function showPage(pageId) {
    pages.forEach(page => page.classList.remove('active'));
    document.getElementById(`page-${pageId}`)?.classList.add('active');

    // Highlight active sidebar item
    sidebarItems.forEach(item => {
        item.classList.remove('active');
        if (item.getAttribute('data-target') === pageId) {
            item.classList.add('active');
        }
    });

    // Call rendering function for the specific page if it exists
    const renderFunction = window[`render${pageId.charAt(0).toUpperCase() + pageId.slice(1)}Page`];
    if (typeof renderFunction === 'function') {
        renderFunction();
    }

    // Special handling for showing login page
    if (pageId === 'login') {
        document.body.classList.add('login-view'); // Add class for specific styling
    } else {
        document.body.classList.remove('login-view');
    }
}

// --- Rendering Functions for Each Page ---

// Render Dashboard Page
function renderDashboardPage() {
    // Update Date
    current_date_el.textContent = new Date().toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

    // Calculate Stats
    const today = new Date();
    const todayStr = today.toISOString().split('T')[0];

    const todayTransactions = dummyTransactions.filter(t => t.tanggal.startsWith(todayStr));
    const totalRevenue = todayTransactions.reduce((sum, t) => sum + t.total, 0);
    const totalTransactions = todayTransactions.length;
    const totalItemsSold = todayTransactions.reduce((sum, t) => sum + t.items.reduce((itemSum, item) => itemSum + item.jumlah, 0), 0);

    // Get low stock items
    const lowStockItems = dummyProducts.filter(p => p.stok < 5);

    // Get best sellers (simplified for dummy data)
    const soldCounts = {};
    dummyTransactions.forEach(t => {
        t.items.forEach(item => {
            soldCounts[item.nama] = (soldCounts[item.nama] || 0) + item.jumlah;
        });
    });
    const sortedSellers = Object.entries(soldCounts).sort(([, a], [, b]) => b - a).slice(0, 5); // Top 5

    // Update UI
    total_revenue_el.textContent = formatRupiah(totalRevenue);
    total_transactions_el.textContent = totalTransactions;
    total_items_sold_el.textContent = totalItemsSold;
    low_stock_count_el.textContent = lowStockItems.length;

    // Update Best Seller Table
    best_seller_table_body.innerHTML = '';
    if (sortedSellers.length > 0) {
        sortedSellers.forEach(([nama, jumlah]) => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${nama}</td>
                <td>${jumlah} pcs</td>
            `;
            best_seller_table_body.appendChild(row);
        });
    } else {
        best_seller_table_body.innerHTML = '<tr><td colspan="2">Belum ada data</td></tr>';
    }

    // Update Low Stock List
    low_stock_list_el.innerHTML = '';
    if (lowStockItems.length > 0) {
        lowStockItems.forEach(item => {
            const li = document.createElement('li');
            li.textContent = `${item.nama} (Stok: ${item.stok})`;
            low_stock_list_el.appendChild(li);
        });
    } else {
        low_stock_list_el.innerHTML = '<li>Tidak ada stok menipis</li>';
    }
}

// Render Statistik Page
function renderStatistikPage() {
    // Reuse calculations from dashboard or recalculate if needed
    const totalRevenue = dummyTransactions.reduce((sum, t) => sum + t.total, 0);
    const totalTransactions = dummyTransactions.length;

    // Get top selling product name
    const soldCounts = {};
    dummyTransactions.forEach(t => {
        t.items.forEach(item => {
            soldCounts[item.nama] = (soldCounts[item.nama] || 0) + item.jumlah;
        });
    });
    const topSeller = Object.entries(soldCounts).length > 0
        ? Object.entries(soldCounts).reduce((prev, curr) => prev[1] > curr[1] ? prev : curr)[0]
        : 'Belum ada data';

    const lowStockItems = dummyProducts.filter(p => p.stok < 5);

    // Update UI
    jumlah_transaksi_stat_el.textContent = totalTransactions;
    total_pendapatan_stat_el.textContent = formatRupiah(totalRevenue);
    produk_terlaris_stat_el.textContent = topSeller;

    stok_menipis_list_stat_el.innerHTML = '';
    if (lowStockItems.length > 0) {
        lowStockItems.forEach(item => {
            const li = document.createElement('li');
            li.textContent = `${item.nama} (Sisa: ${item.stok})`;
            stok_menipis_list_stat_el.appendChild(li);
        });
    } else {
        stok_menipis_list_stat_el.innerHTML = '<li>Stok aman</li>';
    }
}

// Render Produk Page (CRUD Operations)
function renderProdukPage() {
    renderProductTable();
    populateCategoryFilter(); // Populate filter when product page is shown
    resetProductForm(); // Reset form to 'add' state
}

function renderProductTable(products = currentProducts) {
    productTableBody.innerHTML = '';
    if (products.length === 0) {
        productTableBody.innerHTML = '<tr><td colspan="5" style="text-align:center;">Produk tidak ditemukan.</td></tr>';
        return;
    }

    products.forEach(product => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${product.nama}</td>
            <td>${product.kategori}</td>
            <td>${formatRupiah(product.harga)}</td>
            <td>${product.stok} ${product.stok < 5 ? '<span class="badge warning">Menipis!</span>' : ''}</td>
            <td class="actions">
                <button class="btn btn-primary btn-small" onclick="editProduct(${product.id})">Edit</button>
                <button class="btn btn-danger btn-small" onclick="deleteProduct(${product.id})">Hapus</button>
            </td>
        `;
        productTableBody.appendChild(row);
    });
}

function saveProduct(event) {
    event.preventDefault();
    const id = parseInt(productIdInput.value);
    const nama = productNameInput.value.trim();
    const kategori = productCategoryInput.value.trim();
    const harga = parseInt(productPriceInput.value);
    const stok = parseInt(productStockInput.value);

    if (!nama || !kategori || isNaN(harga) || harga < 0 || isNaN(stok) || stok < 0) {
        alert('Mohon lengkapi semua field dengan benar.');
        return;
    }

    if (id) {
        // Update existing product
        const productIndex = currentProducts.findIndex(p => p.id === id);
        if (productIndex !== -1) {
            currentProducts[productIndex] = { id, nama, kategori, harga, stok };
            alert('Produk berhasil diperbarui!');
        }
    } else {
        // Add new product
        const newId = currentProducts.length > 0 ? Math.max(...currentProducts.map(p => p.id)) + 1 : 1;
        currentProducts.push({ id: newId, nama, kategori, harga, stok });
        alert('Produk berhasil ditambahkan!');
    }

    // Update dummy data source as well to reflect changes
    dummyProducts = [...currentProducts];

    resetProductForm();
    renderProductTable();
    populateCategoryFilter(); // Update filter options
}

function editProduct(id) {
    const product = currentProducts.find(p => p.id === id);
    if (!product) return;

    productIdInput.value = product.id;
    productNameInput.value = product.nama;
    productCategoryInput.value = product.kategori;
    productPriceInput.value = product.harga;
    productStockInput.value = product.stok;

    productFormTitle.textContent = 'Edit Produk';
    btnCancel.style.display = 'inline-block';
    productForm.scrollIntoView({ behavior: 'smooth' });
}

function deleteProduct(id) {
    if (!confirm('Anda yakin ingin menghapus produk ini?')) return;

    currentProducts = currentProducts.filter(p => p.id !== id);
    dummyProducts = [...currentProducts]; // Update dummy source

    resetProductForm(); // Reset form in case the edited item was deleted
    renderProductTable();
    populateCategoryFilter();
    alert('Produk berhasil dihapus!');
}

function resetProductForm() {
    productForm.reset();
    productIdInput.value = '';
    productFormTitle.textContent = 'Tambah Produk Baru';
    btnCancel.style.display = 'none';
}

// Search products in the product management table
function searchProducts() {
    const query = searchInputProduk.value.toLowerCase().trim();
    const filteredProducts = currentProducts.filter(p =>
        p.nama.toLowerCase().includes(query) ||
        p.kategori.toLowerCase().includes(query)
    );
    renderProductTable(filteredProducts);
}

// --- Product Search & Category Page Functions ---
function renderPencarianPage() {
    produkGrid.innerHTML = '<p class="placeholder-text">Ketik nama produk di atas untuk mencari...</p>'; // Initial message
    searchProdukInput.value = ''; // Clear search input
}

function searchProductsGlobal() {
    const query = searchProdukInput.value.toLowerCase().trim();
    if (query.length < 2) { // Require at least 2 characters to search
        produkGrid.innerHTML = '<p class="placeholder-text">Ketik minimal 2 karakter untuk mencari...</p>';
        return;
    }

    const results = currentProducts.filter(p =>
        p.nama.toLowerCase().includes(query) ||
        p.kategori.toLowerCase().includes(query)
    );

    renderProductGrid(results, produkGrid);
}

function populateCategoryFilter() {
    const categories = [...new Set(currentProducts.map(p => p.kategori))].sort();
    filterKategoriSelect.innerHTML = '<option value="">Semua Kategori</option>'; // Reset options
    categories.forEach(cat => {
        const option = document.createElement('option');
        option.value = cat;
        option.textContent = cat;
        filterKategoriSelect.appendChild(option);
    });
}

function filterProductsByCategory() {
    const selectedCategory = filterKategoriSelect.value;
    let filteredProducts = currentProducts;

    if (selectedCategory) {
        filteredProducts = currentProducts.filter(p => p.kategori === selectedCategory);
    }

    renderProductGrid(filteredProducts, kategoriGrid);
}

function renderProductGrid(products, gridElement) {
    gridElement.innerHTML = ''; // Clear previous results
    if (products.length === 0) {
        gridElement.innerHTML = '<p class="placeholder-text">Produk tidak ditemukan.</p>';
        return;
    }

    products.forEach(product => {
        const card = document.createElement('div');
        card.className = 'product-card';
        const isLowStock = product.stok < 5;
        card.innerHTML = `
            <img src="https://via.placeholder.com/250x150/EEEEEE/888888?text=${encodeURIComponent(product.nama)}" alt="${product.nama}">
            <h3>${product.nama}</h3>
            <p>${product.kategori}</p>
            <div class="price">${formatRupiah(product.harga)}</div>
            <div class="stock ${isLowStock ? 'low' : ''}">Stok: ${product.stok} ${isLowStock ? '(!)' : ''}</div>
            <button class="btn btn-primary add-to-cart-btn" onclick="addToCart(${product.id})" ${product.stok <= 0 ? 'disabled' : ''}>
                ${product.stok <= 0 ? 'Habis' : 'Tambah ke Keranjang'}
            </button>
        `;
        gridElement.appendChild(card);
    });
}

// --- Transaction History ---
function renderRiwayatPage() {
    renderRiwayatTable();
}

function renderRiwayatTable() {
    riwayatBody.innerHTML = '';
    if (dummyTransactions.length === 0) {
        riwayatBody.innerHTML = '<tr><td colspan="4" style="text-align:center;">Belum ada riwayat transaksi.</td></tr>';
        return;
    }

    dummyTransactions.forEach(transaksi => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>#${transaksi.id}</td>
            <td>${transaksi.tanggal}</td>
            <td>${formatRupiah(transaksi.total)}</td>
            <td class="actions">
                <button class="btn btn-secondary btn-small" onclick="viewTransactionDetail(${transaksi.id})">Detail</button>
            </td>
        `;
        riwayatBody.appendChild(row);
    });
}

function viewTransactionDetail(id) {
    const transaksi = dummyTransactions.find(t => t.id === id);
    if (!transaksi) return;

    modalTransaksiIdEl.textContent = transaksi.id;
    modalTanggalEl.textContent = transaksi.tanggal;
    modalTotalEl.textContent = formatRupiah(transaksi.total);

    modalDetailBody.innerHTML = '';
    transaksi.items.forEach(item => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${item.nama}</td>
            <td>${item.jumlah}</td>
            <td>${formatRupiah(item.subtotal)}</td>
        `;
        modalDetailBody.appendChild(row);
    });

    modalDetailTransaksi.style.display = 'block';
}

// --- Event Listeners ---
document.addEventListener('DOMContentLoaded', () => {
    // Login Form Submission
    loginForm.addEventListener('submit', login);

    // Logout Button Click
    logoutButton.addEventListener('click', () => {
        if (confirm('Anda yakin ingin keluar?')) {
            logout();
        }
    });

    // Sidebar Navigation Click
    sidebarItems.forEach(item => {
        item.addEventListener('click', () => {
            const target = item.getAttribute('data-target');
            if (target) {
                showPage(target);
            }
        });
    });

    // Product Form Submission
    productForm.addEventListener('submit', saveProduct);
    btnCancel.addEventListener('click', resetProductForm);

    // Search Input for Product Management Table
    searchInputProduk.addEventListener('input', searchProducts);

    // Search Input for Global Product Search Page
    searchProdukInput.addEventListener('input', searchProductsGlobal);

    // Category Filter Change
    filterKategoriSelect.addEventListener('change', filterProductsByCategory);

    // Cart Event Listeners
    cartDiscountInput.addEventListener('input', calculateCartTotals);
    uangDiterimaInput.addEventListener('input', calculateCartTotals);
    checkoutButton.addEventListener('click', processCheckout);
    clearCartButton.addEventListener('click', () => {
        if (confirm('Anda yakin ingin mengosongkan keranjang?')) {
            cart = [];
            renderCartTable();
        }
    });

    // Refresh Riwayat Button
    refreshRiwayatButton.addEventListener('click', renderRiwayatTable);

    // Close Modal Button
    closeModalButton.addEventListener('click', () => {
        modalDetailTransaksi.style.display = 'none';
    });

    // Close Modal if clicked outside content
    window.addEventListener('click', (event) => {
        if (event.target === modalDetailTransaksi) {
            modalDetailTransaksi.style.display = 'none';
        }
    });

    // Initial Setup
    showPage('login'); // Show login page first
    updateCartCount(); // Initialize cart count
});

// --- Checkout & Receipt ---
function processCheckout() {
    if (cart.length === 0) {
        alert("Keranjang belanja kosong!");
        return;
    }

    // Simulate creating a new transaction
    const now = new Date();
    const newTransaction = {
        id: dummyTransactions.length > 0 ? Math.max(...dummyTransactions.map(t => t.id)) + 1 : 101,
        tanggal: now.toISOString().split('T')[0] + ' ' + now.toTimeString().split(' ')[0].slice(0, 8), // Format: YYYY-MM-DD HH:MM:SS
        total: parseFloat(cartTotalEl.textContent.replace(/[^0-9]/g, '')), // Get total value from formatted string
        items: cart.map(item => ({
            nama: item.nama,
            jumlah: item.jumlah,
            subtotal: item.harga * item.jumlah
        }))
    };
    dummyTransactions.unshift(newTransaction); // Add to the beginning

    // Update product stock based on cart items
    cart.forEach(cartItem => {
        const productIndex = currentProducts.findIndex(p => p.id === cartItem.id);
        if (productIndex !== -1) {
            currentProducts[productIndex].stok -= cartItem.jumlah;
            // Ensure stock doesn't go below zero (though it should be prevented by addToCart logic)
            if (currentProducts[productIndex].stok < 0) currentProducts[productIndex].stok = 0;
        }
    });

    alert(`Checkout berhasil! Total: ${formatRupiah(newTransaction.total)}`);

    // Clear cart and update UI
    cart = [];
    renderCartTable();

    // Optionally: Show receipt printing button or auto-print
    // document.getElementById('print-receipt-button').style.display = 'block';

    // Update relevant dashboard/stats data
    renderDashboardPage();
    renderStatistikPage();
    renderProductTable(); // Refresh product table to show updated stock

    // Auto-navigate to history or dashboard
    showPage('riwayat');
}

// Function to print receipt (basic implementation)
function printReceipt() {
    const receiptContent = document.getElementById('area-cetak-struk'); // Assume this is hidden
    // Build receipt content based on the last transaction
    // This requires more logic to get the last transaction data
    // For now, just a placeholder
    receiptContent.innerHTML = `
        <h2>Struk Pembelian</h2>
        <p>ID Transaksi: #...</p>
        <p>Tanggal: ...</p>
        <table>...</table>
        <p>Total: ...</p>
        <p>Terima kasih!</p>
    `;
    const printWindow = window.open('', '_blank');
    printWindow.document.write('<html><head><title>Cetak Struk</title></head><body>' + receiptContent.innerHTML + '</body></html>');
    printWindow.document.close();
    printWindow.print();
}

// --- Initial Render Calls ---
// These will be called after the DOM is loaded and the page is shown
function initializeApp() {
    renderDashboardPage();
    renderStatistikPage();
    renderProductTable(); // Initial render for product page
    populateCategoryFilter(); // Initial population for filter
    renderProductGrid(currentProducts, produkGrid); // Initial render for search page grid
    renderProductGrid(currentProducts, kategoriGrid); // Initial render for category page grid
    renderCartTable(); // Initial render for cart
    renderRiwayatTable(); // Initial render for history
    updateCartCount();
}

// Run initialization when the DOM is ready and not on the login page
document.addEventListener('DOMContentLoaded', () => {
    // ... (previous event listeners) ...

    // Initial call to show the login page
    showPage('login');

    // Event listener for navigation clicks after DOM is loaded
    sidebarItems.forEach(item => {
        item.addEventListener('click', () => {
            const target = item.getAttribute('data-target');
            if (target) {
                // Prevent navigation if user is not logged in (except to login page)
                if (!user && target !== 'login') {
                    alert("Silakan login terlebih dahulu.");
                    showPage('login');
                    return;
                }
                showPage(target);
            }
        });
    });

    // Initialize app data and UI after login or if already logged in (not implemented here)
    // For now, we call initializeApp after a successful dummy login
});

// Call login function when form is submitted
loginForm.addEventListener('submit', (e) => {
    e.preventDefault();
    login(e);
    // If login is successful, initialize the app
    if (user) {
        initializeApp();
    }
});

// Make sure logout works
logoutButton.addEventListener('click', () => {
    if (confirm('Anda yakin ingin keluar?')) {
        logout();
        showPage('login'); // Go back to login page after logout
    }
});

// Initial call to set up the login page view
document.body.classList.add('login-view');

