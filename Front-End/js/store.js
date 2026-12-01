/**
 * BoneZ Streetwear - Unified Store Engine v4.3
 * - Catálogo completo garantizado (10 productos)
 * - Barra de búsqueda en vivo (sin distinción de acentos)
 * - Corrección de switch de idioma (evita que la pantalla se quede vacía)
 * - Filtros de categoría multilingüe y ordenamiento de precios
 * - Carrito reactivo, RBAC Admin/Cliente y Checkout con recibo
 */

const API_BASE = 'https://bonez-streetwear.onrender.com/api';

const DEFAULT_PRODUCTS = [
  { id: 1, nombre: 'Hoodie Oversize "Void"', precio: 65.00, categoria: 'hoodies', stock: 15, imagen: 'img/black_sweatshirt.jpg', descripcion: 'Sudadera oversize 100% algodón premium con estampado Void.' },
  { id: 2, nombre: 'Camiseta Graphic "Skull"', precio: 35.00, categoria: 'camisetas', stock: 25, imagen: 'img/skate_shirt.jpg', descripcion: 'Camiseta corte boxy con serigrafía Skull de alta durabilidad.' },
  { id: 3, nombre: 'Pantalón Cargo "Tactical"', precio: 75.00, categoria: 'pantalones', stock: 10, imagen: 'img/green_pants.jpg', descripcion: 'Pantalón cargo con múltiples bolsillos y ajuste en tobillos.' },
  { id: 4, nombre: 'Gorra Snapback "BoneZ"', precio: 28.00, categoria: 'accesorios', stock: 30, imagen: 'img/green_hat.jpg', descripcion: 'Gorra snapback estructurada con bordado 3D frontal.' },
  { id: 5, nombre: 'Chaqueta Bomber "Cyber"', precio: 95.00, categoria: 'chaquetas', stock: 8, imagen: 'img/black_jacket.jpg', descripcion: 'Chaqueta bomber ligera impermeable con forro satinado.' },
  { id: 6, nombre: 'Sudadera "Street Spirit"', precio: 60.00, categoria: 'hoodies', stock: 12, imagen: 'img/black_sweatshirt.jpg', descripcion: 'Hoodie clásico con capucha forrada y bolsillo canguro.' },
  { id: 7, nombre: 'Camiseta "Acid Bone"', precio: 38.00, categoria: 'camisetas', stock: 20, imagen: 'img/skate_shirt.jpg', descripcion: 'Camiseta vintage wash con corte relajado.' },
  { id: 8, nombre: 'Pantalón Jogger "Reflex"', precio: 68.00, categoria: 'pantalones', stock: 14, imagen: 'img/green_pants.jpg', descripcion: 'Jogger urbano con detalles reflectantes y cintura elástica.' },
  { id: 9, nombre: 'Gorro Beanie "Shadow"', precio: 22.00, categoria: 'accesorios', stock: 22, imagen: 'img/green_hat.jpg', descripcion: 'Gorro tejido térmico de alta densidad.' },
  { id: 10, nombre: 'Windbreaker "Ghost"', precio: 85.00, categoria: 'chaquetas', stock: 9, imagen: 'img/black_jacket.jpg', descripcion: 'Rompevientos técnico con capucha ajustable.' }
];

const PRESET_USERS = [
  { nombre: 'Admin BoneZ', email: 'admin@bonez.com', password: 'admin', role: 'ADMIN' },
  { nombre: 'Admin BoneZ', email: 'admin@bonez.com', password: 'admin123', role: 'ADMIN' },
  { nombre: 'Cliente Demo', email: 'cliente@bonez.com', password: 'cliente', role: 'CLIENTE' },
  { nombre: 'Cliente Demo', email: 'cliente@bonez.com', password: 'cliente123', role: 'CLIENTE' }
];

let products = getStoredProducts();
let cart = JSON.parse(localStorage.getItem('bonez_cart') || '[]');
let currentUser = JSON.parse(localStorage.getItem('bonez_user') || 'null');
let currentCategory = 'todos';
let currentSort = 'default';
let searchQuery = '';

