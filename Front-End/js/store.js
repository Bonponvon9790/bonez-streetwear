/**
 * BONEZ STREETWEAR - STORE ENGINE v3.7
 * Smart Category Filters & Sorting + Admin CRUD + Cart + Protected Checkout
 */

const API_URL = 'https://bonez-streetwear.onrender.com/api';

const DEFAULT_PRODUCTS = [
  { id: 1, nombre: 'Oversized Heavyweight Tee', precio: 34.99, categoria: 'Camisetas', stock: 15, imagen: 'img/1.png' },
  { id: 2, nombre: 'Acid Wash Cargo Pants', precio: 64.99, categoria: 'Pantalones', stock: 10, imagen: 'img/2.png' },
  { id: 3, nombre: 'Vintage Boxy Hoodie', precio: 59.99, categoria: 'Sudaderas', stock: 8, imagen: 'img/3.png' },
  { id: 4, nombre: 'Distressed Denim Jacket', precio: 89.99, categoria: 'Chaquetas', stock: 5, imagen: 'img/4.png' },
  { id: 5, nombre: 'Cyberpunk Graphic Longsleeve', precio: 39.99, categoria: 'Camisetas', stock: 12, imagen: 'img/5.png' },
  { id: 6, nombre: 'Tactical Utility Vest', precio: 49.99, categoria: 'Chaquetas', stock: 7, imagen: 'img/6.png' },
  { id: 7, nombre: 'Washed Black Beanie', precio: 24.99, categoria: 'Accesorios', stock: 20, imagen: 'img/7.png' },
  { id: 8, nombre: 'Wide Leg Skate Jeans', precio: 69.99, categoria: 'Pantalones', stock: 9, imagen: 'img/8.png' }
];

const PRESET_ACCOUNTS = [
  { nombre: 'Admin BoneZ', email: 'admin@bonez.com', password: 'admin123', role: 'ADMIN' },
  { nombre: 'Cliente BoneZ', email: 'cliente@bonez.com', password: 'cliente123', role: 'CLIENTE' }
];

// Estado global en memoria
let products = [];
let cart = JSON.parse(localStorage.getItem('bonez_cart')) || [];
let currentUser = JSON.parse(localStorage.getItem('bonez_user')) || null;
let registeredUsers = JSON.parse(localStorage.getItem('bonez_registered_users')) || [];
let activeCategoryFilter = '';

// ==========================================
// 1. INICIALIZACIÓN DE LA TIENDA
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
  initProducts();
  initCartUI();
  initAuthUI();
  initFilterAndSortListeners();
  initAdminModal();
  updateAuthHeader();
  fetchProductsFromBackend();
});

function initProducts() {
  const localProducts = localStorage.getItem('bonez_products');
  if (localProducts) {
    try {
      products = JSON.parse(localProducts);
    } catch (e) {
      products = [...DEFAULT_PRODUCTS];
    }
  } else {
    products = [...DEFAULT_PRODUCTS];
    saveProducts();
  }
  filterProducts();
}

function saveProducts() {
  localStorage.setItem('bonez_products', JSON.stringify(products));
}

async function fetchProductsFromBackend() {
  try {
    const res = await fetch(`${API_URL}/productos`, { cache: 'no-store' });
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data) && data.length > 0) {
        if (!localStorage.getItem('bonez_products')) {
          products = data;
          saveProducts();
          filterProducts();
        }
      }
    }
  } catch (err) {
    console.log('Modo offline / fallback activo.');
  }
}

