/**
 * BoneZ Streetwear - Store Engine v4.0
 * Smart Dropdowns, Fixed Checkout Confirmation, Live Cart Badge & Admin CRUD
 */

const API_URL = 'https://bonez-streetwear.onrender.com/api';
const $ = (s, ctx = document) => ctx.querySelector(s);
const $$ = (s, ctx = document) => [...ctx.querySelectorAll(s)];
const storage = (k, v) => v === undefined ? JSON.parse(localStorage.getItem(k) || 'null') : localStorage.setItem(k, JSON.stringify(v));
const escapeHTML = (s) => String(s || '').replace(/[&<>"']/g, m => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;' })[m]);
const norm = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();

const DEFAULT_ACCOUNTS = [
  { nombre: "Admin BoneZ", email: "admin@bonez.com", password: "admin123", role: "ADMIN" },
  { nombre: "Goth Skater", email: "cliente@bonez.com", password: "cliente123", role: "CLIENTE" }
];

const DEFAULT_PRODUCTS = [
  { id: 1, nombre: "JEANS SLIM FIT", categoria: "Pantalones", precio: 39.99, stock: 22, descripcion: "Jeans slim fit denim negro.", imagen: "https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&w=600&q=80" },
  { id: 2, nombre: "BONEZ SKULL HOODIE", categoria: "Sudaderas", precio: 64.99, stock: 17, descripcion: "Sudadera 450 GSM de calavera.", imagen: "https://images.unsplash.com/photo-1556905055-8f358a7a47b2?auto=format&fit=crop&w=600&q=80" },
  { id: 3, nombre: "DEATH VALLEY ACID HOODIE", categoria: "Sudaderas", precio: 69.99, stock: 11, descripcion: "Sudadera acid wash relajada.", imagen: "https://images.unsplash.com/photo-1509967419530-da38b4704bc6?auto=format&fit=crop&w=600&q=80" },
  { id: 4, nombre: "CYBER SKELETON HOODIE", categoria: "Sudaderas", precio: 74.99, stock: 10, descripcion: "Chaqueta zip-up biomecánica.", imagen: "https://images.unsplash.com/photo-1578587018452-892bacefd3f2?auto=format&fit=crop&w=600&q=80" },
  { id: 5, nombre: "RIBCAGE ANATOMICAL TEE", categoria: "Camisetas", precio: 34.99, stock: 25, descripcion: "Camiseta oversized anatómica.", imagen: "https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=600&q=80" },
  { id: 6, nombre: "SKELETON PEACE TEE", categoria: "Camisetas", precio: 32.50, stock: 30, descripcion: "Camiseta BoneZ Peace.", imagen: "https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?auto=format&fit=crop&w=600&q=80" },
  { id: 7, nombre: "GRIM REAPER VINTAGE TEE", categoria: "Camisetas", precio: 36.00, stock: 20, descripcion: "Camiseta wash gótica.", imagen: "https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?auto=format&fit=crop&w=600&q=80" },
  { id: 8, nombre: "ETERNAL SPINE TEE", categoria: "Camisetas", precio: 34.00, stock: 15, descripcion: "Camiseta oversized columna.", imagen: "https://images.unsplash.com/photo-1618354691373-d851c5c3a990?auto=format&fit=crop&w=600&q=80" },
  { id: 9, nombre: "TACTICAL CARGO PANTS", categoria: "Pantalones", precio: 140.00, stock: 22, descripcion: "Pantalones cargo 6 bolsillos.", imagen: "https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?auto=format&fit=crop&w=600&q=80" },
  { id: 10, nombre: "SKULL BEANIE", categoria: "Accesorios", precio: 35.00, stock: 14, descripcion: "Gorro canalé con bordado.", imagen: "https://images.unsplash.com/photo-1576871337632-b9aef4c17ab9?auto=format&fit=crop&w=600&q=80" },
  { id: 11, nombre: "SKELETON BALACLAVA", categoria: "Accesorios", precio: 45.00, stock: 8, descripcion: "Pasamontañas técnico.", imagen: "https://images.unsplash.com/photo-1508214751196-bcfd4ca60f91?auto=format&fit=crop&w=600&q=80" },
  { id: 12, nombre: "INDUSTRIAL BELT", categoria: "Accesorios", precio: 40.00, stock: 11, descripcion: "Cinturón de lona táctica 140cm.", imagen: "https://images.unsplash.com/photo-1624222247344-550fb60583dc?auto=format&fit=crop&w=600&q=80" }
];

let products = storage('bonez_products') || [...DEFAULT_PRODUCTS];
let cart = storage('bonez_cart') || [];
let currentUser = storage('bonez_user') || null;
let activeCat = 'all', activeCatText = '', activeSort = 'default';

// ==========================================
// 1. INICIALIZACIÓN
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
  let users = storage('bonez_registered_users') || [];
  DEFAULT_ACCOUNTS.forEach(d => { if (!users.some(u => norm(u.email) === norm(d.email))) users.push(d); });
  storage('bonez_registered_users', users);

  initUserSession();
  const cSel = getCatSelect(), sSel = getSortSelect();
  if (cSel) { activeCat = cSel.value; activeCatText = cSel.options[cSel.selectedIndex]?.text || ''; }
  if (sSel) activeSort = sSel.value;

  renderCatalog(products);
  renderCartBadge();
  setupEvents();
  showView('catalog');

  if (!storage('bonez_products')) {
    fetch(`${API_URL}/productos`).then(r => r.json()).then(data => {
      if (Array.isArray(data) && data.length) {
        products = data.map((p, i) => ({
          id: p.id_producto || p.id || (i + 1),
          nombre: p.nombre_producto || p.nombre || p.name,
          categoria: p.categoria || p.category || 'Streetwear',
          precio: parseFloat(p.precio_unitario || p.precio || p.price || 0),
          stock: parseInt(p.stock ?? 10),
          descripcion: p.descripcion || p.description || '',
          imagen: p.imagen_url || p.imagen || p.image || DEFAULT_PRODUCTS[i % DEFAULT_PRODUCTS.length].imagen
        }));
        storage('bonez_products', products);
        filterProducts();
      }
    }).catch(() => {});
  }
});

