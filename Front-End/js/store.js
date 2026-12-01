/**
 * BoneZ Streetwear - Store Engine v3.7
 * Smart Dropdowns (Categories & Sort), Session Badge, Auth/Register, Cart Drawer & Admin CRUD
 */

// ==========================================
// 1. UTILIDADES Y ESTADO GLOBAL
// ==========================================
const API_URL = 'https://bonez-streetwear.onrender.com/api';
const $ = (s, ctx = document) => ctx.querySelector(s);
const $$ = (s, ctx = document) => [...ctx.querySelectorAll(s)];
const storage = (k, v) => v === undefined ? JSON.parse(localStorage.getItem(k) || 'null') : localStorage.setItem(k, JSON.stringify(v));
const escapeHTML = (s) => String(s || '').replace(/[&<>"']/g, m => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;' })[m]);

const DEFAULT_ACCOUNTS = [
  { nombre: "Admin BoneZ", email: "admin@bonez.com", password: "admin123", role: "ADMIN" },
  { nombre: "Goth Skater", email: "cliente@bonez.com", password: "cliente123", role: "CLIENTE" }
];

const DEFAULT_PRODUCTS = [
  { id: 1, nombre: "JEANS SLIM FIT", categoria: "Pantalones", precio: 39.99, stock: 22, descripcion: "Jeans slim fit en denim negro lavado con costuras reforzadas.", imagen: "https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&w=600&q=80" },
  { id: 2, nombre: "BONEZ SKULL HEAVYWEIGHT HOODIE", categoria: "Sudaderas", precio: 64.99, stock: 17, descripcion: "Sudadera de algodón pesado de 450 GSM con serigrafía de calavera.", imagen: "https://images.unsplash.com/photo-1556905055-8f358a7a47b2?auto=format&fit=crop&w=600&q=80" },
  { id: 3, nombre: "DEATH VALLEY ACID WASH HOODIE", categoria: "Sudaderas", precio: 69.99, stock: 11, descripcion: "Sudadera con tratamiento acid wash vintage y corte relajado.", imagen: "https://images.unsplash.com/photo-1509967419530-da38b4704bc6?auto=format&fit=crop&w=600&q=80" },
  { id: 4, nombre: "CYBER SKELETON ZIP-UP HOODIE", categoria: "Sudaderas", precio: 74.99, stock: 10, descripcion: "Chaqueta zip-up con gráficos biomecánicos y cremallera metálica YKK.", imagen: "https://images.unsplash.com/photo-1578587018452-892bacefd3f2?auto=format&fit=crop&w=600&q=80" },
  { id: 5, nombre: "RIBCAGE ANATOMICAL TEE", categoria: "Camisetas", precio: 34.99, stock: 25, descripcion: "Camiseta oversized con estampado anatómico frontal y dorsal.", imagen: "https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=600&q=80" },
  { id: 6, nombre: "SKELETON PEACE SIGN TEE", categoria: "Camisetas", precio: 32.50, stock: 30, descripcion: "Camiseta de algodón peinado con estampado BoneZ Peace.", imagen: "https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?auto=format&fit=crop&w=600&q=80" },
  { id: 7, nombre: "GRIM REAPER VINTAGE TEE", categoria: "Camisetas", precio: 36.00, stock: 20, descripcion: "Camiseta estilo vintage wash con ilustración gótica noventera.", imagen: "https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?auto=format&fit=crop&w=600&q=80" },
  { id: 8, nombre: "ETERNAL SPINE OVERSIZED TEE", categoria: "Camisetas", precio: 34.00, stock: 15, descripcion: "Camiseta oversized con detalle de columna vertebral minimalista.", imagen: "https://images.unsplash.com/photo-1618354691373-d851c5c3a990?auto=format&fit=crop&w=600&q=80" },
  { id: 9, nombre: "RIBCAGE TACTICAL CARGO PANTS", categoria: "Pantalones", precio: 140.00, stock: 22, descripcion: "Pantalones cargo de alta resistencia con 6 bolsillos utilitarios.", imagen: "https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?auto=format&fit=crop&w=600&q=80" },
  { id: 10, nombre: "SKULL EMBROIDERED BEANIE", categoria: "Accesorios", precio: 35.00, stock: 14, descripcion: "Gorro tejido de canalé con bordado frontal de alta densidad.", imagen: "https://images.unsplash.com/photo-1576871337632-b9aef4c17ab9?auto=format&fit=crop&w=600&q=80" },
  { id: 11, nombre: "CYBER SKELETON BALACLAVA", categoria: "Accesorios", precio: 45.00, stock: 8, descripcion: "Pasamontañas técnico transpirable con detalles reflectantes.", imagen: "https://images.unsplash.com/photo-1508214751196-bcfd4ca60f91?auto=format&fit=crop&w=600&q=80" },
  { id: 12, nombre: "FEMUR BONE INDUSTRIAL BELT", categoria: "Accesorios", precio: 40.00, stock: 11, descripcion: "Cinturón de lona táctica de 140cm con hebilla de liberación rápida.", imagen: "https://images.unsplash.com/photo-1624222247344-550fb60583dc?auto=format&fit=crop&w=600&q=80" }
];

let products = storage('bonez_products') || [...DEFAULT_PRODUCTS];
let cart = storage('bonez_cart') || [];
let currentUser = storage('bonez_user') || null;

let activeCategory = 'all';
let activeSort = 'default';

// ==========================================
// 2. INICIALIZACIÓN
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
  seedUsers();
  initUserSession();
  renderCatalog(products);
  fetchProducts();
  setupEvents();
  renderCartBadge();
  showView('catalog');
});

function seedUsers() {
  let users = storage('bonez_registered_users');
  if (!Array.isArray(users)) users = [];
  DEFAULT_ACCOUNTS.forEach(def => {
    if (!users.some(u => (u.email || '').toLowerCase() === def.email.toLowerCase())) users.push(def);
  });
  storage('bonez_registered_users', users);
}