// ==========================================
// 2. MOTOR DE FILTRADO Y ORDENAMIENTO INTELIGENTE
// ==========================================
function normalizeStr(str) {
  return (str || '')
    .toString()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

function matchCategory(product, selected) {
  const s = normalizeStr(selected);
  if (!s || s === 'all' || s === 'todos' || s === 'todas' || s === '0' || s.includes('todas las') || s.includes('todos los')) {
    return true;
  }

  const cat = normalizeStr(product.categoria || product.category || '');
  const name = normalizeStr(product.nombre || product.name || '');
  const desc = normalizeStr(product.descripcion || product.description || '');
  const catId = String(product.categoria_id || product.id_categoria || '');

  // Coincidencia exacta o directa
  if (cat === s || catId === s || cat.includes(s) || s.includes(cat)) return true;

  // Clasificación por familias de ropa y sinónimos
  const isTees = s.includes('camiset') || s.includes('tee') || s.includes('t-shirt') || s.includes('shirt') || s.includes('top') || s.includes('manga') || s === '1';
  const isHoodies = s.includes('hoodie') || s.includes('sudadera') || s.includes('sweater') || s.includes('buzo') || s === '2';
  const isPants = s.includes('pantalon') || s.includes('jean') || s.includes('cargo') || s.includes('pants') || s.includes('bottom') || s.includes('skate') || s === '3';
  const isJackets = s.includes('chaqueta') || s.includes('jacket') || s.includes('outerwear') || s.includes('vest') || s.includes('chaleco') || s === '4';
  const isAccessories = s.includes('accesorio') || s.includes('beanie') || s.includes('gorro') || s.includes('hat') || s.includes('cap') || s.includes('belt') || s.includes('cinturon') || s === '5';

  if (isTees) {
    return cat.includes('camiset') || cat.includes('tee') || name.includes('tee') || name.includes('longsleeve') || name.includes('shirt') || catId === '1';
  }
  if (isHoodies) {
    return cat.includes('sudadera') || cat.includes('hoodie') || name.includes('hoodie') || name.includes('sweater') || catId === '2';
  }
  if (isPants) {
    return cat.includes('pantalon') || cat.includes('jean') || cat.includes('cargo') || name.includes('pants') || name.includes('jeans') || catId === '3';
  }
  if (isJackets) {
    return cat.includes('chaqueta') || cat.includes('jacket') || cat.includes('vest') || cat.includes('chaleco') || name.includes('jacket') || name.includes('vest') || catId === '4';
  }
  if (isAccessories) {
    return cat.includes('accesorio') || cat.includes('beanie') || cat.includes('gorro') || name.includes('beanie') || catId === '5';
  }

  return name.includes(s) || desc.includes(s);
}

function isSortSelect(selectEl) {
  if (!selectEl) return false;
  const id = normalizeStr(selectEl.id);
  const name = normalizeStr(selectEl.name);
  const cls = normalizeStr(selectEl.className);

  if (id.includes('sort') || id.includes('order') || id.includes('precio') || id.includes('price') || id.includes('orden')) return true;
  if (name.includes('sort') || name.includes('order') || name.includes('precio') || name.includes('orden')) return true;
  if (cls.includes('sort') || cls.includes('order')) return true;

  const options = Array.from(selectEl.options || []);
  return options.some(opt => {
    const text = normalizeStr(opt.text + ' ' + opt.value);
    return text.includes('menor') || text.includes('mayor') || text.includes('precio') || text.includes('price') || text.includes('a-z') || text.includes('low') || text.includes('high');
  });
}

function isCategorySelect(selectEl) {
  if (!selectEl || isSortSelect(selectEl)) return false;
  const id = normalizeStr(selectEl.id);
  const name = normalizeStr(selectEl.name);
  const cls = normalizeStr(selectEl.className);

  if (id.includes('cat') || id.includes('filter') || id.includes('tipo') || id.includes('dept')) return true;
  if (name.includes('cat') || name.includes('filter') || name.includes('tipo')) return true;
  if (cls.includes('cat') || cls.includes('filter')) return true;

  const options = Array.from(selectEl.options || []);
  return options.some(opt => {
    const text = normalizeStr(opt.text + ' ' + opt.value);
    return text.includes('camiset') || text.includes('hoodie') || text.includes('sudadera') || text.includes('pantalon') || text.includes('todas') || text.includes('all') || text.includes('jean');
  });
}

function getCategorySelect() {
  const selects = Array.from(document.querySelectorAll('select'));
  const found = selects.find(isCategorySelect);
  if (found) return found;

  const sortSel = selects.find(isSortSelect);
  if (selects.length >= 2 && sortSel) {
    return selects.find(s => s !== sortSel);
  }
  return selects[0] || null;
}

function getSortSelect() {
  const selects = Array.from(document.querySelectorAll('select'));
  const found = selects.find(isSortSelect);
  if (found) return found;

  if (selects.length >= 2) {
    const catSel = selects.find(isCategorySelect);
    if (catSel) return selects.find(s => s !== catSel);
    return selects[1];
  }
  return null;
}

function getActiveCategoryQuery() {
  if (activeCategoryFilter) return activeCategoryFilter;
  const catSelect = getCategorySelect();
  if (!catSelect) return '';

  const opt = catSelect.options && catSelect.selectedIndex >= 0 ? catSelect.options[catSelect.selectedIndex] : null;
  const optVal = catSelect.value || '';
  const optText = opt ? (opt.textContent || opt.innerText || '') : '';

  const cleanVal = normalizeStr(optVal);
  if (!cleanVal || cleanVal === 'all' || cleanVal === 'todos' || cleanVal === 'todas' || cleanVal === '0') {
    const cleanText = normalizeStr(optText);
    if (cleanText.includes('tod') || cleanText.includes('all') || !cleanText) return '';
    return cleanText;
  }

  return `${optVal} ${optText}`;
}

function getActiveSortQuery() {
  const sortSelect = getSortSelect();
  if (!sortSelect) return '';
  const opt = sortSelect.options && sortSelect.selectedIndex >= 0 ? sortSelect.options[sortSelect.selectedIndex] : null;
  const optVal = sortSelect.value || '';
  const optText = opt ? (opt.textContent || opt.innerText || '') : '';
  return normalizeStr(`${optVal} ${optText}`);
}

function applySort(items, sortStr) {
  if (!sortStr) return items;
  const s = normalizeStr(sortStr);

  if (s.includes('low') || s.includes('menor') || s.includes('asc') || s.includes('barato') || s.includes('min')) {
    return items.sort((a, b) => Number(a.precio) - Number(b.precio));
  }
  if (s.includes('high') || s.includes('mayor') || s.includes('desc') || s.includes('caro') || s.includes('max')) {
    return items.sort((a, b) => Number(b.precio) - Number(a.precio));
  }
  if (s.includes('a-z') || s.includes('alfabet') || s.includes('nombre')) {
    return items.sort((a, b) => (a.nombre || '').localeCompare(b.nombre || ''));
  }
  if (s.includes('z-a')) {
    return items.sort((a, b) => (b.nombre || '').localeCompare(a.nombre || ''));
  }
  return items;
}

function filterProducts() {
  const catQuery = getActiveCategoryQuery();
  const sortQuery = getActiveSortQuery();

  const searchInput = document.querySelector('#search, #buscar, input[type="search"], input[name="search"]');
  const searchVal = searchInput ? normalizeStr(searchInput.value) : '';

  let filtered = products.filter(p => {
    const matchesCategory = matchCategory(p, catQuery);
    const matchesSearch = !searchVal || normalizeStr(p.nombre).includes(searchVal) || normalizeStr(p.descripcion).includes(searchVal);
    return matchesCategory && matchesSearch;
  });

  filtered = applySort(filtered, sortQuery);
  renderProducts(filtered);
}

function initFilterAndSortListeners() {
  // Escuchar cualquier cambio en cualquier <select> de la página
  document.addEventListener('change', (e) => {
    if (e.target && e.target.tagName === 'SELECT') {
      activeCategoryFilter = '';
      filterProducts();
    }
  });

  // Escuchar inputs de búsqueda
  document.addEventListener('input', (e) => {
    if (e.target && (e.target.type === 'search' || e.target.id === 'search' || e.target.id === 'buscar')) {
      filterProducts();
    }
  });

  // Botones o tabs de categorías si existen en el HTML
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-category], .category-btn, .filter-pill');
    if (btn) {
      e.preventDefault();
      activeCategoryFilter = btn.dataset.category || btn.textContent.trim();
      const catSelect = getCategorySelect();
      if (catSelect) catSelect.value = '';
      filterProducts();
    }
  });
}

