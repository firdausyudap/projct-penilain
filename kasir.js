/**
 * YUDA POS - CORE JAVASCRIPT
 * Vanilla JS, tanpa framework. Data disimpan di localStorage,
 * status login disimpan sementara di sessionStorage.
 */

// ==============================================
// 1. STATE & ID GENERATOR
// ==============================================

// Closure: setiap panggilan menghasilkan ID baru & berurutan (PRD-001, TRX-001, dst)
const createIdGenerator = (prefix) => {
  let lastId = parseInt(localStorage.getItem(`last_id_${prefix}`)) || 0;
  return () => {
    lastId++;
    localStorage.setItem(`last_id_${prefix}`, lastId);
    return `${prefix}-${String(lastId).padStart(3, '0')}`;
  };
};
const generateProductId = createIdGenerator('PRD');
const generateTrxId = createIdGenerator('TRX');

let products = JSON.parse(localStorage.getItem('yudaProducts')) || [];
let transactions = JSON.parse(localStorage.getItem('yudaTransactions')) || [];
let cart = [];

// Seed data awal kalau localStorage masih kosong
if (products.length === 0) {
  products = [
    { id: generateProductId(), nama: 'Kopi Hitam', kategori: 'Minuman', harga: 10000, stok: 20 },
    { id: generateProductId(), nama: 'Nasi Goreng', kategori: 'Makanan', harga: 15000, stok: 15 }
  ];
  saveToStorage();
}

function saveToStorage() {
  localStorage.setItem('yudaProducts', JSON.stringify(products));
  localStorage.setItem('yudaTransactions', JSON.stringify(transactions));
}

// Format angka jadi Rupiah, mis. 10000 -> "Rp10.000"
const formatIDR = (angka) =>
  new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0
  }).format(angka);

// ==============================================
// 2. AUTH (session storage — hilang saat tab ditutup)
// ==============================================
const auth = {
  login: (user, pass) => {
    const valid =
      (user === 'admin' && pass === '123') ||
      (user === 'owner' && pass === 'Yudagagah05');
    if (valid) {
      sessionStorage.setItem('yudaSession', JSON.stringify({ user, loginAt: new Date() }));
      return true;
    }
    return false;
  },
  logout: () => {
    sessionStorage.removeItem('yudaSession');
    location.reload();
  },
  isLoggedIn: () => sessionStorage.getItem('yudaSession') !== null
};
window.auth = auth; // supaya bisa dipanggil dari onclick di HTML

// ==============================================
// 3. CRUD PRODUK
// ==============================================
function renderProducts() {
  const tableBody = document.getElementById('product-table-body');
  if (!tableBody) return;

  const search = document.getElementById('search-input').value.toLowerCase();
  const sortBy = document.getElementById('sort-select')?.value || 'nama';

  const filtered = products
    .filter((p) => p.nama.toLowerCase().includes(search))
    .sort((a, b) =>
      typeof a[sortBy] === 'string' ? a[sortBy].localeCompare(b[sortBy]) : a[sortBy] - b[sortBy]
    );

  tableBody.innerHTML = filtered
    .map(
      (p) => `
        <tr>
            <td>${p.nama}</td>
            <td>${p.kategori}</td>
            <td>${formatIDR(p.harga)}</td>
            <td class="${p.stok < 5 ? 'text-danger font-bold' : ''}">${p.stok}</td>
            <td>
                <button onclick="editProduct('${p.id}')">Ubah</button>
                <button onclick="deleteProduct('${p.id}')" class="btn-danger">Hapus</button>
            </td>
        </tr>`
    )
    .join('');
}

function deleteProduct(id) {
  if (!confirm('Hapus produk ini?')) return;
  products = products.filter((p) => p.id !== id);
  saveToStorage();
  renderProducts();
  updateDashboard();
}

function editProduct(id) {
  const p = products.find((prod) => prod.id === id);
  if (!p) return;

  document.getElementById('product-id').value = p.id;
  document.getElementById('nama').value = p.nama;
  document.getElementById('kategori').value = p.kategori;
  document.getElementById('harga').value = p.harga;
  document.getElementById('stok').value = p.stok;
  document.getElementById('form-title').innerText = 'Ubah Produk';
  document.getElementById('btn-cancel').style.display = 'inline';
}