// Normalizador de texto (ignora acentos y mayúsculas para búsquedas)
function normalizeText(str) {
  return (str || '')
    .toString()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

function getStoredProducts() {
  try {
    const raw = localStorage.getItem('bonez_products');
    let stored = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(stored) || stored.length === 0) {
      localStorage.setItem('bonez_products', JSON.stringify(DEFAULT_PRODUCTS));
      return [...DEFAULT_PRODUCTS];
    }
    // Asegurar que ningún producto oficial falte
    const storedMap = new Map();
    stored.forEach(p => { if (p && p.id != null) storedMap.set(Number(p.id), p); });
    DEFAULT_PRODUCTS.forEach(def => {
      if (!storedMap.has(Number(def.id))) {
        storedMap.set(Number(def.id), def);
      } else {
        const item = storedMap.get(Number(def.id));
        if (!item.categoria) item.categoria = def.categoria;
        if (!item.nombre) item.nombre = def.nombre;
        if (item.precio == null) item.precio = def.precio;
        if (!item.imagen) item.imagen = def.imagen;
      }
    });
    const merged = Array.from(storedMap.values());
    localStorage.setItem('bonez_products', JSON.stringify(merged));
    return merged;
  } catch (e) {
    return [...DEFAULT_PRODUCTS];
  }
}

function saveProducts() {
  localStorage.setItem('bonez_products', JSON.stringify(products));
}

function saveCart() {
  localStorage.setItem('bonez_cart', JSON.stringify(cart));
  renderCartBadge();
  renderCart();
}

function saveUser(user) {
  currentUser = user;
  if (user) {
    localStorage.setItem('bonez_user', JSON.stringify(user));
  } else {
    localStorage.removeItem('bonez_user');
  }
  updateAuthUI();
  renderProducts();
}

// ---------------- DOM & UI ----------------
function getCatalogContainer() {
  const specific = document.querySelector('#products-container, #catalog-container, #product-grid, .product-grid, #products');
  if (specific && !specific.closest('#auth-modal, #cart-drawer, #edit-product-modal, #account-modal, #product-modal')) {
    return specific;
  }
  const grids = document.querySelectorAll('.grid');
  for (const g of grids) {
    if (!g.closest('#auth-modal, #cart-drawer, #edit-product-modal, #account-modal, #product-modal, #view-checkout, #view-confirmation')) {
      return g;
    }
  }
  return null;
}

function normalizeCategory(raw) {
  const s = normalizeText(raw);
  if (!s || s === 'todos' || s === 'all' || s === 'todas' || s === '*' || s.includes('seleccionar')) return 'todos';
  if (s.includes('hoodie') || s.includes('sudadera') || s.includes('sweatshirt')) return 'hoodies';
  if (s.includes('camis') || s.includes('t-shirt') || s.includes('shirt') || s.includes('graphic')) return 'camisetas';
  if (s.includes('pantal') || s.includes('cargo') || s.includes('jogger') || s.includes('pant')) return 'pantalones';
  if (s.includes('acces') || s.includes('gorra') || s.includes('hat') || s.includes('beanie') || s.includes('cap')) return 'accesorios';
  if (s.includes('chaqueta') || s.includes('bomber') || s.includes('jacket') || s.includes('wind')) return 'chaquetas';
  return s;
}