window.resetCategoryFilter = function () {
  activeCategoryFilter = '';
  const catSelect = getCategorySelect();
  if (catSelect) catSelect.selectedIndex = 0;
  filterProducts();
};

// ==========================================
// 3. RENDERIZADO DEL CATÁLOGO
// ==========================================
function renderProducts(itemsToRender) {
  const container = document.getElementById('products-container') || document.querySelector('.grid');
  if (!container) return;

  if (!itemsToRender || itemsToRender.length === 0) {
    container.innerHTML = `
      <div class="col-span-full py-16 text-center text-zinc-400">
        <p class="text-xl font-bold text-white mb-2">No se encontraron productos</p>
        <p class="text-sm text-zinc-400 mb-6">Prueba seleccionando otra categoría o filtro.</p>
        <button onclick="window.resetCategoryFilter()" class="px-5 py-2.5 bg-white text-black font-semibold text-xs tracking-wider uppercase rounded hover:bg-zinc-200 transition">
          Ver todos los productos
        </button>
      </div>
    `;
    return;
  }

  const isAdmin = currentUser && currentUser.role === 'ADMIN';

  container.innerHTML = itemsToRender.map(product => {
    const adminControls = isAdmin ? `
      <div class="absolute top-2 left-2 flex gap-1 z-20">
        <button onclick="window.openAdminEditModal(${product.id})" title="Editar Producto" class="p-1.5 bg-yellow-500 hover:bg-yellow-400 text-black text-xs font-bold rounded shadow transition">
          ✏️
        </button>
        <button onclick="window.deleteProductAdmin(${product.id})" title="Eliminar Producto" class="p-1.5 bg-red-600 hover:bg-red-500 text-white text-xs font-bold rounded shadow transition">
          🗑️
        </button>
      </div>
    ` : '';

    return `
      <div class="group relative flex flex-col justify-between bg-zinc-900 border border-zinc-800 rounded-lg overflow-hidden transition-all duration-300 hover:border-zinc-600 hover:-translate-y-1">
        ${adminControls}
        <div class="relative w-full aspect-square bg-zinc-950 overflow-hidden flex items-center justify-center">
          <img src="${product.imagen || 'img/1.png'}" alt="${product.nombre}" class="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500" onerror="this.src='img/1.png'">
          <span class="absolute top-2 right-2 px-2 py-0.5 bg-black/80 backdrop-blur-md text-[10px] font-semibold tracking-wider uppercase text-zinc-300 rounded border border-zinc-700">
            ${product.categoria || 'Streetwear'}
          </span>
        </div>
        <div class="p-4 flex flex-col flex-grow justify-between">
          <div>
            <h3 class="text-sm font-medium text-white line-clamp-1 mb-1">${product.nombre}</h3>
            <p class="text-xs text-zinc-400 mb-2">Stock: <span class="font-semibold text-zinc-300">${product.stock ?? 10}</span></p>
          </div>
          <div class="pt-2 border-t border-zinc-800/80 flex items-center justify-between">
            <span class="text-base font-bold text-white">$${Number(product.precio).toFixed(2)}</span>
            <button onclick="window.addToCart(${product.id})" class="px-3 py-1.5 bg-white text-black hover:bg-zinc-200 text-xs font-semibold rounded uppercase tracking-wider transition-colors active:scale-95">
              Agregar
            </button>
          </div>
        </div>
      </div>
    `;
  }).join('');
}