// ==========================================
// 2. FILTROS Y ORDEN DE PRODUCTOS
// ==========================================
const isSortSelect = (s) => norm(s?.id + ' ' + s?.name).includes('sort') || norm(s?.id + ' ' + s?.name).includes('orden') || Array.from(s?.options || []).some(o => norm(o.text).includes('precio') || norm(o.value).includes('price'));
const getCatSelect = () => $$('select').find(s => !isSortSelect(s));
const getSortSelect = () => $$('select').find(isSortSelect);

function matchCat(pCat, pName, val, txt) {
  const v = norm(val), t = norm(txt), full = `${v} ${t}`;
  if (!v || v === 'all' || v === '0' || full.includes('tod') || t.startsWith('cat')) return true;

  const cat = norm(pCat), name = norm(pName);
  const KEYS = {
    sudaderas: ['hoodie', 'sudadera', 'buzo', 'sweater', 'sueter', '2'],
    camisetas: ['camiset', 'tee', 'shirt', 'top', 'remera', 'playera', '1'],
    pantalones: ['pantalon', 'pants', 'jean', 'cargo', 'denim', 'bottom', '3'],
    chaquetas: ['chaqueta', 'jacket', 'vest', 'chaleco', 'outerwear', '4'],
    accesorios: ['accesorio', 'gorro', 'beanie', 'belt', 'cinturon', 'balaclava', 'hat', '5']
  };

  for (const [key, aliases] of Object.entries(KEYS)) {
    if (aliases.some(a => full.includes(a))) {
      return cat.includes(key) || aliases.some(a => cat.includes(a) || name.includes(a));
    }
  }
  return cat.includes(v) || name.includes(v);
}

function filterProducts() {
  const q = norm($('#search-input, #search, input[type="search"]')?.value);
  let res = products.filter(p => (!q || norm(p.nombre).includes(q) || norm(p.categoria).includes(q)) && matchCat(p.categoria, p.nombre, activeCat, activeCatText));

  const s = norm(activeSort);
  if (s.includes('menor') || s.includes('asc') || s.includes('low')) res.sort((a, b) => a.precio - b.precio);
  else if (s.includes('mayor') || s.includes('desc') || s.includes('high')) res.sort((a, b) => b.precio - a.precio);
  else if (s.includes('a-z') || s.includes('alfa')) res.sort((a, b) => a.nombre.localeCompare(b.nombre));
  else if (s.includes('z-a')) res.sort((a, b) => b.nombre.localeCompare(a.nombre));

  renderCatalog(res);
}