function renderProducts() {
  const container = getCatalogContainer();
  if (!container) return;

  let list = [...products];

  // 1. Filtro de Categoría
  if (currentCategory && currentCategory !== 'todos' && currentCategory !== 'all') {
    const targetCat = normalizeCategory(currentCategory);
    list = list.filter(p => normalizeCategory(p.categoria) === targetCat);
  }

  // 2. Filtro de Búsqueda (Search Bar)
  if (searchQuery) {
    const q = normalizeText(searchQuery);
    list = list.filter(p => {
      const name = normalizeText(p.nombre);
      const desc = normalizeText(p.descripcion);
      const cat = normalizeText(p.categoria);
      return name.includes(q) || desc.includes(q) || cat.includes(q);
    });
  }

  // 3. Ordenamiento de Precios / Nombres
  if (currentSort === 'price-asc') list.sort((a, b) => Number(a.precio) - Number(b.precio));
  if (currentSort === 'price-desc') list.sort((a, b) => Number(b.precio) - Number(a.precio));
  if (currentSort === 'name-asc') list.sort((a, b) => (a.nombre || '').localeCompare(b.nombre || ''));
  if (currentSort === 'name-desc') list.sort((a, b) => (b.nombre || '').localeCompare(a.nombre || ''));

  const isAdmin = currentUser && currentUser.role === 'ADMIN';

  if (list.length === 0) {
    container.innerHTML = `<div class="col-span-full text-center py-16 text-zinc-400">No se encontraron productos que coincidan con la búsqueda.</div>`;
    return;
  }

  container.innerHTML = list.map(p => `
    <div class="product-card group relative bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden hover:border-zinc-700 transition flex flex-col justify-between" data-id="${p.id}">
      <div class="relative aspect-square overflow-hidden bg-black/40 cursor-pointer" onclick="openProductModal(${p.id})">
        <img src="${p.imagen || 'img/black_sweatshirt.jpg'}" alt="${p.nombre}" class="w-full h-full object-cover group-hover:scale-105 transition duration-500" onerror="this.src='img/black_sweatshirt.jpg'">
        <div class="absolute top-3 right-3 bg-black/70 px-2 py-1 rounded text-xs font-bold text-white">$${Number(p.precio).toFixed(2)}</div>
        <div class="absolute bottom-3 left-3 bg-zinc-800/80 px-2 py-0.5 rounded text-[10px] uppercase tracking-wider text-zinc-300">${p.categoria}</div>
      </div>
      <div class="p-4 flex flex-col flex-grow justify-between">
        <div>
          <h3 class="font-bold text-white text-base tracking-wide line-clamp-1">${p.nombre}</h3>
          <p class="text-xs text-zinc-400 mt-1 line-clamp-2">${p.descripcion || 'Colección oficial BoneZ Streetwear.'}</p>
        </div>
        <div class="mt-4 flex flex-col gap-2">
          <button onclick="addToCart(${p.id})" class="w-full bg-white text-black hover:bg-zinc-200 py-2 rounded-lg font-bold text-xs uppercase tracking-wider transition active:scale-95">
            Añadir al Carrito
          </button>
          ${isAdmin ? `
            <div class="grid grid-cols-2 gap-2 mt-1">
              <button onclick="openEditProductModal(${p.id})" class="bg-yellow-500/20 text-yellow-300 border border-yellow-500/30 py-1 rounded text-[11px] font-bold hover:bg-yellow-500/30 transition">Editar</button>
              <button onclick="deleteProduct(${p.id})" class="bg-red-500/20 text-red-300 border border-red-500/30 py-1 rounded text-[11px] font-bold hover:bg-red-500/30 transition">Eliminar</button>
            </div>
          ` : ''}
        </div>
      </div>
    </div>
  `).join('');
}

// ---------------- CART ENGINE ----------------
function renderCartBadge() {
  const totalItems = cart.reduce((sum, item) => sum + (Number(item.quantity) || 1), 0);
  const badges = document.querySelectorAll('#cart-count, .cart-count, [data-cart-count], #cart-counter');
  badges.forEach(b => {
    b.textContent = totalItems;
    b.style.display = totalItems > 0 ? '' : 'none';
  });
}

function addToCart(productId) {
  const product = products.find(p => Number(p.id) === Number(productId));
  if (!product) return;

  const existing = cart.find(i => Number(i.id) === Number(productId));
  if (existing) {
    existing.quantity = (Number(existing.quantity) || 1) + 1;
  } else {
    cart.push({ ...product, quantity: 1 });
  }

  saveCart();
  toggleCart(true);
}

function updateCartQty(productId, delta) {
  const item = cart.find(i => Number(i.id) === Number(productId));
  if (!item) return;

  item.quantity = (Number(item.quantity) || 1) + delta;
  if (item.quantity <= 0) {
    cart = cart.filter(i => Number(i.id) !== Number(productId));
  }
  saveCart();
}

function removeFromCart(productId) {
  cart = cart.filter(i => Number(i.id) !== Number(productId));
  saveCart();
}

function renderCart() {
  const container = document.querySelector('#cart-items, .cart-items, #cart-items-container');
  const totalEl = document.querySelector('#cart-total, .cart-total, [data-cart-total]');
  const total = cart.reduce((sum, item) => sum + (Number(item.precio) * (Number(item.quantity) || 1)), 0);

  if (totalEl) totalEl.textContent = `$${total.toFixed(2)}`;
  if (!container) return;

  if (cart.length === 0) {
    container.innerHTML = `<div class="text-center py-12 text-zinc-500 text-sm">Tu carrito está vacío</div>`;
    return;
  }

  container.innerHTML = cart.map(item => `
    <div class="flex items-center gap-3 p-3 bg-zinc-900 border border-zinc-800 rounded-lg mb-2">
      <img src="${item.imagen || 'img/black_sweatshirt.jpg'}" alt="${item.nombre}" class="w-14 h-14 object-cover rounded bg-black" onerror="this.src='img/black_sweatshirt.jpg'">
      <div class="flex-grow min-w-0">
        <h4 class="text-white text-sm font-bold truncate">${item.nombre}</h4>
        <div class="text-zinc-400 text-xs">$${Number(item.precio).toFixed(2)}</div>
        <div class="flex items-center gap-2 mt-2">
          <button onclick="updateCartQty(${item.id}, -1)" class="w-6 h-6 bg-zinc-800 hover:bg-zinc-700 text-white rounded flex items-center justify-center text-xs">-</button>
          <span class="text-white text-xs font-bold px-1">${item.quantity || 1}</span>
          <button onclick="updateCartQty(${item.id}, 1)" class="w-6 h-6 bg-zinc-800 hover:bg-zinc-700 text-white rounded flex items-center justify-center text-xs">+</button>
        </div>
      </div>
      <button onclick="removeFromCart(${item.id})" class="text-zinc-500 hover:text-red-400 p-1">
        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
      </button>
    </div>
  `).join('');
}