async function fetchProducts() {
  if (storage('bonez_products')) return;
  try {
    const res = await fetch(`${API_URL}/productos`);
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data) && data.length) {
        products = data.map((p, i) => ({
          id: p.id_producto || p.id || (i + 1),
          nombre: p.nombre_producto || p.nombre || p.name,
          categoria: p.categoria || p.category || 'Streetwear',
          precio: parseFloat(p.precio_unitario || p.precio || p.price || 0),
          stock: parseInt(p.stock ?? 10),
          descripcion: p.descripcion || p.description || 'Prenda exclusiva BoneZ.',
          imagen: p.imagen_url || p.imagen || p.image || DEFAULT_PRODUCTS[i % DEFAULT_PRODUCTS.length].imagen
        }));
        storage('bonez_products', products);
        filterProducts();
      }
    }
  } catch {}
}

// ==========================================
// 3. CATÁLOGO, FILTROS INTELIGENTES Y ORDEN
// ==========================================
function renderCatalog(items) {
  const container = $('#products-container') || $('#products-grid') || $('.grid');
  if (!container) return;
  if (!items.length) {
    container.innerHTML = `<p class="col-span-full text-center py-16 text-zinc-500 text-lg">No hay productos coincidentes.</p>`;
    return;
  }
  const isAdmin = currentUser?.role === 'ADMIN';
  container.innerHTML = items.map(p => `
    <div class="bg-zinc-900/90 border border-zinc-800 rounded-2xl overflow-hidden shadow-xl hover:border-zinc-600 transition-all flex flex-col group relative">
      ${isAdmin ? `
        <div class="absolute top-3 right-3 z-20 flex gap-1.5 bg-black/80 backdrop-blur-md p-1.5 rounded-xl border border-zinc-700 shadow-2xl">
          <button type="button" onclick="event.stopPropagation(); openEditProductModal('${p.id}')" class="px-2 py-1 bg-amber-500/20 hover:bg-amber-500 text-amber-300 hover:text-black font-bold text-xs rounded transition">✏️ Editar</button>
          <button type="button" onclick="event.stopPropagation(); deleteProduct('${p.id}')" class="px-2 py-1 bg-red-600/20 hover:bg-red-600 text-red-300 hover:text-white font-bold text-xs rounded transition">🗑️</button>
        </div>` : ''}
      <div class="relative aspect-square bg-black">
        <img src="${p.imagen}" alt="${escapeHTML(p.nombre)}" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" loading="lazy">
        <span class="absolute top-3 left-3 bg-black/80 text-[10px] font-bold px-2.5 py-1 rounded text-zinc-300 uppercase border border-zinc-700">${p.stock} PIEZAS DISPONIBLES</span>
      </div>
      <div class="p-5 flex-1 flex flex-col justify-between">
        <div>
          <span class="text-xs uppercase font-semibold text-zinc-400">${escapeHTML(p.categoria)}</span>
          <h3 class="text-lg font-black text-white mt-1 uppercase line-clamp-1">${escapeHTML(p.nombre)}</h3>
        </div>
        <div class="mt-4 pt-4 border-t border-zinc-800 flex items-center justify-between">
          <div><span class="text-xs text-zinc-400 block font-medium">PRECIO</span><span class="text-xl font-black text-white">$${Number(p.precio).toFixed(2)}</span></div>
          <div class="flex gap-2">
            <button onclick="openProductModal('${p.id}')" class="px-3 py-2 bg-zinc-800 hover:bg-zinc-700 text-xs font-bold text-white rounded-lg border border-zinc-700">Ver Detalle</button>
            <button onclick="addToCart('${p.id}')" class="w-9 h-9 bg-white hover:bg-zinc-200 text-black font-bold rounded-lg active:scale-95 text-lg" title="Agregar">+</button>
          </div>
        </div>
      </div>
    </div>`).join('');
}

// Búsqueda inteligente de menús desplegables
function isSortSelect(s) {
  if (!s) return false;
  const id = (s.id || '').toLowerCase(), n = (s.name || '').toLowerCase();
  if (id.includes('sort') || n.includes('sort') || id.includes('order') || id.includes('orden') || id.includes('precio') || id.includes('price')) return true;
  return Array.from(s.options || []).some(o => {
    const t = (o.text + ' ' + o.value).toLowerCase();
    return t.includes('menor') || t.includes('mayor') || t.includes('precio') || t.includes('a-z') || t.includes('low') || t.includes('high');
  });
}

function isCategorySelect(s) {
  if (!s || isSortSelect(s)) return false;
  const id = (s.id || '').toLowerCase(), n = (s.name || '').toLowerCase();
  if (id.includes('cat') || n.includes('cat') || id.includes('tipo') || id.includes('filter')) return true;
  return Array.from(s.options || []).some(o => {
    const t = (o.text + ' ' + o.value).toLowerCase();
    return t.includes('camiset') || t.includes('hoodie') || t.includes('sudadera') || t.includes('pantalon') || t.includes('todas') || t.includes('all');
  });
}

function getCategorySelect() {
  const selects = $$('select');
  return selects.find(isCategorySelect) || selects.find(s => !isSortSelect(s)) || $('#category-filter') || $('#category-select');
}

function getSortSelect() {
  const selects = $$('select');
  return selects.find(isSortSelect) || selects.find(s => s !== getCategorySelect()) || $('#sort-filter') || $('#sort-select');
}

// Comparador flexible y robusto de categorías
function matchCategory(prodCat, prodName, selVal, selText = '') {
  const raw = `${selVal || ''} ${selText || ''}`.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim();
  if (!raw || raw.includes('tod') || raw.includes('all') || raw === '0') return true;

  const pCat = (prodCat || '').toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim();
  const pName = (prodName || '').toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim();

  // Coincidencia directa
  if (pCat === raw || raw.includes(pCat) || pCat.includes(raw)) return true;

  // Sudaderas / Hoodies
  if (raw.includes('hoodie') || raw.includes('sudadera') || raw.includes('buzo') || raw.includes('sweater') || raw === '2') {
    return pCat.includes('sudadera') || pCat.includes('hoodie') || pName.includes('hoodie') || pName.includes('sweater');
  }

  // Camisetas / Tees
  if (raw.includes('camiseta') || raw.includes('tee') || raw.includes('shirt') || raw.includes('remera') || raw.includes('playera') || raw === '1') {
    return pCat.includes('camiseta') || pCat.includes('tee') || pName.includes('tee') || pName.includes('shirt');
  }

  // Pantalones / Jeans / Cargo
  if (raw.includes('pantalon') || raw.includes('jean') || raw.includes('cargo') || raw.includes('pants') || raw.includes('denim') || raw === '3') {
    return pCat.includes('pantalon') || pCat.includes('jean') || pCat.includes('cargo') || pName.includes('pant') || pName.includes('jean');
  }

  // Chaquetas / Outerwear
  if (raw.includes('chaqueta') || raw.includes('jacket') || raw.includes('vest') || raw.includes('outerwear') || raw === '4') {
    return pCat.includes('chaqueta') || pCat.includes('jacket') || pName.includes('jacket') || pName.includes('vest');
  }

  // Accesorios / Beanies / Belts
  if (raw.includes('accesorio') || raw.includes('gorro') || raw.includes('beanie') || raw.includes('belt') || raw.includes('cinturon') || raw.includes('balaclava') || raw.includes('hat') || raw === '5') {
    return pCat.includes('accesorio') || pName.includes('beanie') || pName.includes('belt') || pName.includes('balaclava') || pName.includes('hat');
  }

  return pName.includes(raw) || pCat.includes(raw);
}

