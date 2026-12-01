/**
 * BoneZ Streetwear - Store Engine v3.3
 * Multi-Device User Session, Account Badge, Cart Drawer & Native Flow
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

let products = [...DEFAULT_PRODUCTS];
let cart = storage('bonez_cart') || [];
if (!Array.isArray(cart)) cart = [];
let currentUser = storage('bonez_user') || null;
if (!currentUser || typeof currentUser !== 'object') currentUser = null;

// ==========================================
// 2. INICIALIZACIÓN
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
  seedUsers();
  setupAuthModal();
  initUserSession();
  renderCatalog(products);
  fetchProducts();
  setupEvents();
  renderCartBadge();
  showView('catalog');
});

function seedUsers() {
  let users = storage('bonez_registered_users');
  if (!Array.isArray(users) || !users.length) {
    storage('bonez_registered_users', [...DEFAULT_ACCOUNTS]);
  } else {
    DEFAULT_ACCOUNTS.forEach(def => {
      if (!users.some(u => (u.email || '').toLowerCase() === def.email.toLowerCase())) {
        users.push(def);
      }
    });
    storage('bonez_registered_users', users);
  }
}

async function fetchProducts() {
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
        renderCatalog(products);
      }
    }
  } catch {
    console.warn('Conectando catálogo local...');
  }
}

function renderCatalog(items) {
  const container = $('#products-container') || $('#products-grid') || $('.grid');
  if (!container) return;
  if (!items.length) {
    container.innerHTML = `<p class="col-span-full text-center py-16 text-zinc-500 text-lg">No hay productos coincidentes.</p>`;
    return;
  }
  container.innerHTML = items.map(p => `
    <div class="bg-zinc-900/90 border border-zinc-800 rounded-2xl overflow-hidden shadow-xl hover:border-zinc-600 transition-all flex flex-col group">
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

// ==========================================
// 3. CARRITO DE COMPRAS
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
  if (backdrop) {
    backdrop.classList.toggle('hidden', !isOpening);
    backdrop.style.setProperty('display', isOpening ? 'block' : 'none', 'important');
  }
  if (isOpening) renderCartDrawer();
}

function renderCartBadge() {
  const count = cart.reduce((sum, i) => sum + (parseInt(i.quantity) || 1), 0);
  $$('#cart-btn, #cart-button, [data-cart-button]').forEach(btn => {
    btn.style.position = 'relative';
    if (!btn.querySelector('svg')) btn.innerHTML = `<svg class="w-6 h-6 inline text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"/></svg>`;
    let badge = btn.querySelector('#cart-count') || $('#cart-count');
    if (!badge) {
      badge = document.createElement('span');
      badge.id = 'cart-count';
      badge.className = 'absolute -top-1.5 -right-1.5 bg-red-600 text-white font-black text-[11px] rounded-full w-5 h-5 flex items-center justify-center border-2 border-black pointer-events-none';
      btn.appendChild(badge);
    }
    badge.textContent = count;
    badge.style.display = count > 0 ? 'flex' : 'none';
  });
  $$('.cart-count').forEach(el => { el.textContent = count; });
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
// 4. CONTROL DE VISTAS
// ==========================================
function showView(view) {
  if (typeof view === 'string' && (view.includes('login') || view.includes('auth') || view.includes('register') || view.includes('signin') || view.includes('signup'))) {
    const tab = (view.includes('register') || view.includes('signup')) ? 'register' : 'login';
    openAuthModal(tab);
    return;
  }

  const catalogEl = $('#view-catalog') || $('#catalog-view') || $('#products-container')?.closest('section') || $('#products-container')?.parentElement;
  const checkoutEl = $('#view-checkout') || $('#checkout-view');
  const receiptEl = $('#view-receipt') || $('#receipt-view');
  const ordersEl = $('#view-orders') || $('#orders-view');

  const validViews = ['catalog', 'checkout', 'receipt', 'orders'];
  const targetView = validViews.includes(view) ? view : 'catalog';

  const viewMap = { catalog: catalogEl, checkout: checkoutEl, receipt: receiptEl, orders: ordersEl };

  Object.entries(viewMap).forEach(([k, el]) => {
    if (!el) return;
    const isTarget = (k === targetView);
    el.classList.toggle('hidden', !isTarget);
    el.style.setProperty('display', isTarget ? 'block' : 'none', 'important');
  });

  if (targetView === 'checkout') renderCheckout();
  if (targetView === 'orders') renderOrders();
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
        <div class="flex items-center gap-3">
          <img src="${i.imagen}" class="w-10 h-10 object-cover rounded bg-black">
          <div><p class="font-bold text-white uppercase text-xs">${escapeHTML(i.nombre)}</p><p class="text-zinc-500 text-[11px]">${i.quantity} × $${Number(i.precio).toFixed(2)}</p></div>
        </div>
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
      <div class="flex justify-between border-b border-zinc-800 pb-3 mb-3">
        <div><span class="text-xs font-black text-white">PEDIDO #${o.orderNumber}</span><p class="text-[11px] text-zinc-500">${o.date}</p></div>
        <span class="text-sm font-black text-white">$${o.total.toFixed(2)} USD</span>
      </div>
      ${o.items.map(i => `<div class="text-xs text-zinc-400 flex justify-between"><span>${i.quantity}x ${escapeHTML(i.nombre)}</span><span>$${(i.precio * i.quantity).toFixed(2)}</span></div>`).join('')}
    </div>`).join('');
}

// ==========================================
// 5. AUTENTICACIÓN Y SESIÓN DE USUARIO
// ==========================================
function findAuthButtons() {
  return $$('a, button').filter(el => {
    if (el.closest('#auth-modal') || el.closest('#user-profile-modal') || el.closest('#cart-drawer')) return false;
    const id = (el.id || '').toLowerCase();
    const txt = (el.textContent || '').trim().toLowerCase();
    const href = (el.getAttribute('href') || '').toLowerCase();
    return id.includes('login') || id.includes('register') || id.includes('signup') ||
           txt === 'ingresar' || txt === 'login' || txt === 'registrarse' || txt === 'registro' || txt === 'crear cuenta' ||
           href.includes('login') || href.includes('register');
  });
}

function initUserSession() {
  $$('.bonez-user-badge').forEach(b => b.remove());

  const authBtns = findAuthButtons();
  const navOrders = $('#nav-my-orders') || $('[data-nav="orders"]');
  if (navOrders) navOrders.style.display = currentUser ? 'inline-block' : 'none';

  if (currentUser) {
    let replacedPrimary = false;
    authBtns.forEach(btn => {
      btn.style.display = 'none';

      // Insertar la insignia de usuario sólo una vez en el botón principal
      if (!replacedPrimary) {
        replacedPrimary = true;
        const badge = document.createElement('div');
        badge.className = 'bonez-user-badge flex items-center gap-2 font-mono text-xs';
        badge.innerHTML = `
          <button type="button" onclick="openAccountModal()" class="flex items-center gap-2 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 px-3 py-1.5 rounded-lg transition" title="Ver Mi Cuenta">
            <span class="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            <span class="font-bold text-white uppercase tracking-wider max-w-[120px] truncate">${escapeHTML(currentUser.nombre)}</span>
            <span class="text-[10px] bg-zinc-800 text-zinc-400 px-1 py-0.2 rounded border border-zinc-700">${escapeHTML(currentUser.role || 'CLIENTE')}</span>
          </button>
          <button type="button" onclick="logoutUser()" class="text-red-400 hover:text-red-300 font-bold px-2 py-1.5 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 rounded-lg transition" title="Cerrar Sesión">Salir</button>
        `;
        btn.parentNode.insertBefore(badge, btn);
      }
    });
  } else {
    authBtns.forEach(btn => {
      btn.style.display = '';
    });
  }
}

function openAccountModal() {
  if (!currentUser) return openAuthModal('login');
  let modal = $('#user-profile-modal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'user-profile-modal';
    document.body.appendChild(modal);
  }
  const orders = (storage('bonez_orders') || []).filter(o => o.customerEmail === currentUser.email);

  modal.className = 'fixed inset-0 z-[9999] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 font-mono';
  modal.innerHTML = `
    <div class="bg-zinc-950 border border-zinc-800 w-full max-w-sm rounded-2xl p-6 shadow-2xl relative text-white" onclick="event.stopPropagation()">
      <button type="button" onclick="closeAccountModal()" class="absolute top-4 right-4 text-zinc-400 hover:text-white text-lg font-bold">✕</button>

      <div class="text-center pb-4 border-b border-zinc-800 mb-4">
        <div class="w-14 h-14 bg-zinc-900 border border-zinc-700 rounded-full flex items-center justify-center mx-auto mb-2 text-2xl">👤</div>
        <h3 class="text-base font-black uppercase text-white">${escapeHTML(currentUser.nombre)}</h3>
        <p class="text-xs text-zinc-400 mt-0.5">${escapeHTML(currentUser.email)}</p>
        <span class="inline-block mt-2 text-[10px] bg-zinc-800 text-zinc-300 border border-zinc-700 px-2.5 py-0.5 rounded uppercase font-bold">${escapeHTML(currentUser.role || 'CLIENTE')}</span>
      </div>

      <div class="bg-zinc-900/60 p-3 rounded-lg border border-zinc-800 mb-4 text-xs space-y-2">
        <div class="flex justify-between"><span class="text-zinc-500">Estado:</span><span class="text-emerald-400 font-bold">● Conectado</span></div>
        <div class="flex justify-between"><span class="text-zinc-500">Pedidos realizados:</span><span class="text-white font-bold">${orders.length}</span></div>
      </div>

      <div class="space-y-2">
        <button type="button" onclick="closeAccountModal(); showView('orders');" class="w-full py-2.5 bg-zinc-800 hover:bg-zinc-700 text-white font-bold text-xs uppercase rounded-lg border border-zinc-700 transition">
          📦 Ver Mis Pedidos
        </button>
        <button type="button" onclick="closeAccountModal(); logoutUser();" class="w-full py-2.5 bg-red-600/10 hover:bg-red-600/20 text-red-400 font-bold text-xs uppercase rounded-lg border border-red-500/30 transition">
          Cerrar Sesión
        </button>
      </div>
    </div>
  `;
  modal.style.display = 'flex';
  modal.onclick = (e) => { if (e.target === modal) closeAccountModal(); };
}

function closeAccountModal() {
  const modal = $('#user-profile-modal');
  if (modal) modal.style.display = 'none';
}

function setupAuthModal() {
  let modal = $('#auth-modal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'auth-modal';
    document.body.appendChild(modal);
  }
  modal.className = 'fixed inset-0 z-[9999] bg-black/80 backdrop-blur-sm flex items-center justify-center hidden p-4';
  modal.innerHTML = `
    <div class="bg-zinc-900 border border-zinc-800 w-full max-w-md rounded-2xl p-6 shadow-2xl relative text-white" onclick="event.stopPropagation()">
      <button type="button" onclick="closeAuthModal()" class="absolute top-4 right-4 text-zinc-400 hover:text-white text-xl font-bold p-1">✕</button>
      <div class="flex border-b border-zinc-800 mb-6 gap-4 pb-2">
        <button type="button" id="tab-login" onclick="switchAuthTab('login')" class="text-sm font-black uppercase pb-2 border-b-2 border-white text-white transition">Iniciar Sesión</button>
        <button type="button" id="tab-reg" onclick="switchAuthTab('register')" class="text-sm font-black uppercase pb-2 border-b-2 border-transparent text-zinc-400 hover:text-white transition">Registrarse</button>
      </div>

      <!-- FORMULARIO LOGIN -->
      <form id="form-login" onsubmit="handleAuthSubmit(event, 'login')" class="space-y-4">
        <div>
          <label class="block text-xs font-bold uppercase text-zinc-400 mb-1">Correo Electrónico</label>
          <input type="email" id="login-email" required placeholder="tu@correo.com" autocomplete="email" class="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2.5 text-sm text-white focus:outline-none focus:border-zinc-500">
        </div>
        <div>
          <label class="block text-xs font-bold uppercase text-zinc-400 mb-1">Contraseña</label>
          <input type="password" id="login-password" required placeholder="••••••••" autocomplete="current-password" class="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2.5 text-sm text-white focus:outline-none focus:border-zinc-500">
        </div>
        <button type="submit" class="w-full py-3 bg-white hover:bg-zinc-200 text-black font-black uppercase rounded-lg text-sm tracking-wide transition active:scale-[0.99]">Entrar</button>
        
        <p class="text-center text-xs text-zinc-400 pt-1">
          ¿No tienes cuenta? <button type="button" onclick="switchAuthTab('register')" class="text-white font-bold underline hover:text-zinc-200 ml-1">Regístrate aquí</button>
        </p>

        <div class="pt-4 border-t border-zinc-800 grid grid-cols-2 gap-2">
          <button type="button" onclick="quickFill('admin@bonez.com','admin123')" class="p-2 bg-zinc-800 hover:bg-zinc-700 text-xs font-bold text-emerald-400 rounded-lg border border-zinc-700 transition flex items-center justify-center gap-1.5">🔑 Admin</button>
          <button type="button" onclick="quickFill('cliente@bonez.com','cliente123')" class="p-2 bg-zinc-800 hover:bg-zinc-700 text-xs font-bold text-sky-400 rounded-lg border border-zinc-700 transition flex items-center justify-center gap-1.5">👤 Cliente</button>
        </div>
      </form>

      <!-- FORMULARIO REGISTRO -->
      <form id="form-register" onsubmit="handleAuthSubmit(event, 'register')" class="space-y-4" style="display: none;">
        <div>
          <label class="block text-xs font-bold uppercase text-zinc-400 mb-1">Nombre Completo</label>
          <input type="text" id="reg-name" required placeholder="Ej. Alex BoneZ" autocomplete="name" class="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2.5 text-sm text-white focus:outline-none focus:border-zinc-500">
        </div>
        <div>
          <label class="block text-xs font-bold uppercase text-zinc-400 mb-1">Correo Electrónico</label>
          <input type="email" id="reg-email" required placeholder="ejemplo@correo.com" autocomplete="email" class="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2.5 text-sm text-white focus:outline-none focus:border-zinc-500">
        </div>
        <div>
          <label class="block text-xs font-bold uppercase text-zinc-400 mb-1">Contraseña</label>
          <input type="password" id="reg-password" minlength="4" required placeholder="Mínimo 4 caracteres" autocomplete="new-password" class="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2.5 text-sm text-white focus:outline-none focus:border-zinc-500">
        </div>
        <button type="submit" id="btn-submit-register" class="w-full py-3 bg-white hover:bg-zinc-200 text-black font-black uppercase rounded-lg text-sm tracking-wide transition active:scale-[0.99]">
          Registrarse
        </button>

        <p class="text-center text-xs text-zinc-400 pt-1">
          ¿Ya tienes cuenta? <button type="button" onclick="switchAuthTab('login')" class="text-white font-bold underline hover:text-zinc-200 ml-1">Inicia sesión</button>
        </p>
      </form>
    </div>`;
}

function openAuthModal(tab = 'login') {
  setupAuthModal();
  const modal = $('#auth-modal');
  if (modal) {
    modal.classList.remove('hidden');
    modal.style.setProperty('display', 'flex', 'important');
    switchAuthTab(tab);
  }
}

function closeAuthModal() {
  const modal = $('#auth-modal');
  if (modal) {
    modal.classList.add('hidden');
    modal.style.setProperty('display', 'none', 'important');
  }
}

function switchAuthTab(tab) {
  const isLogin = (tab === 'login');
  const modal = $('#auth-modal');
  if (!modal) return;

  const formLogin = $('#form-login', modal) || $('#form-login');
  const formRegister = $('#form-register', modal) || $('#form-register');

  if (formLogin) {
    formLogin.style.setProperty('display', isLogin ? 'block' : 'none', 'important');
  }
  if (formRegister) {
    formRegister.style.setProperty('display', !isLogin ? 'block' : 'none', 'important');
  }

  const tabLogin = $('#tab-login', modal) || $('#tab-login');
  const tabReg = $('#tab-reg', modal) || $('#tab-reg');

  if (tabLogin) {
    tabLogin.className = `text-sm font-black uppercase pb-2 border-b-2 transition ${isLogin ? 'border-white text-white' : 'border-transparent text-zinc-400 hover:text-white'}`;
  }
  if (tabReg) {
    tabReg.className = `text-sm font-black uppercase pb-2 border-b-2 transition ${!isLogin ? 'border-white text-white' : 'border-transparent text-zinc-400 hover:text-white'}`;
  }
}

// INICIO RÁPIDO: Llenar campos e iniciar sesión automáticamente
function quickFill(e, p) {
  let email = e;
  let pass = p;

  if (!pass || String(e).toLowerCase().includes('admin')) {
    email = 'admin@bonez.com';
    pass = 'admin123';
  } else if (!pass || String(e).toLowerCase().includes('cliente')) {
    email = 'cliente@bonez.com';
    pass = 'cliente123';
  }

  const emailInput = $('#login-email') || $('input[type="email"]');
  const passInput = $('#login-password') || $('input[type="password"]');
  if (emailInput) emailInput.value = email;
  if (passInput) passInput.value = pass;

  handleAuthSubmit(null, 'login');
}

function handleAuthSubmit(e, type) {
  if (e && e.preventDefault) e.preventDefault();
  let users = storage('bonez_registered_users');
  if (!Array.isArray(users)) users = [...DEFAULT_ACCOUNTS];

  const modal = $('#auth-modal') || document;

  if (type === 'login') {
    const email = ($('#login-email', modal)?.value || $('#login-email')?.value || '').trim().toLowerCase();
    const pass = ($('#login-password', modal)?.value || $('#login-password')?.value || '');

    if (!email || !pass) return showToast('Completa los datos de acceso', 'error');

    const matched = users.find(u => (u.email || '').toLowerCase() === email && u.password === pass);
    if (matched) return authSuccess({ nombre: matched.nombre, email: matched.email, role: matched.role || 'CLIENTE' });
    if (email === 'admin@bonez.com' && pass === 'admin123') return authSuccess({ nombre: 'Admin BoneZ', email, role: 'ADMIN' });
    if (email === 'cliente@bonez.com' && pass === 'cliente123') return authSuccess({ nombre: 'Goth Skater', email, role: 'CLIENTE' });
    showToast('Credenciales incorrectas.', 'error');
  } else {
    // PROCESO DE REGISTRO
    const nombre = ($('#reg-name', modal)?.value || $('#reg-name')?.value || '').trim();
    const email = ($('#reg-email', modal)?.value || $('#reg-email')?.value || '').trim().toLowerCase();
    const pass = ($('#reg-password', modal)?.value || $('#reg-password')?.value || '');

    if (!nombre) return showToast('Escribe tu nombre completo.', 'error');
    if (!email || !email.includes('@')) return showToast('Escribe un correo electrónico válido.', 'error');
    if (!pass || pass.length < 4) return showToast('La contraseña debe tener mínimo 4 caracteres.', 'error');

    if (users.some(u => (u.email || '').toLowerCase() === email)) {
      showToast('Ese correo ya está registrado. Inicia sesión.', 'error');
      switchAuthTab('login');
      const loginEmail = $('#login-email');
      if (loginEmail) loginEmail.value = email;
      return;
    }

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
  showToast(`¡Cuenta creada! Bienvenido, ${user.nombre}`, 'success');
}

function logoutUser() {
  currentUser = null;
  localStorage.removeItem('bonez_user');
  initUserSession();
  showView('catalog');
  showToast('Sesión cerrada', 'info');
}

// ==========================================
// 6. DETALLES DE PRODUCTO Y FILTROS
// ==========================================
function openProductModal(id) {
  const p = products.find(i => String(i.id) === String(id));
  if (!p) return;
  let modal = $('#product-detail-modal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'product-detail-modal';
    modal.className = 'fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4';
    document.body.appendChild(modal);
  }
  modal.classList.remove('hidden');
  modal.innerHTML = `
    <div class="bg-zinc-900 border border-zinc-800 rounded-2xl max-w-2xl w-full overflow-hidden flex flex-col md:flex-row text-white relative">
      <button onclick="document.getElementById('product-detail-modal').classList.add('hidden')" class="absolute top-3 right-3 z-10 w-8 h-8 bg-black/60 rounded-full">✕</button>
      <img src="${p.imagen}" class="md:w-1/2 aspect-square object-cover bg-black">
      <div class="p-6 md:w-1/2 flex flex-col justify-between">
        <div><span class="text-xs uppercase text-zinc-400 font-bold">${escapeHTML(p.categoria)}</span><h2 class="text-xl font-black mt-1 mb-2 uppercase">${escapeHTML(p.nombre)}</h2><p class="text-zinc-400 text-xs mb-4">${escapeHTML(p.descripcion)}</p><span class="text-xs bg-zinc-800 px-2 py-1 rounded text-zinc-300">Stock: ${p.stock}</span></div>
        <div class="mt-6 pt-4 border-t border-zinc-800 flex justify-between items-center"><span class="text-2xl font-black">$${Number(p.precio).toFixed(2)}</span><button onclick="addToCart('${p.id}'); document.getElementById('product-detail-modal').classList.add('hidden')" class="px-5 py-2.5 bg-white text-black font-black uppercase rounded-lg text-xs">Agregar</button></div>
      </div>
    </div>`;
}

function filterProducts() {
  const q = ($('#search-input')?.value || '').toLowerCase().trim();
  const cat = $('#category-filter')?.value || 'all';
  const sort = $('#sort-filter')?.value || 'default';
  let res = products.filter(p => (p.nombre.toLowerCase().includes(q) || p.categoria.toLowerCase().includes(q)) && (cat === 'all' || p.categoria.toLowerCase() === cat.toLowerCase()));
  if (sort === 'price-asc') res.sort((a,b) => a.precio - b.precio);
  if (sort === 'price-desc') res.sort((a,b) => b.precio - a.precio);
  if (sort === 'name-asc') res.sort((a,b) => a.nombre.localeCompare(b.nombre));
  renderCatalog(res);
}

// ==========================================
// 7. GESTIÓN DIRECTA DE EVENTOS
// ==========================================
function setupEvents() {
  document.addEventListener('submit', (e) => {
    if ($('#view-checkout')?.contains(e.target)) {
      e.preventDefault();
      confirmOrder();
    }
  });

  document.addEventListener('click', (e) => {
    const authModal = $('#auth-modal');
    if (authModal && e.target === authModal) {
      closeAuthModal();
      return;
    }

    const accountModal = $('#user-profile-modal');
    if (accountModal && e.target === accountModal) {
      closeAccountModal();
      return;
    }

    const backdrop = getBackdrop();
    if (backdrop && (e.target === backdrop || e.target.id === 'cart-backdrop')) {
      toggleCart(false);
      return;
    }

    const btn = e.target.closest('button, a, [role="button"]');
    if (!btn) return;

    const id = (btn.id || '').toLowerCase();
    const txt = (btn.textContent || '').trim().toLowerCase();
    const href = (btn.getAttribute('href') || '').toLowerCase();

    // Detección directa de clics en botones de Admin / Cliente
    if (txt.includes('admin') && (btn.closest('#auth-modal') || id.includes('admin'))) {
      e.preventDefault();
      quickFill('admin@bonez.com', 'admin123');
      return;
    }
    if (txt.includes('cliente') && (btn.closest('#auth-modal') || id.includes('cliente'))) {
      e.preventDefault();
      quickFill('cliente@bonez.com', 'cliente123');
      return;
    }

    // A. Abrir Modal de Ingresar o Registrarse desde el Navbar o Header
    if (!btn.closest('#auth-modal')) {
      if (id.includes('login') || txt === 'ingresar' || txt === 'login' || href.includes('login')) {
        e.preventDefault();
        e.stopPropagation();
        openAuthModal('login');
        return;
      }
      if (id.includes('register') || id.includes('signup') || txt === 'registrarse' || txt === 'registro' || txt === 'crear cuenta' || href.includes('register')) {
        e.preventDefault();
        e.stopPropagation();
        openAuthModal('register');
        return;
      }
    }

    // B. Cerrar Carrito
    if (btn.closest('#close-cart, [data-close-cart]') || (txt === '✕' && btn.closest('#cart-drawer, #cart-sidebar, aside'))) {
      e.preventDefault();
      toggleCart(false);
      return;
    }

    // C. Abrir Carrito
    if (btn.closest('#cart-btn, #cart-button, [data-cart-button]') && !getDrawer()?.contains(btn)) {
      e.preventDefault();
      toggleCart(true);
      return;
    }

    // D. Pagar Ahora / Proceder a Checkout
    if (id === 'proceed-checkout-btn' || id === 'checkout-btn' || txt.includes('pagar') || txt.includes('checkout') || txt.includes('tramitar')) {
      if (getDrawer()?.contains(btn)) {
        e.preventDefault();
        handleProceedCheckout();
        return;
      }
    }

    // E. Confirmar Compra
    if (id === 'btn-confirm-order' || txt.includes('confirmar compra') || txt.includes('finalizar')) {
      const checkoutView = $('#view-checkout') || $('#checkout-view');
      if (!checkoutView || checkoutView.contains(btn)) {
        e.preventDefault();
        confirmOrder();
        return;
      }
    }

    // F. Imprimir Recibo
    if (id === 'btn-print-receipt' || txt.includes('imprimir')) {
      const receiptView = $('#view-receipt');
      if (receiptView && receiptView.contains(btn)) {
        e.preventDefault();
        window.print();
        return;
      }
    }

    // G. Volver al Catálogo
    if (id === 'btn-back-catalog' || txt.includes('volver a la tienda') || txt.includes('seguir comprando')) {
      e.preventDefault();
      showView('catalog');
      return;
    }
  });

  $('#search-input')?.addEventListener('input', filterProducts);
  $('#category-filter')?.addEventListener('change', filterProducts);
  $('#sort-filter')?.addEventListener('change', filterProducts);

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      toggleCart(false);
      closeAuthModal();
      closeAccountModal();
      $('#product-detail-modal')?.classList.add('hidden');
    }
  });
}

function showToast(msg, type = 'info') {
  let toast = $('#bonez-toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'bonez-toast';
    document.body.appendChild(toast);
  }
  toast.className = `fixed bottom-5 right-5 z-[10000] px-4 py-3 rounded-xl font-bold text-xs uppercase shadow-2xl transition-all duration-300 flex items-center gap-2 ${type === 'success' ? 'bg-white text-black' : type === 'error' ? 'bg-red-600 text-white' : 'bg-zinc-800 text-white border border-zinc-700'}`;
  toast.textContent = msg;
  toast.classList.remove('translate-y-10', 'opacity-0', 'pointer-events-none');
  setTimeout(() => toast.classList.add('translate-y-10', 'opacity-0', 'pointer-events-none'), 3000);
}

// ==========================================
// 8. ASIGNACIÓN GLOBAL A WINDOW
// ==========================================
Object.assign(window, {
  showView, addToCart, updateCartQty, removeFromCart, toggleCart,
  openCart: () => toggleCart(true), closeCart: () => toggleCart(false),
  openAuthModal, closeAuthModal, switchAuthTab, quickFill, handleAuthSubmit, logoutUser,
  openAccountModal, closeAccountModal,
  handleProceedToCheckout: handleProceedCheckout, proceedToCheckout: handleProceedCheckout,
  confirmOrder, openProductModal
});