function toggleCart(open) {
  const drawer = document.querySelector('#cart-drawer, .cart-drawer, #cart-sidebar, #cart-modal');
  if (!drawer) return;

  const isOpen = typeof open === 'boolean' ? open : drawer.classList.contains('translate-x-full') || drawer.classList.contains('hidden');

  if (isOpen) {
    drawer.classList.remove('translate-x-full', 'hidden');
    drawer.classList.add('translate-x-0');
    renderCart();
  } else {
    drawer.classList.add('translate-x-full');
    setTimeout(() => { if (drawer.classList.contains('translate-x-full')) drawer.classList.add('hidden'); }, 300);
  }
}

// ---------------- AUTH SYSTEM ----------------
function updateAuthUI() {
  const authBtns = document.querySelectorAll('[data-auth-btn], #open-auth-btn, .auth-btn, #auth-button');
  const userContainers = document.querySelectorAll('#user-profile-widget, #user-session-badge, .user-badge-container');

  authBtns.forEach(btn => {
    if (currentUser) {
      btn.innerHTML = `<span class="flex items-center gap-2"><span class="w-2 h-2 rounded-full bg-emerald-400"></span>${currentUser.nombre.split(' ')[0]}</span>`;
      btn.onclick = () => openAccountModal();
    } else {
      btn.innerHTML = `<span>Ingresar</span>`;
      btn.onclick = () => openAuthModal();
    }
  });

  userContainers.forEach(c => {
    if (currentUser) {
      c.innerHTML = `
        <div class="flex items-center gap-2 bg-zinc-900 border border-zinc-800 px-3 py-1.5 rounded-lg cursor-pointer hover:border-zinc-700 transition" onclick="openAccountModal()">
          <span class="w-2.5 h-2.5 rounded-full ${currentUser.role === 'ADMIN' ? 'bg-yellow-400' : 'bg-emerald-400'}"></span>
          <span class="text-xs font-bold text-white">${currentUser.nombre}</span>
          <span class="text-[10px] bg-zinc-800 px-1.5 py-0.5 rounded text-zinc-400">${currentUser.role}</span>
        </div>`;
      c.style.display = '';
    } else {
      c.style.display = 'none';
    }
  });
}

function quickFill(role) {
  const isAdm = role === 'admin';
  const emailInput = document.querySelector('#auth-email, #email, input[type="email"]');
  const passInput = document.querySelector('#auth-password, #password, input[type="password"]');

  if (emailInput) emailInput.value = isAdm ? 'admin@bonez.com' : 'cliente@bonez.com';
  if (passInput) passInput.value = isAdm ? 'admin123' : 'cliente123';

  handleAuth(isAdm ? 'admin@bonez.com' : 'cliente@bonez.com', isAdm ? 'admin123' : 'cliente123');
}

function handleAuth(customEmail, customPass) {
  const emailInput = document.querySelector('#auth-email, #email, input[type="email"]');
  const passInput = document.querySelector('#auth-password, #password, input[type="password"]');
  const nameInput = document.querySelector('#auth-name, #name, #register-name, input[name="name"]');

  const email = (customEmail || (emailInput ? emailInput.value : '')).trim().toLowerCase();
  const pass = (customPass || (passInput ? passInput.value : '')).trim();
  const name = nameInput ? nameInput.value.trim() : '';

  if (!email || !pass) {
    alert('Por favor ingresa tu correo y contraseña.');
    return;
  }

  const preset = PRESET_USERS.find(u => u.email.toLowerCase() === email && u.password === pass);
  if (preset) {
    saveUser(preset);
    closeAuthModal();
    return;
  }

  const registered = JSON.parse(localStorage.getItem('bonez_registered_users') || '[]');
  const existing = registered.find(u => u.email.toLowerCase() === email);

  if (existing) {
    if (existing.password === pass) {
      saveUser(existing);
      closeAuthModal();
    } else {
      alert('Contraseña incorrecta.');
    }
  } else {
    const newUser = {
      nombre: name || email.split('@')[0],
      email: email,
      password: pass,
      role: 'CLIENTE'
    };
    registered.push(newUser);
    localStorage.setItem('bonez_registered_users', JSON.stringify(registered));
    saveUser(newUser);
    closeAuthModal();
  }
}