// Ordenamiento flexible
function applySort(items, sortVal) {
  const s = String(sortVal || '').toLowerCase();
  if (s.includes('asc') || s.includes('menor') || s.includes('low') || s === 'price-low') {
    items.sort((a, b) => Number(a.precio) - Number(b.precio));
  } else if (s.includes('desc') || s.includes('mayor') || s.includes('high') || s === 'price-high') {
    items.sort((a, b) => Number(b.precio) - Number(a.precio));
  } else if (s.includes('name') || s.includes('a-z') || s.includes('alfa') || s.includes('nombre')) {
    items.sort((a, b) => a.nombre.localeCompare(b.nombre));
  } else if (s.includes('z-a')) {
    items.sort((a, b) => b.nombre.localeCompare(a.nombre));
  }
}

// Función principal de filtrado
function filterProducts() {
  const catSelect = getCategorySelect();
  const sortSelect = getSortSelect();
  const searchInput = $('#search-input') || $('#search') || $('input[type="search"]') || $('input[placeholder*="buscar" i]');

  let catVal = activeCategory;
  let catText = '';

  if (catSelect && catSelect.selectedIndex >= 0) {
    const opt = catSelect.options[catSelect.selectedIndex];
    catVal = catSelect.value;
    catText = opt.text;
  }

  let sortVal = activeSort;
  if (sortSelect && sortSelect.selectedIndex >= 0) {
    const opt = sortSelect.options[sortSelect.selectedIndex];
    sortVal = sortSelect.value || opt.value || opt.text;
  }

  const q = (searchInput ? searchInput.value : '').toLowerCase().trim();

  let res = products.filter(p => {
    const matchesQuery = !q || p.nombre.toLowerCase().includes(q) || (p.descripcion && p.descripcion.toLowerCase().includes(q)) || p.categoria.toLowerCase().includes(q);
    const matchesCat = matchCategory(p.categoria, p.nombre, catVal, catText);
    return matchesQuery && matchesCat;
  });

  applySort(res, sortVal);
  renderCatalog(res);
}

// ==========================================
// 4. CARRITO DE COMPRAS
// ==========================================
const getDrawer = () => $('#cart-drawer') || $('#cart-sidebar') || $('aside');
const getBackdrop = () => $('#cart-backdrop') || $('#backdrop');

function toggleCart(open) {
  const drawer = getDrawer(), backdrop = getBackdrop();
  if (!drawer) return;
  const isOpening = open ?? (drawer.classList.contains('translate-x-full') || drawer.style.display === 'none');
  drawer.classList.toggle('translate-x-full', !isOpening);
  drawer.style.setProperty('transform', isOpening ? 'translateX(0%)' : 'translateX(100%)', 'important');
  drawer.style.setProperty('display', isOpening ? 'flex' : 'none', 'important');
  if (backdrop) backdrop.style.setProperty('display', isOpening ? 'block' : 'none', 'important');
  if (isOpening) renderCartDrawer();
}

function renderCartBadge() {
  const count = cart.reduce((sum, i) => sum + (parseInt(i.quantity) || 1), 0);
  $$('#cart-btn, #cart-button, [data-cart-button]').forEach(btn => {
    btn.style.position = 'relative';
    if (!btn.querySelector('svg')) btn.innerHTML = `<svg class="w-6 h-6 inline text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"/></svg>`;
    let badge = btn.querySelector('#cart-count');
    if (!badge) {
      badge = document.createElement('span');
      badge.id = 'cart-count';
      badge.className = 'absolute -top-1.5 -right-1.5 bg-red-600 text-white font-black text-[11px] rounded-full w-5 h-5 flex items-center justify-center border-2 border-black pointer-events-none';
      btn.appendChild(badge);
    }
    badge.textContent = count;
    badge.style.display = count > 0 ? 'flex' : 'none';
  });
}

function addToCart(id) {
  const prod = products.find(p => String(p.id) === String(id));
  if (!prod) return;
  const item = cart.find(i => String(i.id) === String(id));
  if (item) {
    if (item.quantity >= prod.stock) return showToast(`Stock máximo alcanzado (${prod.stock})`, 'error');
    item.quantity++;
  } else cart.push({ ...prod, quantity: 1 });
  storage('bonez_cart', cart);
  renderCartBadge();
  renderCartDrawer();
  showToast(`+1 "${prod.nombre}" añadido`, 'success');
}

function updateCartQty(id, delta) {
  const idx = cart.findIndex(i => String(i.id) === String(id));
  if (idx === -1) return;
  const item = cart[idx], prod = products.find(p => String(p.id) === String(id));
  if (delta > 0 && item.quantity >= (prod?.stock ?? 99)) return showToast('Stock máximo alcanzado', 'error');
  item.quantity += delta;
  if (item.quantity <= 0) cart.splice(idx, 1);
  storage('bonez_cart', cart);
  renderCartBadge();
  renderCartDrawer();
}

function removeFromCart(id) {
  cart = cart.filter(i => String(i.id) !== String(id));
  storage('bonez_cart', cart);
  renderCartBadge();
  renderCartDrawer();
  showToast('Producto eliminado', 'info');
}