function renderCatalog(items) {
  const box = $('#products-container, #products-grid, .grid');
  if (!box) return;
  if (!items.length) { box.innerHTML = `<p class="col-span-full text-center py-16 text-zinc-500 text-lg">No hay productos coincidentes.</p>`; return; }

  const isAdmin = currentUser?.role === 'ADMIN';
  box.innerHTML = items.map(p => `
    <div class="bg-zinc-900/90 border border-zinc-800 rounded-2xl overflow-hidden shadow-xl hover:border-zinc-600 transition flex flex-col group relative">
      ${isAdmin ? `
        <div class="absolute top-3 right-3 z-20 flex gap-1.5 bg-black/80 backdrop-blur-md p-1.5 rounded-xl border border-zinc-700">
          <button type="button" onclick="event.stopPropagation(); openEditProductModal('${p.id}')" class="px-2 py-1 bg-amber-500/20 hover:bg-amber-500 text-amber-300 hover:text-black font-bold text-xs rounded transition">✏️</button>
          <button type="button" onclick="event.stopPropagation(); deleteProduct('${p.id}')" class="px-2 py-1 bg-red-600/20 hover:bg-red-600 text-red-300 hover:text-white font-bold text-xs rounded transition">🗑️</button>
        </div>` : ''}
      <div class="relative aspect-square bg-black">
        <img src="${p.imagen}" alt="${escapeHTML(p.nombre)}" class="w-full h-full object-cover group-hover:scale-105 transition duration-500" loading="lazy">
        <span class="absolute top-3 left-3 bg-black/80 text-[10px] font-bold px-2.5 py-1 rounded text-zinc-300 border border-zinc-700">${p.stock} DISP.</span>
      </div>
      <div class="p-5 flex-1 flex flex-col justify-between">
        <div><span class="text-xs uppercase font-semibold text-zinc-400">${escapeHTML(p.categoria)}</span><h3 class="text-lg font-black text-white mt-1 uppercase line-clamp-1">${escapeHTML(p.nombre)}</h3></div>
        <div class="mt-4 pt-4 border-t border-zinc-800 flex items-center justify-between">
          <div><span class="text-xs text-zinc-400 block font-medium">PRECIO</span><span class="text-xl font-black text-white">$${Number(p.precio).toFixed(2)}</span></div>
          <div class="flex gap-2">
            <button type="button" onclick="openProductModal('${p.id}')" class="px-3 py-2 bg-zinc-800 hover:bg-zinc-700 text-xs font-bold text-white rounded-lg border border-zinc-700">Ver</button>
            <button type="button" onclick="addToCart('${p.id}')" class="w-9 h-9 bg-white hover:bg-zinc-200 text-black font-bold rounded-lg active:scale-95 text-lg">+</button>
          </div>
        </div>
      </div>
    </div>`).join('');
}

// ==========================================
// 3. CARRITO DE COMPRAS
// ==========================================
const getDrawer = () => $('#cart-drawer, #cart-sidebar, aside');
const getBackdrop = () => $('#cart-backdrop, #backdrop');

function toggleCart(open) {
  const d = getDrawer(), b = getBackdrop();
  if (!d) return;
  const show = open ?? (d.classList.contains('translate-x-full') || d.style.display === 'none');
  d.classList.toggle('translate-x-full', !show);
  d.style.setProperty('transform', show ? 'translateX(0%)' : 'translateX(100%)', 'important');
  d.style.setProperty('display', show ? 'flex' : 'none', 'important');
  if (b) b.style.setProperty('display', show ? 'block' : 'none', 'important');
  if (show) renderCartDrawer();
}

function renderCartBadge() {
  const count = cart.reduce((sum, i) => sum + (parseInt(i.quantity) || 1), 0);
  const badges = $$('#cart-count, .cart-count, [data-cart-count], #cart-counter');
  badges.forEach(b => {
    b.textContent = count;
    b.style.display = count > 0 ? 'inline-flex' : 'none';
  });

  $$('#cart-btn, #cart-button, #cart, [data-cart-button], a[href*="cart"]').forEach(btn => {
    let b = btn.querySelector('#cart-count, .cart-count');
    if (!b && !badges.length) {
      b = document.createElement('span');
      b.id = 'cart-count';
      b.className = 'absolute -top-1.5 -right-1.5 bg-red-600 text-white font-black text-[11px] rounded-full w-5 h-5 flex items-center justify-center border-2 border-black pointer-events-none';
      btn.style.position = 'relative';
      btn.appendChild(b);
    }
    if (b) {
      b.textContent = count;
      b.style.display = count > 0 ? 'inline-flex' : 'none';
    }
  });
}