function logoutUser() {
  saveUser(null);
  closeAccountModal();
}

function openAuthModal() {
  let modal = document.querySelector('#auth-modal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'auth-modal';
    modal.className = 'fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4';
    document.body.appendChild(modal);
  }
  modal.innerHTML = `
    <div class="bg-zinc-950 border border-zinc-800 rounded-2xl max-w-md w-full p-6 text-white relative shadow-2xl">
      <button onclick="closeAuthModal()" class="absolute top-4 right-4 text-zinc-400 hover:text-white text-xl font-bold">&times;</button>
      <div class="text-center mb-6">
        <h2 class="text-2xl font-black uppercase tracking-wider">Acceso BoneZ</h2>
        <p class="text-xs text-zinc-400 mt-1">Ingresa o crea una cuenta para continuar</p>
      </div>

      <div class="grid grid-cols-2 gap-2 mb-6">
        <button type="button" onclick="quickFill('admin')" class="py-2.5 bg-yellow-500/10 border border-yellow-500/30 hover:bg-yellow-500/20 text-yellow-300 rounded-lg text-xs font-bold transition">Acceso Admin</button>
        <button type="button" onclick="quickFill('cliente')" class="py-2.5 bg-zinc-800 hover:bg-zinc-700 text-white rounded-lg text-xs font-bold transition">Acceso Cliente</button>
      </div>

      <form onsubmit="event.preventDefault(); handleAuth();" class="space-y-4">
        <div>
          <label class="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-1">Nombre (Opcional)</label>
          <input id="auth-name" type="text" placeholder="Tu Nombre" class="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-white">
        </div>
        <div>
          <label class="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-1">Correo Electrónico</label>
          <input id="auth-email" type="email" placeholder="ejemplo@bonez.com" required class="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-white">
        </div>
        <div>
          <label class="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-1">Contraseña</label>
          <input id="auth-password" type="password" placeholder="••••••••" required class="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-white">
        </div>
        <button type="submit" class="w-full bg-white text-black hover:bg-zinc-200 py-3 rounded-lg font-bold text-xs uppercase tracking-wider transition">
          Ingresar / Registrarse
        </button>
      </form>
    </div>
  `;
  modal.classList.remove('hidden');
}

function closeAuthModal() {
  const modal = document.querySelector('#auth-modal');
  if (modal) modal.classList.add('hidden');
}

function openAccountModal() {
  if (!currentUser) return openAuthModal();
  let modal = document.querySelector('#account-modal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'account-modal';
    modal.className = 'fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4';
    document.body.appendChild(modal);
  }
  modal.innerHTML = `
    <div class="bg-zinc-950 border border-zinc-800 rounded-2xl max-w-sm w-full p-6 text-white relative shadow-2xl text-center">
      <button onclick="closeAccountModal()" class="absolute top-4 right-4 text-zinc-400 hover:text-white text-xl font-bold">&times;</button>
      <div class="w-16 h-16 rounded-full bg-zinc-800 border-2 border-zinc-700 flex items-center justify-center mx-auto mb-4 text-xl font-bold">
        ${currentUser.nombre.charAt(0).toUpperCase()}
      </div>
      <h3 class="text-lg font-bold">${currentUser.nombre}</h3>
      <p class="text-xs text-zinc-400">${currentUser.email}</p>
      <div class="inline-block mt-2 px-2 py-0.5 rounded text-[11px] font-bold ${currentUser.role === 'ADMIN' ? 'bg-yellow-500/20 text-yellow-300 border border-yellow-500/30' : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'}">
        ROL: ${currentUser.role}
      </div>
      <div class="mt-6 flex flex-col gap-2">
        <button onclick="logoutUser()" class="w-full bg-red-500/20 text-red-300 border border-red-500/30 hover:bg-red-500/30 py-2.5 rounded-lg text-xs font-bold uppercase tracking-wider transition">
          Cerrar Sesión
        </button>
      </div>
    </div>
  `;
  modal.classList.remove('hidden');
}

function closeAccountModal() {
  const modal = document.querySelector('#account-modal');
  if (modal) modal.classList.add('hidden');
}