// ==========================================
// 4. CARRITO DE COMPRAS Y DRAWER
// ==========================================
window.addToCart = function (id) {
  const prod = products.find(p => p.id === id);
  if (!prod) return;

  const existing = cart.find(item => item.id === id);
  if (existing) {
    existing.quantity = (existing.quantity || 1) + 1;
  } else {
    cart.push({
      id: prod.id,
      nombre: prod.nombre,
      precio: Number(prod.precio),
      imagen: prod.imagen || 'img/1.png',
      categoria: prod.categoria,
      quantity: 1
    });
  }
  saveCart();
  updateCartBadge();
  renderCartDrawer();
  openCartDrawer();
};

window.removeFromCart = function (id) {
  cart = cart.filter(item => item.id !== id);
  saveCart();
  updateCartBadge();
  renderCartDrawer();
};

window.updateCartQty = function (id, delta) {
  const item = cart.find(i => i.id === id);
  if (!item) return;
  item.quantity = (item.quantity || 1) + delta;
  if (item.quantity <= 0) {
    removeFromCart(id);
  } else {
    saveCart();
    updateCartBadge();
    renderCartDrawer();
  }
};

function saveCart() {
  localStorage.setItem('bonez_cart', JSON.stringify(cart));
}

function updateCartBadge() {
  const count = cart.reduce((sum, item) => sum + (item.quantity || 1), 0);
  let badge = document.getElementById('cart-count');
  const cartBtn = document.getElementById('cart-button') || document.querySelector('[aria-label="Carrito"], a[href="#cart"]');

  if (!badge && cartBtn) {
    badge = document.createElement('span');
    badge.id = 'cart-count';
    badge.className = 'absolute -top-1.5 -right-1.5 bg-red-600 text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center';
    cartBtn.style.position = 'relative';
    cartBtn.appendChild(badge);
  }

  if (badge) {
    badge.textContent = count;
    badge.style.display = count > 0 ? 'flex' : 'none';
  }
}

function initCartUI() {
  let drawer = document.getElementById('cart-drawer');
  if (!drawer) {
    drawer = document.createElement('div');
    drawer.id = 'cart-drawer';
    drawer.className = 'fixed inset-y-0 right-0 z-50 w-full max-w-md bg-zinc-950 border-l border-zinc-800 shadow-2xl flex flex-col transform translate-x-full transition-transform duration-300 ease-in-out';
    drawer.innerHTML = `
      <div class="p-4 border-b border-zinc-800 flex items-center justify-between">
        <h2 class="text-sm font-bold tracking-widest uppercase text-white">Tu Carrito</h2>
        <button id="close-cart-btn" class="p-2 text-zinc-400 hover:text-white transition">✕</button>
      </div>
      <div id="cart-items" class="flex-1 overflow-y-auto p-4 space-y-4"></div>
      <div class="p-4 border-t border-zinc-800 bg-zinc-900/50 space-y-3">
        <div class="flex justify-between text-sm">
          <span class="text-zinc-400">Total:</span>
          <span id="cart-total" class="font-bold text-white text-base">$0.00</span>
        </div>
        <button id="checkout-btn" onclick="window.processCheckout()" class="w-full py-3 bg-white hover:bg-zinc-200 text-black font-bold uppercase tracking-wider text-xs rounded transition active:scale-[0.98]">
          Confirmar Compra
        </button>
      </div>
    `;
    document.body.appendChild(drawer);
  }

  // Backdrop overlay
  let overlay = document.getElementById('cart-overlay');
  if (!overlay) {
    overlay = document.createElement('div');
    overlay.id = 'cart-overlay';
    overlay.className = 'fixed inset-0 bg-black/60 backdrop-blur-xs z-40 hidden transition-opacity';
    document.body.appendChild(overlay);
  }

  const openBtns = document.querySelectorAll('#cart-button, [aria-label="Carrito"], a[href="#cart"]');
  openBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      openCartDrawer();
    });
  });

  const closeBtn = document.getElementById('close-cart-btn');
  if (closeBtn) closeBtn.addEventListener('click', closeCartDrawer);
  overlay.addEventListener('click', closeCartDrawer);

  updateCartBadge();
  renderCartDrawer();
}

function openCartDrawer() {
  const drawer = document.getElementById('cart-drawer');
  const overlay = document.getElementById('cart-overlay');
  if (drawer) drawer.classList.remove('translate-x-full');
  if (overlay) overlay.classList.remove('hidden');
}