function addToCart(id) {
  const prod = products.find(p => String(p.id) === String(id));
  if (!prod) return;
  const item = cart.find(i => String(i.id) === String(id));
  if (item) {
    if (item.quantity >= prod.stock) return showToast(`Stock máximo (${prod.stock})`, 'error');
    item.quantity++;
  } else {
    cart.push({ ...prod, quantity: 1 });
  }

  storage('bonez_cart', cart);
  renderCartBadge();
  renderCartDrawer();
  showToast(`+1 "${prod.nombre}"`, 'success');
}

function updateCartQty(id, delta) {
  const item = cart.find(i => String(i.id) === String(id));
  if (!item) return;
  item.quantity += delta;
  if (item.quantity <= 0) cart = cart.filter(i => String(i.id) !== String(id));
  storage('bonez_cart', cart);
  renderCartBadge();
  renderCartDrawer();
}

function removeFromCart(id) {
  cart = cart.filter(i => String(i.id) !== String(id));
  storage('bonez_cart', cart);
  renderCartBadge();
  renderCartDrawer();
  showToast('Eliminado', 'info');
}

function renderCartDrawer() {
  const box = $('#cart-items-container, #cart-items');
  const total = cart.reduce((s, i) => s + (i.precio * i.quantity), 0);
  const totalEl = $('#cart-total-price, #cart-total');
  if (totalEl) totalEl.textContent = `$${total.toFixed(2)}`;
  if (!box) return;
  if (!cart.length) { box.innerHTML = `<div class="text-center py-20 text-zinc-500 font-bold">Carrito vacío</div>`; return; }

  box.innerHTML = cart.map(i => `
    <div class="flex items-center gap-3 bg-zinc-900/60 p-3 rounded-xl border border-zinc-800">
      <img src="${i.imagen}" class="w-14 h-14 object-cover rounded-lg bg-black">
      <div class="flex-1 min-w-0">
        <h4 class="text-xs font-bold text-white uppercase truncate">${escapeHTML(i.nombre)}</h4>
        <span class="text-xs text-zinc-400 font-semibold">$${Number(i.precio).toFixed(2)}</span>
        <div class="flex items-center gap-2 mt-2">
          <button type="button" onclick="updateCartQty('${i.id}', -1)" class="w-5 h-5 bg-zinc-800 text-white rounded text-xs font-bold">-</button>
          <span class="text-xs font-bold text-white">${i.quantity}</span>
          <button type="button" onclick="updateCartQty('${i.id}', 1)" class="w-5 h-5 bg-zinc-800 text-white rounded text-xs font-bold">+</button>
        </div>
      </div>
      <button type="button" onclick="removeFromCart('${i.id}')" class="text-zinc-500 hover:text-red-400">✕</button>
    </div>`).join('');
}