// ---------------- ADMIN CRUD MODAL ----------------
function openEditProductModal(productId) {
  const p = products.find(i => Number(i.id) === Number(productId));
  if (!p) return;

  let modal = document.querySelector('#edit-product-modal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'edit-product-modal';
    modal.className = 'fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4';
    document.body.appendChild(modal);
  }

  modal.innerHTML = `
    <div class="bg-zinc-950 border border-zinc-800 rounded-2xl max-w-md w-full p-6 text-white relative shadow-2xl">
      <button onclick="document.querySelector('#edit-product-modal').classList.add('hidden')" class="absolute top-4 right-4 text-zinc-400 hover:text-white text-xl font-bold">&times;</button>
      <h3 class="text-lg font-bold uppercase tracking-wider mb-4">Editar Producto</h3>
      <form onsubmit="event.preventDefault(); saveEdit(${p.id});" class="space-y-4">
        <div>
          <label class="block text-xs font-bold text-zinc-400 uppercase mb-1">Nombre</label>
          <input id="edit-p-name" type="text" value="${p.nombre}" required class="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-white">
        </div>
        <div>
          <label class="block text-xs font-bold text-zinc-400 uppercase mb-1">Precio ($)</label>
          <input id="edit-p-price" type="number" step="0.01" value="${p.precio}" required class="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-white">
        </div>
        <div>
          <label class="block text-xs font-bold text-zinc-400 uppercase mb-1">Categoría</label>
          <select id="edit-p-cat" class="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-white">
            <option value="hoodies" ${p.categoria === 'hoodies' ? 'selected' : ''}>Hoodies</option>
            <option value="camisetas" ${p.categoria === 'camisetas' ? 'selected' : ''}>Camisetas</option>
            <option value="pantalones" ${p.categoria === 'pantalones' ? 'selected' : ''}>Pantalones</option>
            <option value="accesorios" ${p.categoria === 'accesorios' ? 'selected' : ''}>Accesorios</option>
            <option value="chaquetas" ${p.categoria === 'chaquetas' ? 'selected' : ''}>Chaquetas</option>
          </select>
        </div>
        <button type="submit" class="w-full bg-white text-black hover:bg-zinc-200 py-3 rounded-lg font-bold text-xs uppercase tracking-wider transition">
          Guardar Cambios
        </button>
      </form>
    </div>
  `;
  modal.classList.remove('hidden');
}

function saveEdit(productId) {
  const p = products.find(i => Number(i.id) === Number(productId));
  if (!p) return;

  const name = document.querySelector('#edit-p-name').value;
  const price = parseFloat(document.querySelector('#edit-p-price').value);
  const cat = document.querySelector('#edit-p-cat').value;

  if (name && !isNaN(price)) {
    p.nombre = name;
    p.precio = price;
    p.categoria = cat;
    saveProducts();
    renderProducts();
    document.querySelector('#edit-product-modal').classList.add('hidden');
  }
}

function deleteProduct(productId) {
  if (!confirm('¿Estás seguro de que deseas eliminar este producto?')) return;
  products = products.filter(p => Number(p.id) !== Number(productId));
  saveProducts();
  renderProducts();
}

function openProductModal(productId) {
  const p = products.find(i => Number(i.id) === Number(productId));
  if (!p) return;

  let modal = document.querySelector('#product-modal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'product-modal';
    modal.className = 'fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4';
    document.body.appendChild(modal);
  }

  modal.innerHTML = `
    <div class="bg-zinc-950 border border-zinc-800 rounded-2xl max-w-lg w-full overflow-hidden text-white relative shadow-2xl">
      <button onclick="document.querySelector('#product-modal').classList.add('hidden')" class="absolute top-4 right-4 z-10 bg-black/60 w-8 h-8 rounded-full flex items-center justify-center text-zinc-400 hover:text-white">&times;</button>
      <div class="aspect-video bg-black/50 overflow-hidden">
        <img src="${p.imagen || 'img/black_sweatshirt.jpg'}" alt="${p.nombre}" class="w-full h-full object-cover" onerror="this.src='img/black_sweatshirt.jpg'">
      </div>
      <div class="p-6">
        <div class="flex justify-between items-start gap-4">
          <div>
            <span class="text-[10px] font-bold uppercase tracking-wider text-zinc-400 bg-zinc-900 px-2 py-0.5 rounded">${p.categoria}</span>
            <h2 class="text-xl font-black uppercase mt-1 tracking-wide">${p.nombre}</h2>
          </div>
          <span class="text-xl font-black text-white">$${Number(p.precio).toFixed(2)}</span>
        </div>
        <p class="text-xs text-zinc-400 mt-4 leading-relaxed">${p.descripcion || 'Prenda exclusiva BoneZ confeccionada con estándares de máxima durabilidad y corte contemporáneo.'}</p>
        <button onclick="addToCart(${p.id}); document.querySelector('#product-modal').classList.add('hidden');" class="mt-6 w-full bg-white text-black hover:bg-zinc-200 py-3 rounded-lg font-bold text-xs uppercase tracking-wider transition active:scale-95">
          Añadir al Carrito
        </button>
      </div>
    </div>
  `;
  modal.classList.remove('hidden');
}