function closeCartDrawer() {
  const drawer = document.getElementById('cart-drawer');
  const overlay = document.getElementById('cart-overlay');
  if (drawer) drawer.classList.add('translate-x-full');
  if (overlay) overlay.classList.add('hidden');
}

function renderCartDrawer() {
  const itemsContainer = document.getElementById('cart-items');
  const totalContainer = document.getElementById('cart-total');
  if (!itemsContainer) return;

  if (cart.length === 0) {
    itemsContainer.innerHTML = `<div class="py-12 text-center text-zinc-500 text-sm">El carrito está vacío.</div>`;
    if (totalContainer) totalContainer.textContent = '$0.00';
    return;
  }

  let total = 0;
  itemsContainer.innerHTML = cart.map(item => {
    const qty = item.quantity || 1;
    const subtotal = item.precio * qty;
    total += subtotal;

    return `
      <div class="flex items-center gap-3 bg-zinc-900/60 p-2.5 rounded border border-zinc-800">
        <img src="${item.imagen || 'img/1.png'}" class="w-14 h-14 object-cover rounded bg-zinc-950" onerror="this.src='img/1.png'">
        <div class="flex-1 min-w-0">
          <h4 class="text-xs font-semibold text-white truncate">${item.nombre}</h4>
          <p class="text-xs text-zinc-400">$${item.precio.toFixed(2)}</p>
          <div class="flex items-center gap-2 mt-1.5">
            <button onclick="window.updateCartQty(${item.id}, -1)" class="w-5 h-5 bg-zinc-800 hover:bg-zinc-700 text-white rounded text-xs flex items-center justify-center">-</button>
            <span class="text-xs text-zinc-200 font-mono">${qty}</span>
            <button onclick="window.updateCartQty(${item.id}, 1)" class="w-5 h-5 bg-zinc-800 hover:bg-zinc-700 text-white rounded text-xs flex items-center justify-center">+</button>
          </div>
        </div>
        <button onclick="window.removeFromCart(${item.id})" class="text-zinc-500 hover:text-red-400 p-1 text-sm transition">✕</button>
      </div>
    `;
  }).join('');

  if (totalContainer) totalContainer.textContent = `$${total.toFixed(2)}`;
}

// ==========================================
// 5. CHECKOUT PROTEGIDO (REQUIERE CUENTA)
// ==========================================
window.processCheckout = async function () {
  if (cart.length === 0) {
    alert('Tu carrito está vacío.');
    return;
  }

  if (!currentUser) {
    alert('⚠️ Debes iniciar sesión o registrar una cuenta para completar tu pedido.');
    closeCartDrawer();
    openAuthModal('login');
    return;
  }

  const orderData = {
    id: Date.now(),
    usuario: currentUser.nombre,
    email: currentUser.email,
    items: [...cart],
    total: cart.reduce((sum, i) => sum + i.precio * (i.quantity || 1), 0),
    fecha: new Date().toISOString()
  };

  try {
    await fetch(`${API_URL}/pedidos`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(orderData)
    });
  } catch (err) {
    console.log('Pedido guardado localmente.');
  }

  const userOrders = JSON.parse(localStorage.getItem('bonez_orders')) || [];
  userOrders.push(orderData);
  localStorage.setItem('bonez_orders', JSON.stringify(userOrders));

  cart = [];
  saveCart();
  updateCartBadge();
  renderCartDrawer();
  closeCartDrawer();

  alert(`¡Gracias por tu compra, ${currentUser.nombre}! Tu orden #${orderData.id.toString().slice(-6)} ha sido procesada.`);
};