function renderCartDrawer() {
  const container = $('#cart-items-container') || $('#cart-items');
  const totalEl = $('#cart-total-price') || $('#cart-total');
  const total = cart.reduce((s, i) => s + (i.precio * i.quantity), 0);
  if (totalEl) totalEl.textContent = `$${total.toFixed(2)}`;
  if (!container) return;
  if (!cart.length) {
    container.innerHTML = `<div class="text-center py-20 text-zinc-500"><p class="text-base font-bold text-zinc-400">Tu carrito está vacío</p></div>`;
    return;
  }
  container.innerHTML = cart.map(i => `
    <div class="flex items-center gap-4 bg-zinc-900/60 p-3.5 rounded-xl border border-zinc-800">
      <img src="${i.imagen}" class="w-16 h-16 object-cover rounded-lg bg-black border border-zinc-700">
      <div class="flex-1 min-w-0">
        <h4 class="text-sm font-bold text-white uppercase truncate">${escapeHTML(i.nombre)}</h4>
        <span class="text-xs text-zinc-400 font-semibold">$${Number(i.precio).toFixed(2)} c/u</span>
        <div class="flex items-center gap-2 mt-2">
          <button onclick="updateCartQty('${i.id}', -1)" class="w-6 h-6 bg-zinc-800 text-white rounded flex items-center justify-center font-bold text-xs">-</button>
          <span class="text-xs font-bold text-white px-2">${i.quantity}</span>
          <button onclick="updateCartQty('${i.id}', 1)" class="w-6 h-6 bg-zinc-800 text-white rounded flex items-center justify-center font-bold text-xs">+</button>
        </div>
      </div>
      <div class="text-right flex flex-col justify-between items-end h-16">
        <button onclick="removeFromCart('${i.id}')" class="text-zinc-500 hover:text-red-400">✕</button>
        <span class="text-sm font-black text-white">$${(i.precio * i.quantity).toFixed(2)}</span>
      </div>
    </div>`).join('');
}