// ---------------- CHECKOUT FLOW ----------------
function proceedToCheckout() {
  if (cart.length === 0) {
    alert('Tu carrito está vacío.');
    return;
  }
  if (!currentUser) {
    alert('Debes iniciar sesión para realizar tu pedido.');
    openAuthModal();
    return;
  }
  toggleCart(false);
  showView('checkout');
}

function showView(viewName) {
  const catalogView = document.querySelector('#view-catalog, main, #main-content');
  const checkoutView = document.querySelector('#view-checkout');
  const confirmView = document.querySelector('#view-confirmation');

  if (viewName === 'checkout') {
    if (catalogView) catalogView.style.display = 'none';
    if (confirmView) confirmView.style.display = 'none';
    if (checkoutView) {
      checkoutView.style.display = 'block';
      renderCheckoutView();
    }
  } else if (viewName === 'confirmation') {
    if (catalogView) catalogView.style.display = 'none';
    if (checkoutView) checkoutView.style.display = 'none';
    if (confirmView) confirmView.style.display = 'block';
  } else {
    if (catalogView) catalogView.style.display = '';
    if (checkoutView) checkoutView.style.display = 'none';
    if (confirmView) confirmView.style.display = 'none';
  }
}

function renderCheckoutView() {
  const container = document.querySelector('#checkout-summary, #checkout-items-list');
  const total = cart.reduce((s, i) => s + (Number(i.precio) * (Number(i.quantity) || 1)), 0);
  const checkoutTotal = document.querySelector('#checkout-total, [data-checkout-total]');

  if (checkoutTotal) checkoutTotal.textContent = `$${total.toFixed(2)}`;

  if (container) {
    container.innerHTML = cart.map(i => `
      <div class="flex justify-between items-center py-2 border-b border-zinc-800 text-sm">
        <span class="text-zinc-300">${i.nombre} <span class="text-xs text-zinc-500">x${i.quantity || 1}</span></span>
        <span class="font-bold text-white">$${(Number(i.precio) * (Number(i.quantity) || 1)).toFixed(2)}</span>
      </div>
    `).join('');
  }
}

function confirmOrder() {
  if (!currentUser) {
    alert('Debes iniciar sesión.');
    openAuthModal();
    return;
  }
  if (cart.length === 0) {
    alert('No hay productos en el carrito.');
    return;
  }

  const orderId = 'BNZ-' + Math.floor(100000 + Math.random() * 900000);
  const total = cart.reduce((s, i) => s + (Number(i.precio) * (Number(i.quantity) || 1)), 0);

  const orderData = {
    id: orderId,
    usuario: currentUser.email,
    items: [...cart],
    total: total,
    fecha: new Date().toISOString()
  };

  const orders = JSON.parse(localStorage.getItem('bonez_orders') || '[]');
  orders.push(orderData);
  localStorage.setItem('bonez_orders', JSON.stringify(orders));

  cart = [];
  saveCart();

  const receiptContainer = document.querySelector('#order-receipt, #confirmation-details');
  if (receiptContainer) {
    receiptContainer.innerHTML = `
      <div class="bg-zinc-900 border border-zinc-800 rounded-xl p-6 text-center max-w-md mx-auto my-8">
        <div class="w-12 h-12 bg-emerald-500/20 text-emerald-400 rounded-full flex items-center justify-center mx-auto mb-4 text-2xl">✓</div>
        <h2 class="text-xl font-black uppercase text-white">¡Pedido Confirmado!</h2>
        <p class="text-xs text-zinc-400 mt-1">Número de orden: <strong class="text-white">${orderId}</strong></p>
        <div class="mt-4 border-t border-b border-zinc-800 py-3 text-left space-y-1">
          <div class="flex justify-between text-xs text-zinc-400"><span>Cliente:</span><span class="text-white">${currentUser.nombre}</span></div>
          <div class="flex justify-between text-xs text-zinc-400"><span>Total Pagado:</span><span class="text-emerald-400 font-bold">$${total.toFixed(2)}</span></div>
        </div>
        <button onclick="showView('catalog')" class="mt-6 w-full bg-white text-black py-2.5 rounded-lg font-bold text-xs uppercase tracking-wider hover:bg-zinc-200 transition">
          Volver a la Tienda
        </button>
      </div>
    `;
  }

  showView('confirmation');
}