// ==========================================
// 6. SISTEMA DE AUTENTICACIÓN (LOGIN / SIGN UP)
// ==========================================
function initAuthUI() {
  let modal = document.getElementById('auth-modal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'auth-modal';
    modal.className = 'fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 hidden';
    modal.innerHTML = `
      <div class="bg-zinc-900 border border-zinc-800 rounded-lg w-full max-w-sm p-6 relative shadow-2xl">
        <button id="close-auth-modal" class="absolute top-4 right-4 text-zinc-400 hover:text-white transition">✕</button>
        
        <div class="flex border-b border-zinc-800 mb-5">
          <button id="tab-login" class="flex-1 pb-2 text-xs font-bold uppercase tracking-wider text-white border-b-2 border-white">Ingresar</button>
          <button id="tab-register" class="flex-1 pb-2 text-xs font-bold uppercase tracking-wider text-zinc-500 hover:text-zinc-300">Registrarse</button>
        </div>

        <!-- Quick Logins -->
        <div id="quick-logins" class="mb-4">
          <p class="text-[10px] uppercase font-bold tracking-wider text-zinc-400 mb-2">Acceso Rápido Instantáneo:</p>
          <div class="grid grid-cols-2 gap-2">
            <button id="btn-quick-admin" type="button" class="py-2 bg-zinc-800 hover:bg-zinc-700 text-yellow-400 border border-zinc-700 text-xs font-bold rounded transition">
              👑 Admin
            </button>
            <button id="btn-quick-cliente" type="button" class="py-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 border border-zinc-700 text-xs font-bold rounded transition">
              👤 Cliente
            </button>
          </div>
        </div>

        <!-- Formulario Login -->
        <form id="form-login" class="space-y-3">
          <div>
            <label class="block text-[11px] uppercase tracking-wider text-zinc-400 mb-1">Email</label>
            <input type="email" id="login-email" required class="w-full px-3 py-2 bg-zinc-950 border border-zinc-800 rounded text-sm text-white focus:outline-none focus:border-zinc-500" placeholder="tu@email.com">
          </div>
          <div>
            <label class="block text-[11px] uppercase tracking-wider text-zinc-400 mb-1">Contraseña</label>
            <input type="password" id="login-password" required class="w-full px-3 py-2 bg-zinc-950 border border-zinc-800 rounded text-sm text-white focus:outline-none focus:border-zinc-500" placeholder="••••••••">
          </div>
          <button type="submit" class="w-full py-2.5 bg-white hover:bg-zinc-200 text-black text-xs font-bold uppercase tracking-wider rounded transition">
            Iniciar Sesión
          </button>
        </form>

        <!-- Formulario Registro -->
        <form id="form-register" class="space-y-3 hidden">
          <div>
            <label class="block text-[11px] uppercase tracking-wider text-zinc-400 mb-1">Nombre Completo</label>
            <input type="text" id="reg-name" required class="w-full px-3 py-2 bg-zinc-950 border border-zinc-800 rounded text-sm text-white focus:outline-none focus:border-zinc-500" placeholder="Tu Nombre">
          </div>
          <div>
            <label class="block text-[11px] uppercase tracking-wider text-zinc-400 mb-1">Email</label>
            <input type="email" id="reg-email" required class="w-full px-3 py-2 bg-zinc-950 border border-zinc-800 rounded text-sm text-white focus:outline-none focus:border-zinc-500" placeholder="tu@email.com">
          </div>
          <div>
            <label class="block text-[11px] uppercase tracking-wider text-zinc-400 mb-1">Contraseña</label>
            <input type="password" id="reg-password" required minlength="4" class="w-full px-3 py-2 bg-zinc-950 border border-zinc-800 rounded text-sm text-white focus:outline-none focus:border-zinc-500" placeholder="Mínimo 4 caracteres">
          </div>
          <button type="submit" class="w-full py-2.5 bg-white hover:bg-zinc-200 text-black text-xs font-bold uppercase tracking-wider rounded transition">
            Crear Cuenta y Entrar
          </button>
        </form>
      </div>
    `;
    document.body.appendChild(modal);
  }

  // Eventos de botones
  document.getElementById('close-auth-modal').onclick = () => modal.classList.add('hidden');
  document.getElementById('tab-login').onclick = () => switchAuthTab('login');
  document.getElementById('tab-register').onclick = () => switchAuthTab('register');

  document.getElementById('btn-quick-admin').onclick = () => quickLogin('admin@bonez.com', 'admin123');
  document.getElementById('btn-quick-cliente').onclick = () => quickLogin('cliente@bonez.com', 'cliente123');

  document.getElementById('form-login').onsubmit = (e) => {
    e.preventDefault();
    const email = document.getElementById('login-email').value.trim();
    const pass = document.getElementById('login-password').value.trim();
    performLogin(email, pass);
  };

  document.getElementById('form-register').onsubmit = (e) => {
    e.preventDefault();
    const nombre = document.getElementById('reg-name').value.trim();
    const email = document.getElementById('reg-email').value.trim();
    const pass = document.getElementById('reg-password').value.trim();
    performRegister(nombre, email, pass);
  };

  const loginTriggers = document.querySelectorAll('#login-button, [aria-label="Cuenta"], a[href="#login"]');
  loginTriggers.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      if (currentUser) {
        openUserModal();
      } else {
        openAuthModal('login');
      }
    });
  });
}

function switchAuthTab(type) {
  const formLogin = document.getElementById('form-login');
  const formRegister = document.getElementById('form-register');
  const tabLogin = document.getElementById('tab-login');
  const tabRegister = document.getElementById('tab-register');
  const quicks = document.getElementById('quick-logins');

  if (type === 'login') {
    formLogin.classList.remove('hidden');
    formRegister.classList.add('hidden');
    tabLogin.className = 'flex-1 pb-2 text-xs font-bold uppercase tracking-wider text-white border-b-2 border-white';
    tabRegister.className = 'flex-1 pb-2 text-xs font-bold uppercase tracking-wider text-zinc-500 hover:text-zinc-300';
    if (quicks) quicks.classList.remove('hidden');
  } else {
    formLogin.classList.add('hidden');
    formRegister.classList.remove('hidden');
    tabRegister.className = 'flex-1 pb-2 text-xs font-bold uppercase tracking-wider text-white border-b-2 border-white';
    tabLogin.className = 'flex-1 pb-2 text-xs font-bold uppercase tracking-wider text-zinc-500 hover:text-zinc-300';
    if (quicks) quicks.classList.add('hidden');
  }
}