// ==============================================
// 4. KERANJANG & CHECKOUT
// ==============================================
function addToCart(id) {
  const product = products.find((p) => p.id === id);
  if (!product || product.stok <= 0) return alert('Stok habis!');

  const inCart = cart.find((item) => item.id === id);
  if (inCart) {
    if (inCart.qty >= product.stok) return alert('Stok tidak mencukupi!');
    inCart.qty++;
  } else {
    cart.push({ ...product, qty: 1 });
  }
  updateCartUI();
}

function changeQty(index, delta) {
  const item = cart[index];
  const product = products.find((p) => p.id === item.id);

  if (delta > 0 && item.qty >= product.stok) return alert('Stok habis!');
  item.qty += delta;

  if (item.qty <= 0) cart.splice(index, 1);
  updateCartUI();
}

function removeFromCart(index) {
  cart.splice(index, 1);
  updateCartUI();
}

function updateCartUI() {
  const cartTableBody = document.getElementById('cart-table-body');
  const cartTable = document.getElementById('cart-table');
  const cartSummary = document.getElementById('cart-summary');
  const cartEmpty = document.getElementById('cart-empty');

  if (!cartTableBody) return;

  const totalItems = cart.reduce((acc, curr) => acc + curr.qty, 0);
  document.getElementById('cart-count').innerText = totalItems;

  if (cart.length === 0) {
    cartTable.style.display = 'none';
    cartSummary.style.display = 'none';
    cartEmpty.style.display = 'block';
    cartTableBody.innerHTML = '';
    return;
  }

  cartEmpty.style.display = 'none';
  cartTable.style.display = '';
  cartSummary.style.display = '';

  cartTableBody.innerHTML = cart
    .map(
      (item, index) => `
        <tr>
            <td>${item.nama}</td>
            <td>${formatIDR(item.harga)}</td>
            <td>
                <button onclick="changeQty(${index}, -1)">-</button>
                ${item.qty}
                <button onclick="changeQty(${index}, 1)">+</button>
            </td>
            <td>${formatIDR(item.harga * item.qty)}</td>
            <td><button onclick="removeFromCart(${index})">x</button></td>
        </tr>`
    )
    .join('');

  calculateTotal();
}

function calculateTotal() {
  const subtotal = cart.reduce((acc, curr) => acc + curr.harga * curr.qty, 0);
  const diskonPersen = parseInt(document.getElementById('cart-discount')?.value) || 0;

  const setelahDiskon = subtotal - subtotal * (diskonPersen / 100);
  const pajak = setelahDiskon * 0.11; // PPN 11%
  const total = setelahDiskon + pajak;

  document.getElementById('cart-subtotal').innerText = formatIDR(subtotal);
  document.getElementById('cart-tax').innerText = formatIDR(pajak);
  document.getElementById('cart-total').innerText = formatIDR(total);
}

function checkout() {
  if (cart.length === 0) return alert('Keranjang kosong!');

  const total = parseInt(document.getElementById('cart-total').innerText.replace(/[^0-9]/g, ''));
  if (!confirm(`Total: ${formatIDR(total)}. Lanjutkan?`)) return;

  // Kurangi stok sesuai item yang dibeli
  cart.forEach((item) => {
    const idx = products.findIndex((p) => p.id === item.id);
    products[idx].stok -= item.qty;
  });

  const newTransaction = {
    id: generateTrxId(),
    tanggal: new Date().toLocaleString('id-ID'),
    items: [...cart],
    total
  };
  transactions.push(newTransaction);
  saveToStorage();

  printReceipt(newTransaction);

  cart = [];
  updateCartUI();
  showPage('dashboard');
}