// ==========================================
// 4. VISTAS, CHECKOUT Y CONFIRMAR COMPRA
// ==========================================
function showView(view) {
  const views = { catalog: $('#view-catalog, #catalog-view'), checkout: $('#view-checkout'), receipt: $('#view-receipt'), orders: $('#view-orders') };
  const target = views[view] ? view : 'catalog';
  Object.entries(views).forEach(([k, el]) => {
    if (!el) return;
    const isT = k === target;
    el.classList.toggle('hidden', !isT);
    el.style.setProperty('display', isT ? 'block' : 'none', 'important');
  });

  if (target === 'checkout') renderCheckout();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function handleProceedCheckout() {
  if (!cart.length) return showToast('El carrito está vacío.', 'error');
  if (!currentUser) {
    showToast('Inicia sesión para comprar.', 'info');
    toggleCart(false);
    return openAuthModal('login');
  }
  toggleCart(false);
  showView('checkout');
}

function renderCheckout() {
  const list = $('#checkout-items-list, #checkout-items');
  const sub = cart.reduce((s, i) => s + (i.precio * i.quantity), 0);
  if (list) {
    list.innerHTML = cart.map(i => `
      <div class="flex justify-between items-center py-2 border-b border-zinc-800 text-xs">
        <div class="flex items-center gap-2">
          <img src="${i.imagen}" class="w-8 h-8 rounded object-cover bg-black">
          <span>${i.quantity}x ${escapeHTML(i.nombre)}</span>
        </div>
        <span class="font-bold text-white">$${(i.precio * i.quantity).toFixed(2)}</span>
      </div>`).join('');
  }
  $$('#checkout-subtotal, #checkout-total').forEach(e => {
    if (e) e.textContent = `$${sub.toFixed(2)}`;
  });
}

function confirmOrder() {
  if (!currentUser) {
    showToast('Inicia sesión para completar la compra.', 'error');
    return openAuthModal('login');
  }
  if (!cart.length) {
    showToast('No hay productos en el carrito.', 'error');
    return showView('catalog');
  }

  const total = cart.reduce((s, i) => s + (i.precio * i.quantity), 0);
  const order = {
    orderNumber: 'BNZ-' + Math.floor(100000 + Math.random() * 900000),
    date: new Date().toLocaleDateString('es-ES', { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' }),
    customer: currentUser.nombre,
    customerEmail: currentUser.email,
    items: [...cart],
    total
  };

  const orders = storage('bonez_orders') || [];
  orders.unshift(order);
  storage('bonez_orders', orders);

  // Guardar en backend silenciosamente
  fetch(`${API_URL}/pedidos`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(order)
  }).catch(() => {});

  // Vaciar carrito
  cart = [];
  storage('bonez_cart', cart);
  renderCartBadge();
  renderCartDrawer();

  // Actualizar recibo
  if ($('#receipt-order-id')) $('#receipt-order-id').textContent = `#${order.orderNumber}`;
  if ($('#receipt-date')) $('#receipt-date').textContent = order.date;
  if ($('#receipt-customer')) $('#receipt-customer').textContent = `${order.customer} (${order.customerEmail})`;
  if ($('#receipt-total')) $('#receipt-total').textContent = `$${order.total.toFixed(2)} USD`;
  if ($('#receipt-items')) {
    $('#receipt-items').innerHTML = order.items.map(i => `
      <div class="flex justify-between py-1.5 border-b border-zinc-200 text-zinc-900 text-xs">
        <span>${i.quantity}x ${escapeHTML(i.nombre)}</span>
        <b>$${(i.precio * i.quantity).toFixed(2)}</b>
      </div>`).join('');
  }

  showView('receipt');
  showToast('¡Compra realizada con éxito!', 'success');
}

// ==========================================
// 5. AUTENTICACIÓN Y SESIONES
// ==========================================
function initUserSession() {
  $$('.bonez-user-badge').forEach(b => b.remove());
  const btns = $$('a, button').filter(e => {
    if (e.closest('#auth-modal, #user-profile-modal, #cart-drawer, #admin-edit-modal')) return false;
    const t = norm(e.id + ' ' + e.textContent);
    return t.includes('login') || t.includes('ingresar') || t.includes('registrarse');
  });

  if (currentUser) {
    btns.forEach((b, idx) => {
      b.style.display = 'none';
      if (idx === 0) {
        const badge = document.createElement('div');
        badge.className = 'bonez-user-badge flex items-center gap-2 font-mono text-xs';
        badge.innerHTML = `
          <button type="button" onclick="openAccountModal()" class="flex items-center gap-2 bg-zinc-900 border border-zinc-800 px-3 py-1.5 rounded-lg">
            <span class="w-2 h-2 rounded-full ${currentUser.role === 'ADMIN' ? 'bg-amber-400' : 'bg-emerald-400'} animate-pulse"></span>
            <span class="font-bold text-white uppercase">${escapeHTML(currentUser.nombre)}</span>
          </button>
          <button type="button" onclick="logoutUser()" class="text-red-400 font-bold px-2 py-1.5 bg-zinc-900 border border-zinc-800 rounded-lg">Salir</button>
        `;
        b.parentNode.insertBefore(badge, b);
      }
    });
  } else {
    btns.forEach(b => b.style.display = '');
  }
}

function openAccountModal() {
  let m = $('#user-profile-modal') || document.createElement('div');
  m.id = 'user-profile-modal';
  m.className = 'fixed inset-0 z-[9999] bg-black/80 flex items-center justify-center p-4 font-mono';
  m.innerHTML = `
    <div class="bg-zinc-950 border border-zinc-800 w-full max-w-sm rounded-2xl p-6 text-white text-xs space-y-4">
      <div class="flex justify-between font-black text-sm uppercase"><span>Mi Cuenta</span><button type="button" onclick="$('#user-profile-modal').style.display='none'">✕</button></div>
      <p><b>Nombre:</b> ${escapeHTML(currentUser.nombre)}</p>
      <p><b>Email:</b> ${escapeHTML(currentUser.email)}</p>
      <p><b>Rol:</b> <span class="text-amber-400 font-bold">${currentUser.role}</span></p>
      <button type="button" onclick="logoutUser(); $('#user-profile-modal').style.display='none'" class="w-full py-2.5 bg-red-600/20 text-red-400 font-bold rounded-lg uppercase">Cerrar Sesión</button>
    </div>`;
  m.style.display = 'flex';
  document.body.appendChild(m);
}

function openAuthModal(tab = 'login') {
  let m = $('#auth-modal') || document.createElement('div');
  m.id = 'auth-modal';
  m.className = 'fixed inset-0 z-[9999] bg-black/80 flex items-center justify-center p-4';
  m.innerHTML = `
    <div class="bg-zinc-900 border border-zinc-800 w-full max-w-sm rounded-2xl p-6 text-white relative">
      <button type="button" onclick="$('#auth-modal').style.display='none'" class="absolute top-4 right-4">✕</button>
      <div class="flex gap-4 border-b border-zinc-800 pb-2 mb-4 text-xs font-black uppercase">
        <button type="button" id="t-log" onclick="switchAuthTab('login')" class="pb-1 border-b-2 border-white">Ingresar</button>
        <button type="button" id="t-reg" onclick="switchAuthTab('register')" class="pb-1 border-b-2 border-transparent text-zinc-400">Registrarse</button>
      </div>
      <form id="f-log" onsubmit="handleAuth(event, 'login')" class="space-y-3">
        <input type="email" id="l-email" placeholder="Email" required class="w-full bg-zinc-950 border border-zinc-800 rounded p-2 text-xs text-white">
        <input type="password" id="l-pass" placeholder="Contraseña" required class="w-full bg-zinc-950 border border-zinc-800 rounded p-2 text-xs text-white">
        <button type="submit" class="w-full py-2.5 bg-white text-black font-bold uppercase text-xs rounded">Entrar</button>
        <div class="grid grid-cols-2 gap-2 pt-2 border-t border-zinc-800">
          <button type="button" onclick="quickFill('admin@bonez.com','admin123')" class="p-2 bg-zinc-800 text-amber-400 font-bold text-xs rounded">Admin</button>
          <button type="button" onclick="quickFill('cliente@bonez.com','cliente123')" class="p-2 bg-zinc-800 text-sky-400 font-bold text-xs rounded">Cliente</button>
        </div>
      </form>
      <form id="f-reg" onsubmit="handleAuth(event, 'register')" class="space-y-3 hidden">
        <input type="text" id="r-name" placeholder="Nombre completo" required class="w-full bg-zinc-950 border border-zinc-800 rounded p-2 text-xs text-white">
        <input type="email" id="r-email" placeholder="Email" required class="w-full bg-zinc-950 border border-zinc-800 rounded p-2 text-xs text-white">
        <input type="password" id="r-pass" placeholder="Contraseña" minlength="4" required class="w-full bg-zinc-950 border border-zinc-800 rounded p-2 text-xs text-white">
        <button type="submit" class="w-full py-2.5 bg-white text-black font-bold uppercase text-xs rounded">Registrarme</button>
      </form>
    </div>`;
  m.style.display = 'flex';
  document.body.appendChild(m);
  switchAuthTab(tab);
}

function switchAuthTab(t) {
  const isL = t === 'login';
  $('#f-log')?.classList.toggle('hidden', !isL);
  $('#f-reg')?.classList.toggle('hidden', isL);
  if ($('#t-log')) $('#t-log').className = `pb-1 border-b-2 ${isL ? 'border-white text-white' : 'border-transparent text-zinc-400'}`;
  if ($('#t-reg')) $('#t-reg').className = `pb-1 border-b-2 ${!isL ? 'border-white text-white' : 'border-transparent text-zinc-400'}`;
}

function quickFill(e, p) {
  if ($('#l-email')) $('#l-email').value = e;
  if ($('#l-pass')) $('#l-pass').value = p;
  handleAuth(null, 'login');
}

function handleAuth(e, type) {
  if (e) e.preventDefault();
  let users = storage('bonez_registered_users') || [...DEFAULT_ACCOUNTS];
  if (type === 'login') {
    const em = norm($('#l-email')?.value), ps = $('#l-pass')?.value || '';
    const u = users.find(x => norm(x.email) === em && x.password === ps);
    if (!u) return showToast('Credenciales incorrectas.', 'error');
    currentUser = { nombre: u.nombre, email: u.email, role: u.role || 'CLIENTE' };
  } else {
    const nm = $('#r-name')?.value.trim(), em = norm($('#r-email')?.value), ps = $('#r-pass')?.value || '';
    if (!nm || !em.includes('@') || ps.length < 4) return showToast('Datos incompletos.', 'error');
    if (users.some(x => norm(x.email) === em)) return showToast('El correo ya existe.', 'error');
    currentUser = { nombre: nm, email: em, password: ps, role: 'CLIENTE' };
    users.push(currentUser);
    storage('bonez_registered_users', users);
  }
  storage('bonez_user', currentUser);
  initUserSession();
  filterProducts();
  if ($('#auth-modal')) $('#auth-modal').style.display = 'none';
  showToast(`¡Bienvenido, ${currentUser.nombre}!`, 'success');
}

function logoutUser() {
  currentUser = null;
  localStorage.removeItem('bonez_user');
  initUserSession();
  filterProducts();
  showView('catalog');
  showToast('Sesión cerrada', 'info');
}

// ==========================================
// 6. GESTIÓN ADMIN (CRUD)
// ==========================================
function openEditProductModal(id) {
  const p = products.find(x => String(x.id) === String(id));
  if (!p) return;
  let m = $('#admin-edit-modal') || document.createElement('div');
  m.id = 'admin-edit-modal';
  m.className = 'fixed inset-0 z-[10000] bg-black/85 flex items-center justify-center p-4';
  m.innerHTML = `
    <div class="bg-zinc-950 border border-zinc-800 rounded-2xl p-6 max-w-sm w-full text-white text-xs font-mono space-y-3">
      <div class="flex justify-between font-black uppercase text-amber-400"><span>Editar Producto</span><button type="button" onclick="$('#admin-edit-modal').style.display='none'">✕</button></div>
      <input id="ed-nom" value="${escapeHTML(p.nombre)}" class="w-full bg-zinc-900 border border-zinc-800 p-2 rounded text-white">
      <div class="grid grid-cols-2 gap-2">
        <input id="ed-pre" type="number" step="0.01" value="${p.precio}" class="w-full bg-zinc-900 border border-zinc-800 p-2 rounded text-white">
        <input id="ed-stk" type="number" value="${p.stock}" class="w-full bg-zinc-900 border border-zinc-800 p-2 rounded text-white">
      </div>
      <input id="ed-cat" value="${escapeHTML(p.categoria)}" class="w-full bg-zinc-900 border border-zinc-800 p-2 rounded text-white">
      <input id="ed-img" value="${escapeHTML(p.imagen)}" class="w-full bg-zinc-900 border border-zinc-800 p-2 rounded text-white">
      <button type="button" onclick="saveEdit('${p.id}')" class="w-full py-2.5 bg-amber-500 text-black font-black uppercase rounded">Guardar</button>
    </div>`;
  m.style.display = 'flex';
  document.body.appendChild(m);
}

function saveEdit(id) {
  const idx = products.findIndex(p => String(p.id) === String(id));
  if (idx === -1) return;
  products[idx] = {
    ...products[idx],
    nombre: $('#ed-nom').value.trim(),
    precio: parseFloat($('#ed-pre').value || 0),
    stock: parseInt($('#ed-stk').value || 0),
    categoria: $('#ed-cat').value.trim(),
    imagen: $('#ed-img').value.trim()
  };
  storage('bonez_products', products);
  if ($('#admin-edit-modal')) $('#admin-edit-modal').style.display = 'none';
  filterProducts();
  showToast('Actualizado', 'success');
}

function deleteProduct(id) {
  if (!confirm('¿Eliminar producto?')) return;
  products = products.filter(p => String(p.id) !== String(id));
  cart = cart.filter(i => String(i.id) !== String(id));
  storage('bonez_products', products);
  storage('bonez_cart', cart);
  renderCartBadge();
  filterProducts();
  showToast('Eliminado', 'info');
}

function openProductModal(id) {
  const p = products.find(i => String(i.id) === String(id));
  if (!p) return;
  let m = $('#product-detail-modal') || document.createElement('div');
  m.id = 'product-detail-modal';
  m.className = 'fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4';
  m.innerHTML = `
    <div class="bg-zinc-900 border border-zinc-800 rounded-2xl max-w-lg w-full overflow-hidden text-white relative flex flex-col md:flex-row">
      <button type="button" onclick="$('#product-detail-modal').style.display='none'" class="absolute top-2 right-2 text-xl font-bold">✕</button>
      <img src="${p.imagen}" class="w-full md:w-1/2 aspect-square object-cover">
      <div class="p-5 flex flex-col justify-between md:w-1/2 space-y-4">
        <div><span class="text-xs text-zinc-400 uppercase">${p.categoria}</span><h2 class="text-lg font-black uppercase">${p.nombre}</h2><p class="text-xs text-zinc-400 mt-2">${p.descripcion}</p></div>
        <div class="flex justify-between items-center"><span class="text-xl font-black">$${p.precio.toFixed(2)}</span><button type="button" onclick="addToCart('${p.id}'); $('#product-detail-modal').style.display='none'" class="px-4 py-2 bg-white text-black font-bold uppercase text-xs rounded">Agregar</button></div>
      </div>
    </div>`;
  m.style.display = 'flex';
  document.body.appendChild(m);
}

// ==========================================
// 7. EVENTOS GLOBALES
// ==========================================
function setupEvents() {
  // Manejador para cuando se presiona Enter o Submit en el formulario de pago
  document.addEventListener('submit', (e) => {
    if (e.target.closest('#view-checkout, #checkout-form') || e.target.id === 'checkout-form') {
      e.preventDefault();
      confirmOrder();
    }
  });

  // Filtros de selector
  document.addEventListener('change', (e) => {
    if (e.target?.tagName === 'SELECT') {
      if (isSortSelect(e.target)) activeSort = e.target.value;
      else { activeCat = e.target.value; activeCatText = e.target.options[e.target.selectedIndex]?.text || ''; }
      filterProducts();
    }
  });

  // Buscador
  document.addEventListener('input', (e) => {
    if (e.target.matches('#search-input, #search, input[type="search"]')) filterProducts();
  });

  // Delegación de clics
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('button, a');
    if (!btn) return;
    const txt = norm(btn.textContent), id = norm(btn.id);

    // 1. Botones de categoría tipo píldora/chip
    const catBtn = btn.closest('[data-category], .category-btn');
    if (catBtn) {
      e.preventDefault();
      activeCat = catBtn.dataset.category || norm(catBtn.textContent);
      activeCatText = activeCat;
      const cs = getCatSelect();
      if (cs) {
        const opt = Array.from(cs.options).find(o => norm(o.value + ' ' + o.text).includes(activeCat));
        if (opt) cs.value = opt.value;
      }
      filterProducts();
      return;
    }

    // 2. Modales Auth
    if (id.includes('login') || txt === 'ingresar') return openAuthModal('login');
    if (id.includes('register') || txt === 'registrarse') return openAuthModal('register');

    // 3. Carrito Drawer
    if (btn.closest('#cart-btn, #cart-button, #cart, [data-cart-button]') && !getDrawer()?.contains(btn)) {
      e.preventDefault();
      return toggleCart(true);
    }
    if (btn.closest('#close-cart') || (txt === '✕' && btn.closest('#cart-drawer, aside'))) {
      e.preventDefault();
      return toggleCart(false);
    }

    // 4. CONFIRMAR COMPRA en la vista de Checkout
    const isInsideCheckout = btn.closest('#view-checkout') || $('#view-checkout')?.style.display === 'block';
    if (isInsideCheckout && (id.includes('confirm') || txt.includes('confirmar') || txt.includes('finalizar') || txt.includes('comprar') || txt.includes('pedido'))) {
      e.preventDefault();
      return confirmOrder();
    }

    // 5. Botón de proceder al Checkout desde el Carrito
    if (btn.closest('#cart-drawer, aside') && (id.includes('checkout') || txt.includes('pagar') || txt.includes('confirmar') || txt.includes('comprar'))) {
      e.preventDefault();
      return handleProceedCheckout();
    }

    // 6. Navegación
    if (txt.includes('seguir comprando') || txt.includes('volver a la tienda') || txt.includes('volver al catalogo')) {
      e.preventDefault();
      return showView('catalog');
    }
  });
}

function showToast(msg, type = 'info') {
  let t = $('#bonez-toast') || document.createElement('div');
  t.id = 'bonez-toast';
  t.className = `fixed bottom-5 right-5 z-[10000] px-4 py-2.5 rounded-xl font-bold text-xs uppercase shadow-2xl transition duration-300 ${type === 'success' ? 'bg-white text-black' : type === 'error' ? 'bg-red-600 text-white' : 'bg-zinc-800 text-white'}`;
  t.textContent = msg;
  document.body.appendChild(t);
  setTimeout(() => t.remove(), 2500);
}

// ==========================================
// 8. EXPORTACIÓN A WINDOW
// ==========================================
Object.assign(window, {
  addToCart, updateCartQty, removeFromCart, toggleCart, openAuthModal,
  quickFill, handleAuth, logoutUser, openAccountModal, openProductModal,
  openEditProductModal, saveEdit, deleteProduct, filterProducts, confirmOrder,
  proceedToCheckout: handleProceedCheckout, handleProceedCheckout, showView, renderCartBadge
});