function openAuthModal(tab = 'login') {
  const modal = document.getElementById('auth-modal');
  if (modal) {
    switchAuthTab(tab);
    modal.classList.remove('hidden');
  }
}

function quickLogin(email, password) {
  document.getElementById('login-email').value = email;
  document.getElementById('login-password').value = password;
  performLogin(email, password);
}

function performLogin(email, password) {
  const allUsers = [...PRESET_ACCOUNTS, ...registeredUsers];
  const found = allUsers.find(u => u.email.toLowerCase() === email.toLowerCase() && u.password === password);

  if (found) {
    currentUser = { nombre: found.nombre, email: found.email, role: found.role };
    localStorage.setItem('bonez_user', JSON.stringify(currentUser));
    document.getElementById('auth-modal').classList.add('hidden');
    updateAuthHeader();
    filterProducts();
    alert(`¡Bienvenido de nuevo, ${currentUser.nombre}!`);
  } else {
    alert('Credenciales incorrectas. Verifica tu email y contraseña.');
  }
}

function performRegister(nombre, email, password) {
  const allUsers = [...PRESET_ACCOUNTS, ...registeredUsers];
  if (allUsers.some(u => u.email.toLowerCase() === email.toLowerCase())) {
    alert('Este correo electrónico ya está registrado.');
    return;
  }

  const newUser = { nombre, email, password, role: 'CLIENTE' };
  registeredUsers.push(newUser);
  localStorage.setItem('bonez_registered_users', JSON.stringify(registeredUsers));

  currentUser = { nombre: newUser.nombre, email: newUser.email, role: newUser.role };
  localStorage.setItem('bonez_user', JSON.stringify(currentUser));

  document.getElementById('auth-modal').classList.add('hidden');
  updateAuthHeader();
  filterProducts();
  alert(`¡Cuenta creada con éxito! Bienvenido a BoneZ, ${currentUser.nombre}.`);
}

function logoutUser() {
  currentUser = null;
  localStorage.removeItem('bonez_user');
  updateAuthHeader();
  filterProducts();
  const accModal = document.getElementById('account-modal');
  if (accModal) accModal.classList.add('hidden');
  alert('Has cerrado sesión correctamente.');
}

function updateAuthHeader() {
  let badge = document.getElementById('user-header-badge');
  const targetBtn = document.getElementById('login-button') || document.querySelector('[aria-label="Cuenta"], a[href="#login"]');

  if (currentUser) {
    if (!badge && targetBtn) {
      badge = document.createElement('div');
      badge.id = 'user-header-badge';
      targetBtn.parentNode.insertBefore(badge, targetBtn.nextSibling);
    }
    if (targetBtn) targetBtn.style.display = 'none';

    if (badge) {
      badge.style.display = 'flex';
      badge.className = 'flex items-center gap-2 cursor-pointer bg-zinc-900 border border-zinc-700 px-3 py-1.5 rounded-full text-xs font-semibold text-white hover:border-zinc-500 transition';
      badge.innerHTML = `
        <span class="w-2 h-2 rounded-full ${currentUser.role === 'ADMIN' ? 'bg-yellow-400' : 'bg-emerald-400'} animate-pulse"></span>
        <span>${currentUser.nombre.split(' ')[0]}</span>
        <span class="text-[9px] uppercase px-1.5 py-0.2 rounded bg-zinc-800 text-zinc-300 font-bold">${currentUser.role}</span>
      `;
      badge.onclick = openUserModal;
    }
  } else {
    if (badge) badge.style.display = 'none';
    if (targetBtn) targetBtn.style.display = '';
  }
}

function openUserModal() {
  if (!currentUser) return;
  let modal = document.getElementById('account-modal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'account-modal';
    modal.className = 'fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 hidden';
    document.body.appendChild(modal);
  }

  modal.innerHTML = `
    <div class="bg-zinc-900 border border-zinc-800 rounded-lg w-full max-w-sm p-6 relative shadow-2xl">
      <button onclick="document.getElementById('account-modal').classList.add('hidden')" class="absolute top-4 right-4 text-zinc-400 hover:text-white">✕</button>
      <h3 class="text-sm font-bold tracking-wider uppercase text-white mb-4">Mi Cuenta</h3>
      <div class="space-y-2 text-xs text-zinc-300 mb-6 bg-zinc-950 p-4 rounded border border-zinc-800">
        <p><strong class="text-zinc-400">Nombre:</strong> ${currentUser.nombre}</p>
        <p><strong class="text-zinc-400">Email:</strong> ${currentUser.email}</p>
        <p><strong class="text-zinc-400">Rol:</strong> <span class="text-yellow-400 font-bold">${currentUser.role}</span></p>
      </div>
      <div class="space-y-2">
        <button onclick="logoutUser()" class="w-full py-2.5 bg-red-600/20 hover:bg-red-600/30 text-red-400 border border-red-500/30 rounded text-xs font-bold uppercase tracking-wider transition">
          Cerrar Sesión
        </button>
      </div>
    </div>
  `;
  modal.classList.remove('hidden');
}