// ==============================================
// 5. DASHBOARD & STATISTIK
// ==============================================
function updateDashboard() {
  if (!document.getElementById('page-dashboard')) return;

  const totalRev = transactions.reduce((acc, curr) => acc + curr.total, 0);
  document.getElementById('total-revenue').innerText = formatIDR(totalRev);
  document.getElementById('total-transactions').innerText = transactions.length;

  const lowStock = products.filter((p) => p.stok < 5);
  document.getElementById('low-stock-count').innerText = lowStock.length;
  document.getElementById('low-stock-list').innerHTML = lowStock
    .map((p) => `<li>${p.nama} (Sisa: ${p.stok})</li>`)
    .join('');

  // Hitung jumlah terjual per produk dari seluruh transaksi
  const counts = {};
  transactions.forEach((t) => {
    t.items.forEach((item) => {
      counts[item.nama] = (counts[item.nama] || 0) + item.qty;
    });
  });
  const bestSeller = Object.entries(counts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  document.getElementById('best-seller-table').innerHTML = bestSeller
    .map((s) => `<tr><td>${s[0]}</td><td>${s[1]} terjual</td></tr>`)
    .join('');
}

// ==============================================
// 6. CETAK STRUK & EXPORT DATA
// ==============================================
function printReceipt(trx) {
  const printWindow = window.open('', '', 'width=300,height=600');
  printWindow.document.write(`
        <html>
        <body style="font-family:monospace; padding:10px;">
            <center><h2>YUDA POS</h2><p>${trx.tanggal}</p></center>
            <hr>
            ${trx.items.map((i) => `<p>${i.nama} x${i.qty}<br>${formatIDR(i.harga * i.qty)}</p>`).join('')}
            <hr>
            <h3>TOTAL: ${formatIDR(trx.total)}</h3>
            <center><p>Terima Kasih</p></center>
            <script>window.print(); window.close();</script>
        </body>
        </html>
    `);
}

function exportData() {
  const blob = new Blob([JSON.stringify({ products, transactions })], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'yudapos_backup.json';
  a.click();
}

// ==============================================
// 7. NAVIGASI & EVENT LISTENERS
// ==============================================
function showPage(pageName) {
  document.querySelectorAll('.page').forEach((p) => p.classList.remove('active'));
  document.getElementById(`page-${pageName}`)?.classList.add('active');

  if (pageName === 'dashboard') updateDashboard();
  if (pageName === 'produk') renderProducts();
  if (pageName === 'cart') updateCartUI();
}

document.addEventListener('DOMContentLoaded', () => {
  showPage(auth.isLoggedIn() ? 'dashboard' : 'login');

  document.getElementById('login-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const u = document.getElementById('username').value;
    const p = document.getElementById('password').value;
    if (auth.login(u, p)) showPage('dashboard');
    else alert('Login Gagal!');
  });

  document.getElementById('product-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const id = document.getElementById('product-id').value;
    const data = {
      nama: document.getElementById('nama').value,
      kategori: document.getElementById('kategori').value,
      harga: parseInt(document.getElementById('harga').value),
      stok: parseInt(document.getElementById('stok').value)
    };

    if (id) {
      const idx = products.findIndex((p) => p.id === id);
      products[idx] = { ...products[idx], ...data };
    } else {
      products.push({ id: generateProductId(), ...data });
    }

    saveToStorage();
    renderProducts();
    e.target.reset();
    document.getElementById('product-id').value = '';
  });

  // Cart controls
  document.getElementById('btn-checkout')?.addEventListener('click', () => checkout());
  document.getElementById('btn-kosongkan')?.addEventListener('click', () => {
    if (!confirm('Kosongkan keranjang?')) return;
    cart = [];
    updateCartUI();
  });
  document.getElementById('btn-cetak-struk')?.addEventListener('click', () => {
    if (transactions.length === 0) return alert('Belum ada transaksi untuk dicetak.');
    printReceipt(transactions[transactions.length - 1]);
  });

  // Recalculate total when discount changes
  document.getElementById('cart-discount')?.addEventListener('input', () => calculateTotal());

  // Shortcut keyboard: F2 = cari produk, F4 = keranjang
  window.addEventListener('keydown', (e) => {
    if (e.key === 'F2') showPage('pencarian');
    if (e.key === 'F4') showPage('cart');
  });
});