// ---------------- BÚSQUEDA Y LISTENERS ----------------
function setupSearchInputs() {
  const searchInputs = document.querySelectorAll('#search-input, #search, .search-input, input[type="search"], input[placeholder*="Buscar" i], input[placeholder*="Search" i]');
  searchInputs.forEach(input => {
    input.addEventListener('input', (e) => {
      searchQuery = e.target.value;
      renderProducts();
    });
    input.addEventListener('keyup', (e) => {
      searchQuery = e.target.value;
      renderProducts();
    });
    const form = input.closest('form');
    if (form) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        searchQuery = input.value;
        renderProducts();
      });
    }
  });
}

// Exportaciones globales
window.addToCart = addToCart;
window.updateCartQty = updateCartQty;
window.removeFromCart = removeFromCart;
window.toggleCart = toggleCart;
window.openAuthModal = openAuthModal;
window.closeAuthModal = closeAuthModal;
window.openAccountModal = openAccountModal;
window.closeAccountModal = closeAccountModal;
window.quickFill = quickFill;
window.handleAuth = handleAuth;
window.logoutUser = logoutUser;
window.openProductModal = openProductModal;
window.openEditProductModal = openEditProductModal;
window.saveEdit = saveEdit;
window.deleteProduct = deleteProduct;
window.proceedToCheckout = proceedToCheckout;
window.confirmOrder = confirmOrder;
window.showView = showView;
window.handleSearch = (val) => { searchQuery = typeof val === 'string' ? val : (val?.target?.value || ''); renderProducts(); };

document.addEventListener('DOMContentLoaded', () => {
  products = getStoredProducts();
  renderProducts();
  renderCartBadge();
  renderCart();
  updateAuthUI();
  setupSearchInputs();

  // Listeners selectivos para NO romper con el switch de idioma
  document.querySelectorAll('select').forEach(sel => {
    sel.addEventListener('change', (e) => {
      const val = normalizeText(e.target.value);
      const id = normalizeText(e.target.id);
      const name = normalizeText(e.target.name);

      // Si es el selector de idioma (ES / EN), NO tocamos las categorías
      if (id.includes('lang') || name.includes('lang') || id.includes('idioma') || val === 'es' || val === 'en' || val === 'español' || val === 'english') {
        setTimeout(renderProducts, 60);
        return;
      }

      // Si es selector de ordenamiento por precio
      if (id.includes('sort') || id.includes('orden') || val.includes('price') || val.includes('precio') || val.includes('asc') || val.includes('desc') || val.includes('menor') || val.includes('mayor')) {
        currentSort = (val.includes('asc') || val.includes('menor') || val.includes('low')) ? 'price-asc' :
                      (val.includes('desc') || val.includes('mayor') || val.includes('high')) ? 'price-desc' : 'default';
        renderProducts();
        return;
      }

      // Selector de categoría
      currentCategory = normalizeCategory(val);
      renderProducts();
    });
  });

  // Delegación de clics globales
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('button, a');
    if (!btn) return;

    // Si pulsaron un botón de cambio de idioma
    if (btn.matches('[data-lang], .lang-btn, .language-btn, [data-language]')) {
      setTimeout(renderProducts, 60);
      return;
    }

    const text = (btn.textContent || '').trim().toLowerCase();

    if (btn.matches('#cart-toggle, [data-open-cart], .cart-trigger, #cart-btn')) {
      e.preventDefault();
      toggleCart();
    }
    if (btn.matches('#cart-close, [data-close-cart], .close-cart') || (text === '×' && btn.closest('#cart-drawer'))) {
      e.preventDefault();
      toggleCart(false);
    }
    if (text.includes('pagar') || text.includes('proceder al pago') || text.includes('checkout')) {
      if (!btn.closest('#view-checkout')) {
        e.preventDefault();
        proceedToCheckout();
      }
    }
    if (text.includes('confirmar compra') || text.includes('finalizar pedido') || btn.id === 'btn-confirm-order') {
      if (btn.closest('#view-checkout') || document.querySelector('#view-checkout')?.style.display === 'block') {
        e.preventDefault();
        confirmOrder();
      }
    }
  });
});