// ==========================================
// 7. FUNCIONALIDADES CRUD DE ADMINISTRADOR
// ==========================================
function initAdminModal() {
  let modal = document.getElementById('admin-edit-modal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'admin-edit-modal';
    modal.className = 'fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 hidden';
    modal.innerHTML = `
      <div class="bg-zinc-900 border border-zinc-700 rounded-lg w-full max-w-md p-6 relative shadow-2xl text-white">
        <button id="close-admin-edit" class="absolute top-4 right-4 text-zinc-400 hover:text-white">✕</button>
        <h3 class="text-sm font-bold uppercase tracking-wider text-yellow-400 mb-4">✏️ Editar Producto (Admin)</h3>
        
        <form id="form-admin-edit" class="space-y-3">
          <input type="hidden" id="edit-prod-id">
          <div>
            <label class="block text-[11px] uppercase tracking-wider text-zinc-400 mb-1">Nombre</label>
            <input type="text" id="edit-prod-name" required class="w-full px-3 py-2 bg-zinc-950 border border-zinc-800 rounded text-sm text-white">
          </div>
          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block text-[11px] uppercase tracking-wider text-zinc-400 mb-1">Precio ($)</label>
              <input type="number" step="0.01" id="edit-prod-price" required class="w-full px-3 py-2 bg-zinc-950 border border-zinc-800 rounded text-sm text-white">
            </div>
            <div>
              <label class="block text-[11px] uppercase tracking-wider text-zinc-400 mb-1">Stock</label>
              <input type="number" id="edit-prod-stock" required class="w-full px-3 py-2 bg-zinc-950 border border-zinc-800 rounded text-sm text-white">
            </div>
          </div>
          <div>
            <label class="block text-[11px] uppercase tracking-wider text-zinc-400 mb-1">Categoría</label>
            <input type="text" id="edit-prod-cat" required class="w-full px-3 py-2 bg-zinc-950 border border-zinc-800 rounded text-sm text-white">
          </div>
          <div>
            <label class="block text-[11px] uppercase tracking-wider text-zinc-400 mb-1">URL / Ruta de Imagen</label>
            <input type="text" id="edit-prod-img" class="w-full px-3 py-2 bg-zinc-950 border border-zinc-800 rounded text-sm text-white">
          </div>
          <button type="submit" class="w-full py-2.5 bg-yellow-500 hover:bg-yellow-400 text-black font-bold uppercase tracking-wider text-xs rounded transition mt-2">
            Guardar Cambios
          </button>
        </form>
      </div>
    `;
    document.body.appendChild(modal);
  }

  document.getElementById('close-admin-edit').onclick = () => modal.classList.add('hidden');

  document.getElementById('form-admin-edit').onsubmit = async (e) => {
    e.preventDefault();
    const id = Number(document.getElementById('edit-prod-id').value);
    const prod = products.find(p => p.id === id);
    if (!prod) return;

    prod.nombre = document.getElementById('edit-prod-name').value.trim();
    prod.precio = parseFloat(document.getElementById('edit-prod-price').value);
    prod.stock = parseInt(document.getElementById('edit-prod-stock').value, 10);
    prod.categoria = document.getElementById('edit-prod-cat').value.trim();
    prod.imagen = document.getElementById('edit-prod-img').value.trim() || prod.imagen;

    saveProducts();
    filterProducts();
    modal.classList.add('hidden');

    try {
      await fetch(`${API_URL}/productos/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(prod)
      });
    } catch (err) {
      console.log('Cambio guardado localmente.');
    }

    alert('Producto actualizado correctamente.');
  };
}

window.openAdminEditModal = function (id) {
  const prod = products.find(p => p.id === id);
  if (!prod) return;

  document.getElementById('edit-prod-id').value = prod.id;
  document.getElementById('edit-prod-name').value = prod.nombre;
  document.getElementById('edit-prod-price').value = prod.precio;
  document.getElementById('edit-prod-stock').value = prod.stock ?? 10;
  document.getElementById('edit-prod-cat').value = prod.categoria || '';
  document.getElementById('edit-prod-img').value = prod.imagen || '';

  document.getElementById('admin-edit-modal').classList.remove('hidden');
};

window.deleteProductAdmin = async function (id) {
  if (!confirm('¿Estás seguro de que deseas eliminar este producto del catálogo?')) return;

  products = products.filter(p => p.id !== id);
  cart = cart.filter(i => i.id !== id);
  saveProducts();
  saveCart();
  updateCartBadge();
  renderCartDrawer();
  filterProducts();

  try {
    await fetch(`${API_URL}/productos/${id}`, { method: 'DELETE' });
  } catch (err) {
    console.log('Eliminado localmente.');
  }

  alert('Producto eliminado correctamente.');
};