// ==========================================
// 5. CONTROL DE VISTAS Y CHECKOUT
// ==========================================
function showView(view) {
  const views = { catalog: $('#view-catalog') || $('#catalog-view') || $('#products-container')?.parentElement, checkout: $('#view-checkout'), receipt: $('#view-receipt'), orders: $('#view-orders') };
  const target = views[view] ? view : 'catalog';
  Object.entries(views).forEach(([k, el]) => {
    if (!el) return;
    const isTarget = k === target;
    el.classList.toggle('hidden', !isTarget);
    el.style.setProperty('display', isTarget ? 'block' : 'none', 'important');
  });
  if (target === 'checkout') renderCheckout();
  if (target === 'orders') renderOrders();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function handleProceedCheckout() {
  if (!cart.length) return showToast('El carrito está vacío.', 'error');
  if (!currentUser) {
    showToast('Inicia sesión o regístrate para comprar.', 'info');
    toggleCart(false);
    return openAuthModal('login');
  }
  toggleCart(false);
  showView('checkout');
}

function renderCheckout() {
  const container = $('#checkout-items-list') || $('#checkout-items');
  const subtotal = cart.reduce((s, i) => s + (i.precio * i.quantity), 0);
  if (container) {
    container.innerHTML = cart.map(i => `
      <div class="flex justify-between items-center py-2.5 border-b border-zinc-800 text-sm">
        <div class="flex items-center gap-3"><img src="${i.imagen}" class="w-10 h-10 object-cover rounded bg-black"><div><p class="font-bold text-white uppercase text-xs">${escapeHTML(i.nombre)}</p><p class="text-zinc-500 text-[11px]">${i.quantity} × $${Number(i.precio).toFixed(2)}</p></div></div>
        <span class="font-black text-white">$${(i.precio * i.quantity).toFixed(2)}</span>
      </div>`).join('');
  }
  ['#checkout-subtotal', '#checkout-total'].forEach(sel => { const el = $(sel); if (el) el.textContent = `$${subtotal.toFixed(2)}`; });
}

function confirmOrder() {
  if (!currentUser) return openAuthModal('login');
  if (!cart.length) return showView('catalog');
  const total = cart.reduce((s, i) => s + (i.precio * i.quantity), 0);
  const order = {
    orderNumber: 'BNZ-' + Math.floor(100000 + Math.random() * 900000),
    date: new Date().toLocaleDateString('es-ES', { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' }),
    customer: currentUser.nombre || currentUser.email,
    customerEmail: currentUser.email,
    items: [...cart],
    total
  };
  const orders = storage('bonez_orders') || [];
  orders.unshift(order);
  storage('bonez_orders', orders);
  cart = [];
  storage('bonez_cart', cart);
  renderCartBadge();

  $('#receipt-order-id') && ($('#receipt-order-id').textContent = `#${order.orderNumber}`);
  $('#receipt-date') && ($('#receipt-date').textContent = order.date);
  $('#receipt-customer') && ($('#receipt-customer').textContent = `${order.customer} (${order.customerEmail})`);
  $('#receipt-total') && ($('#receipt-total').textContent = `$${order.total.toFixed(2)} USD`);
  const list = $('#receipt-items');
  if (list) list.innerHTML = order.items.map(i => `<div class="flex justify-between py-1.5 border-b border-zinc-200 text-zinc-900 text-sm"><span>${i.quantity}x ${escapeHTML(i.nombre)}</span><span class="font-bold">$${(i.precio * i.quantity).toFixed(2)}</span></div>`).join('');
  showView('receipt');
  showToast('¡Compra confirmada con éxito!', 'success');
}

function renderOrders() {
  const container = $('#orders-list-container');
  if (!container) return;
  const orders = (storage('bonez_orders') || []).filter(o => o.customerEmail === currentUser?.email);
  if (!orders.length) {
    container.innerHTML = `<div class="text-center py-16 text-zinc-500"><p>No tienes pedidos anteriores.</p><button onclick="showView('catalog')" class="mt-4 px-4 py-2 bg-white text-black font-bold text-xs rounded uppercase">Ir al Catálogo</button></div>`;
    return;
  }
  container.innerHTML = orders.map(o => `
    <div class="bg-zinc-900 border border-zinc-800 rounded-xl p-5 mb-4">
      <div class="flex justify-between border-b border-zinc-800 pb-3 mb-3"><div><span class="text-xs font-black text-white">PEDIDO #${o.orderNumber}</span><p class="text-[11px] text-zinc-500">${o.date}</p></div><span class="text-sm font-black text-white">$${o.total.toFixed(2)} USD</span></div>
      ${o.items.map(i => `<div class="text-xs text-zinc-400 flex justify-between"><span>${i.quantity}x ${escapeHTML(i.nombre)}</span><span>$${(i.precio * i.quantity).toFixed(2)}</span></div>`).join('')}
    </div>`).join('');
}

// ==========================================
// 6. SESIÓN Y AUTENTICACIÓN
// ==========================================
function findAuthButtons() {
  return $$('a, button').filter(el => {
    if (el.closest('#auth-modal') || el.closest('#user-profile-modal') || el.closest('#cart-drawer') || el.closest('#admin-edit-modal')) return false;
    const txt = (el.textContent || '').trim().toLowerCase();
    const id = (el.id || '').toLowerCase(), href = (el.getAttribute('href') || '').toLowerCase();
    return id.includes('login') || id.includes('register') || txt === 'ingresar' || txt === 'login' || txt === 'registrarse' || href.includes('login');
  });
}

function initUserSession() {
  $$('.bonez-user-badge').forEach(b => b.remove());
  const authBtns = findAuthButtons();
  if (currentUser) {
    let replaced = false;
    authBtns.forEach(btn => {
      btn.style.display = 'none';
      if (!replaced) {
        replaced = true;
        const badge = document.createElement('div');
        badge.className = 'bonez-user-badge flex items-center gap-2 font-mono text-xs';
        badge.innerHTML = `
          <button type="button" onclick="openAccountModal()" class="flex items-center gap-2 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 px-3 py-1.5 rounded-lg transition" title="Ver Mi Cuenta">
            <span class="w-2 h-2 rounded-full ${currentUser.role === 'ADMIN' ? 'bg-amber-400' : 'bg-emerald-400'} animate-pulse"></span>
            <span class="font-bold text-white uppercase tracking-wider max-w-[120px] truncate">${escapeHTML(currentUser.nombre)}</span>
            <span class="text-[10px] bg-zinc-800 text-zinc-300 px-1 py-0.2 rounded border border-zinc-700 font-bold">${escapeHTML(currentUser.role || 'CLIENTE')}</span>
          </button>
          <button type="button" onclick="logoutUser()" class="text-red-400 hover:text-red-300 font-bold px-2 py-1.5 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 rounded-lg transition" title="Cerrar Sesión">Salir</button>
        `;
        btn.parentNode.insertBefore(badge, btn);
      }
    });
  } else {
    authBtns.forEach(btn => btn.style.display = '');
  }
  filterProducts();
}

function openAccountModal() {
  if (!currentUser) return openAuthModal('login');
  let modal = $('#user-profile-modal') || document.createElement('div');
  modal.id = 'user-profile-modal';
  modal.className = 'fixed inset-0 z-[9999] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 font-mono';
  document.body.appendChild(modal);
  const orders = (storage('bonez_orders') || []).filter(o => o.customerEmail === currentUser.email);
  modal.innerHTML = `
    <div class="bg-zinc-950 border border-zinc-800 w-full max-w-sm rounded-2xl p-6 shadow-2xl relative text-white" onclick="event.stopPropagation()">
      <button type="button" onclick="closeAccountModal()" class="absolute top-4 right-4 text-zinc-400 hover:text-white text-lg font-bold">✕</button>
      <div class="text-center pb-4 border-b border-zinc-800 mb-4">
        <div class="w-14 h-14 bg-zinc-900 border border-zinc-700 rounded-full flex items-center justify-center mx-auto mb-2 text-2xl">👤</div>
        <h3 class="text-base font-black uppercase text-white">${escapeHTML(currentUser.nombre)}</h3>
        <p class="text-xs text-zinc-400 mt-0.5">${escapeHTML(currentUser.email)}</p>
        <span class="inline-block mt-2 text-[10px] ${currentUser.role === 'ADMIN' ? 'bg-amber-950/80 text-amber-300 border-amber-800' : 'bg-zinc-800 text-zinc-300 border-zinc-700'} border px-2.5 py-0.5 rounded uppercase font-bold">${escapeHTML(currentUser.role || 'CLIENTE')}</span>
      </div>
      <div class="bg-zinc-900/60 p-3 rounded-lg border border-zinc-800 mb-4 text-xs space-y-2">
        <div class="flex justify-between"><span class="text-zinc-500">Estado:</span><span class="${currentUser.role === 'ADMIN' ? 'text-amber-400' : 'text-emerald-400'} font-bold">● Conectado</span></div>
        <div class="flex justify-between"><span class="text-zinc-500">Pedidos:</span><span class="text-white font-bold">${orders.length}</span></div>
      </div>
      <div class="space-y-2">
        <button type="button" onclick="closeAccountModal(); showView('orders');" class="w-full py-2.5 bg-zinc-800 hover:bg-zinc-700 text-white font-bold text-xs uppercase rounded-lg border border-zinc-700 transition">📦 Ver Mis Pedidos</button>
        <button type="button" onclick="closeAccountModal(); logoutUser();" class="w-full py-2.5 bg-red-600/10 hover:bg-red-600/20 text-red-400 font-bold text-xs uppercase rounded-lg border border-red-500/30 transition">Cerrar Sesión</button>
      </div>
    </div>`;
  modal.style.display = 'flex';
  modal.onclick = (e) => { if (e.target === modal) closeAccountModal(); };
}

function closeAccountModal() { $('#user-profile-modal') && ($('#user-profile-modal').style.display = 'none'); }

function openAuthModal(tab = 'login') {
  let modal = $('#auth-modal') || document.createElement('div');
  modal.id = 'auth-modal';
  modal.className = 'fixed inset-0 z-[9999] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4';
  document.body.appendChild(modal);
  modal.innerHTML = `
    <div class="bg-zinc-900 border border-zinc-800 w-full max-w-md rounded-2xl p-6 shadow-2xl relative text-white" onclick="event.stopPropagation()">
      <button type="button" onclick="closeAuthModal()" class="absolute top-4 right-4 text-zinc-400 hover:text-white text-xl font-bold p-1">✕</button>
      <div class="flex border-b border-zinc-800 mb-6 gap-4 pb-2">
        <button type="button" id="tab-login" onclick="switchAuthTab('login')" class="text-sm font-black uppercase pb-2 border-b-2 border-white text-white">Iniciar Sesión</button>
        <button type="button" id="tab-reg" onclick="switchAuthTab('register')" class="text-sm font-black uppercase pb-2 border-b-2 border-transparent text-zinc-400">Registrarse</button>
      </div>
      <form id="form-login" onsubmit="handleAuthSubmit(event, 'login')" class="space-y-4">
        <div><label class="block text-xs font-bold uppercase text-zinc-400 mb-1">Correo Electrónico</label><input type="email" id="login-email" required placeholder="tu@correo.com" class="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2.5 text-sm text-white focus:outline-none focus:border-zinc-500"></div>
        <div><label class="block text-xs font-bold uppercase text-zinc-400 mb-1">Contraseña</label><input type="password" id="login-password" required placeholder="••••••••" class="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2.5 text-sm text-white focus:outline-none focus:border-zinc-500"></div>
        <button type="submit" class="w-full py-3 bg-white hover:bg-zinc-200 text-black font-black uppercase rounded-lg text-sm">Entrar</button>
        <p class="text-center text-xs text-zinc-400 pt-1">¿No tienes cuenta? <button type="button" onclick="switchAuthTab('register')" class="text-white font-bold underline ml-1">Regístrate aquí</button></p>
        <div class="pt-4 border-t border-zinc-800 grid grid-cols-2 gap-2">
          <button type="button" onclick="quickFill('admin@bonez.com','admin123')" class="p-2 bg-zinc-800 hover:bg-zinc-700 text-xs font-bold text-amber-400 rounded-lg border border-zinc-700 flex items-center justify-center gap-1.5">🔑 Admin</button>
          <button type="button" onclick="quickFill('cliente@bonez.com','cliente123')" class="p-2 bg-zinc-800 hover:bg-zinc-700 text-xs font-bold text-sky-400 rounded-lg border border-zinc-700 flex items-center justify-center gap-1.5">👤 Cliente</button>
        </div>
      </form>
      <form id="form-register" onsubmit="handleAuthSubmit(event, 'register')" class="space-y-4" style="display:none;">
        <div><label class="block text-xs font-bold uppercase text-zinc-400 mb-1">Nombre Completo</label><input type="text" id="reg-name" required placeholder="Ej. Alex BoneZ" class="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2.5 text-sm text-white focus:outline-none focus:border-zinc-500"></div>
        <div><label class="block text-xs font-bold uppercase text-zinc-400 mb-1">Correo Electrónico</label><input type="email" id="reg-email" required placeholder="ejemplo@correo.com" class="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2.5 text-sm text-white focus:outline-none focus:border-zinc-500"></div>
        <div><label class="block text-xs font-bold uppercase text-zinc-400 mb-1">Contraseña</label><input type="password" id="reg-password" minlength="4" required placeholder="Mínimo 4 caracteres" class="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2.5 text-sm text-white focus:outline-none focus:border-zinc-500"></div>
        <button type="submit" class="w-full py-3 bg-white hover:bg-zinc-200 text-black font-black uppercase rounded-lg text-sm">Registrarse</button>
        <p class="text-center text-xs text-zinc-400 pt-1">¿Ya tienes cuenta? <button type="button" onclick="switchAuthTab('login')" class="text-white font-bold underline ml-1">Inicia sesión</button></p>
      </form>
    </div>`;
  modal.style.display = 'flex';
  modal.classList.remove('hidden');
  switchAuthTab(tab);
}

function closeAuthModal() { $('#auth-modal') && ($('#auth-modal').style.display = 'none'); }

function switchAuthTab(tab) {
  const isL = tab === 'login';
  $('#form-login')?.style.setProperty('display', isL ? 'block' : 'none', 'important');
  $('#form-register')?.style.setProperty('display', !isL ? 'block' : 'none', 'important');
  const tL = $('#tab-login'), tR = $('#tab-reg');
  if (tL) tL.className = `text-sm font-black uppercase pb-2 border-b-2 ${isL ? 'border-white text-white' : 'border-transparent text-zinc-400'}`;
  if (tR) tR.className = `text-sm font-black uppercase pb-2 border-b-2 ${!isL ? 'border-white text-white' : 'border-transparent text-zinc-400'}`;
}

function quickFill(e, p) {
  const email = String(e).toLowerCase().includes('admin') ? 'admin@bonez.com' : 'cliente@bonez.com';
  const pass = String(e).toLowerCase().includes('admin') ? 'admin123' : 'cliente123';
  if ($('#login-email')) $('#login-email').value = email;
  if ($('#login-password')) $('#login-password').value = pass;
  handleAuthSubmit(null, 'login');
}

function handleAuthSubmit(e, type) {
  if (e?.preventDefault) e.preventDefault();
  let users = storage('bonez_registered_users') || [...DEFAULT_ACCOUNTS];
  if (type === 'login') {
    const email = ($('#login-email')?.value || '').trim().toLowerCase(), pass = $('#login-password')?.value || '';
    if (!email || !pass) return showToast('Completa los datos de acceso', 'error');
    const matched = users.find(u => (u.email || '').toLowerCase() === email && u.password === pass);
    if (matched) return authSuccess({ nombre: matched.nombre, email: matched.email, role: matched.role || 'CLIENTE' });
    if (email === 'admin@bonez.com' && pass === 'admin123') return authSuccess({ nombre: 'Admin BoneZ', email, role: 'ADMIN' });
    if (email === 'cliente@bonez.com' && pass === 'cliente123') return authSuccess({ nombre: 'Goth Skater', email, role: 'CLIENTE' });
    showToast('Credenciales incorrectas.', 'error');
  } else {
    const nombre = ($('#reg-name')?.value || '').trim(), email = ($('#reg-email')?.value || '').trim().toLowerCase(), pass = $('#reg-password')?.value || '';
    if (!nombre || !email.includes('@') || pass.length < 4) return showToast('Verifica los campos (contraseña mín. 4 caracteres).', 'error');
    if (users.some(u => (u.email || '').toLowerCase() === email)) return showToast('El correo ya existe. Inicia sesión.', 'error');
    const newUser = { nombre, email, password: pass, role: 'CLIENTE' };
    users.push(newUser);
    storage('bonez_registered_users', users);
    authSuccess(newUser);
  }
}

function authSuccess(user) {
  currentUser = user;
  storage('bonez_user', currentUser);
  initUserSession();
  closeAuthModal();
  showToast(`¡Bienvenido, ${user.nombre}!`, 'success');
}

function logoutUser() {
  currentUser = null;
  localStorage.removeItem('bonez_user');
  initUserSession();
  showView('catalog');
  showToast('Sesión cerrada', 'info');
}

// ==========================================
// 7. GESTIÓN ADMIN (CRUD)
// ==========================================
function openEditProductModal(id) {
  if (currentUser?.role !== 'ADMIN') return showToast('Solo para administradores.', 'error');
  const p = products.find(prod => String(prod.id) === String(id));
  if (!p) return;
  let modal = $('#admin-edit-modal') || document.createElement('div');
  modal.id = 'admin-edit-modal';
  modal.className = 'fixed inset-0 z-[10000] bg-black/85 backdrop-blur-md flex items-center justify-center p-4';
  document.body.appendChild(modal);
  modal.innerHTML = `
    <div class="bg-zinc-950 border border-zinc-800 rounded-2xl p-6 max-w-lg w-full text-white shadow-2xl relative" onclick="event.stopPropagation()">
      <button type="button" onclick="closeEditProductModal()" class="absolute top-4 right-4 text-zinc-400 hover:text-white font-bold text-lg">✕</button>
      <div class="flex items-center gap-2 mb-4 pb-3 border-b border-zinc-800"><span class="text-amber-400 text-lg">✏️</span><h3 class="text-base font-black uppercase">Editar Producto (Admin)</h3></div>
      <form onsubmit="saveProductEdit(event, '${p.id}')" class="space-y-3.5 text-xs font-mono">
        <div><label class="block text-zinc-400 uppercase font-bold mb-1">Nombre</label><input type="text" id="edit-prod-name" required value="${escapeHTML(p.nombre)}" class="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-2.5 text-white"></div>
        <div class="grid grid-cols-2 gap-3">
          <div><label class="block text-zinc-400 uppercase font-bold mb-1">Precio ($)</label><input type="number" step="0.01" min="0" id="edit-prod-price" required value="${Number(p.precio).toFixed(2)}" class="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-2.5 text-white"></div>
          <div><label class="block text-zinc-400 uppercase font-bold mb-1">Stock</label><input type="number" min="0" id="edit-prod-stock" required value="${p.stock}" class="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-2.5 text-white"></div>
        </div>
        <div><label class="block text-zinc-400 uppercase font-bold mb-1">Categoría</label><input type="text" id="edit-prod-category" required value="${escapeHTML(p.categoria)}" class="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-2.5 text-white"></div>
        <div><label class="block text-zinc-400 uppercase font-bold mb-1">Imagen URL</label><input type="url" id="edit-prod-image" required value="${escapeHTML(p.imagen)}" class="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-2.5 text-white"></div>
        <div><label class="block text-zinc-400 uppercase font-bold mb-1">Descripción</label><textarea id="edit-prod-desc" rows="3" class="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-2.5 text-white">${escapeHTML(p.descripcion || '')}</textarea></div>
        <div class="pt-2 flex gap-2">
          <button type="submit" class="flex-1 py-3 bg-amber-500 hover:bg-amber-400 text-black font-black uppercase rounded-lg text-xs">Guardar Cambios</button>
          <button type="button" onclick="closeEditProductModal()" class="px-4 py-3 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 font-bold uppercase rounded-lg text-xs">Cancelar</button>
        </div>
      </form>
    </div>`;
  modal.style.display = 'flex';
  modal.onclick = (e) => { if (e.target === modal) closeEditProductModal(); };
}

function closeEditProductModal() { $('#admin-edit-modal') && ($('#admin-edit-modal').style.display = 'none'); }

function saveProductEdit(e, id) {
  if (e) e.preventDefault();
  const idx = products.findIndex(p => String(p.id) === String(id));
  if (idx === -1) return;
  products[idx] = {
    ...products[idx],
    nombre: $('#edit-prod-name').value.trim(),
    precio: parseFloat($('#edit-prod-price').value || 0),
    stock: parseInt($('#edit-prod-stock').value || 0),
    categoria: $('#edit-prod-category').value.trim(),
    imagen: $('#edit-prod-image').value.trim(),
    descripcion: $('#edit-prod-desc').value.trim()
  };
  storage('bonez_products', products);
  closeEditProductModal();
  filterProducts();
  showToast(`"${products[idx].nombre}" actualizado`, 'success');
}

function deleteProduct(id) {
  if (currentUser?.role !== 'ADMIN') return;
  const prod = products.find(p => String(p.id) === String(id));
  if (!prod || !confirm(`¿Eliminar permanentemente "${prod.nombre}"?`)) return;
  products = products.filter(p => String(p.id) !== String(id));
  cart = cart.filter(i => String(i.id) !== String(id));
  storage('bonez_products', products);
  storage('bonez_cart', cart);
  renderCartBadge();
  filterProducts();
  showToast(`"${prod.nombre}" eliminado`, 'info');
}

// ==========================================
// 8. DETALLE DE PRODUCTO
// ==========================================
function openProductModal(id) {
  const p = products.find(i => String(i.id) === String(id));
  if (!p) return;
  let modal = $('#product-detail-modal') || document.createElement('div');
  modal.id = 'product-detail-modal';
  modal.className = 'fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4';
  document.body.appendChild(modal);
  const isAdmin = currentUser?.role === 'ADMIN';
  modal.innerHTML = `
    <div class="bg-zinc-900 border border-zinc-800 rounded-2xl max-w-2xl w-full overflow-hidden flex flex-col md:flex-row text-white relative">
      <button onclick="$('#product-detail-modal').style.display='none'" class="absolute top-3 right-3 z-10 w-8 h-8 bg-black/60 rounded-full">✕</button>
      <img src="${p.imagen}" class="md:w-1/2 aspect-square object-cover bg-black">
      <div class="p-6 md:w-1/2 flex flex-col justify-between">
        <div>
          <span class="text-xs uppercase text-zinc-400 font-bold">${escapeHTML(p.categoria)}</span>
          <h2 class="text-xl font-black mt-1 mb-2 uppercase">${escapeHTML(p.nombre)}</h2>
          <p class="text-zinc-400 text-xs mb-4">${escapeHTML(p.descripcion)}</p>
          <span class="text-xs bg-zinc-800 px-2 py-1 rounded text-zinc-300">Stock: ${p.stock}</span>
        </div>
        <div>
          ${isAdmin ? `<div class="mb-4 pt-3 border-t border-zinc-800 grid grid-cols-2 gap-2"><button onclick="openEditProductModal('${p.id}'); $('#product-detail-modal').style.display='none'" class="py-2 bg-amber-500 text-black font-black uppercase rounded-lg text-xs">✏️ Editar</button><button onclick="deleteProduct('${p.id}'); $('#product-detail-modal').style.display='none'" class="py-2 bg-red-600 text-white font-black uppercase rounded-lg text-xs">🗑️ Eliminar</button></div>` : ''}
          <div class="pt-4 border-t border-zinc-800 flex justify-between items-center"><span class="text-2xl font-black">$${Number(p.precio).toFixed(2)}</span><button onclick="addToCart('${p.id}'); $('#product-detail-modal').style.display='none'" class="px-5 py-2.5 bg-white text-black font-black uppercase rounded-lg text-xs">Agregar</button></div>
        </div>
      </div>
    </div>`;
  modal.style.display = 'flex';
}

// ==========================================
// 9. GESTIÓN GLOBAL DE EVENTOS
// ==========================================
function setupEvents() {
  document.addEventListener('submit', (e) => {
    if ($('#view-checkout')?.contains(e.target)) { e.preventDefault(); confirmOrder(); }
  });

  // Detección automática en menús desplegables (<select>)
  document.addEventListener('change', (e) => {
    if (e.target && e.target.tagName === 'SELECT') {
      const catSelect = getCategorySelect();
      if (e.target === catSelect) {
        activeCategory = catSelect.value;
      }
      const sortSelect = getSortSelect();
      if (e.target === sortSelect) {
        activeSort = sortSelect.value;
      }
      filterProducts();
    }
  });

  // Detección en buscador
  document.addEventListener('input', (e) => {
    if (e.target && e.target.matches('#search-input, #search, input[type="search"], input[placeholder*="buscar" i]')) {
      filterProducts();
    }
  });

  // Delegación de clics
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('button, a, [role="button"]');
    if (e.target === $('#auth-modal')) closeAuthModal();
    if (e.target === $('#user-profile-modal')) closeAccountModal();
    if (e.target === $('#admin-edit-modal')) closeEditProductModal();
    if (e.target === getBackdrop()) toggleCart(false);

    // Botones o pestañas de categorías tipo píldora/chip
    const catBtn = e.target.closest('[data-category], .category-btn, .filter-btn');
    if (catBtn) {
      e.preventDefault();
      activeCategory = catBtn.dataset.category || catBtn.textContent.trim().toLowerCase();
      $$('[data-category], .category-btn, .filter-btn').forEach(b => b.classList.remove('active', 'border-white', 'text-white'));
      catBtn.classList.add('active', 'border-white', 'text-white');
      
      const catSelect = getCategorySelect();
      if (catSelect) {
        const targetOption = Array.from(catSelect.options).find(o => 
          o.value.toLowerCase().includes(activeCategory) || 
          o.text.toLowerCase().includes(activeCategory) ||
          activeCategory.includes(o.value.toLowerCase())
        );
        if (targetOption) catSelect.value = targetOption.value;
        else catSelect.selectedIndex = 0;
      }
      filterProducts();
      return;
    }

    if (!btn) return;
    const id = (btn.id || '').toLowerCase(), txt = (btn.textContent || '').trim().toLowerCase();

    if (txt.includes('admin') && btn.closest('#auth-modal')) { e.preventDefault(); return quickFill('admin@bonez.com', 'admin123'); }
    if (txt.includes('cliente') && btn.closest('#auth-modal')) { e.preventDefault(); return quickFill('cliente@bonez.com', 'cliente123'); }

    if (!btn.closest('#auth-modal') && !btn.closest('#admin-edit-modal')) {
      if (id.includes('login') || txt === 'ingresar' || txt === 'login') { e.preventDefault(); return openAuthModal('login'); }
      if (id.includes('register') || txt === 'registrarse') { e.preventDefault(); return openAuthModal('register'); }
    }
    if (btn.closest('#close-cart, [data-close-cart]') || (txt === '✕' && btn.closest('#cart-drawer, aside'))) { e.preventDefault(); return toggleCart(false); }
    if (btn.closest('#cart-btn, #cart-button, [data-cart-button]') && !getDrawer()?.contains(btn)) { e.preventDefault(); return toggleCart(true); }
    if (id.includes('checkout') || txt.includes('pagar')) { if (getDrawer()?.contains(btn)) { e.preventDefault(); return handleProceedCheckout(); } }
    if (id.includes('confirm') || txt.includes('confirmar compra')) { e.preventDefault(); return confirmOrder(); }
    if (txt.includes('imprimir')) { e.preventDefault(); return window.print(); }
    if (txt.includes('volver a la tienda') || txt.includes('seguir comprando')) { e.preventDefault(); return showView('catalog'); }
  });

  window.addEventListener('keydown', (e) => { if (e.key === 'Escape') { toggleCart(false); closeAuthModal(); closeAccountModal(); closeEditProductModal(); } });
}

function showToast(msg, type = 'info') {
  let toast = $('#bonez-toast') || document.createElement('div');
  toast.id = 'bonez-toast';
  document.body.appendChild(toast);
  toast.className = `fixed bottom-5 right-5 z-[10000] px-4 py-3 rounded-xl font-bold text-xs uppercase shadow-2xl transition-all duration-300 flex items-center gap-2 ${type === 'success' ? 'bg-white text-black' : type === 'error' ? 'bg-red-600 text-white' : 'bg-zinc-800 text-white border border-zinc-700'}`;
  toast.textContent = msg;
  toast.classList.remove('translate-y-10', 'opacity-0', 'pointer-events-none');
  setTimeout(() => toast.classList.add('translate-y-10', 'opacity-0', 'pointer-events-none'), 3000);
}

// ==========================================
// 10. EXPORTACIÓN GLOBAL A WINDOW
// ==========================================
Object.assign(window, {
  showView, addToCart, updateCartQty, removeFromCart, toggleCart,
  openCart: () => toggleCart(true), closeCart: () => toggleCart(false),
  openAuthModal, closeAuthModal, switchAuthTab, quickFill, handleAuthSubmit, logoutUser,
  openAccountModal, closeAccountModal, handleProceedToCheckout: handleProceedCheckout,
  proceedToCheckout: handleProceedCheckout, confirmOrder, openProductModal,
  openEditProductModal, closeEditProductModal, saveProductEdit, deleteProduct,
  filterProducts, applyFilters: filterProducts
});