/**
 * BONEZ STREETWEAR - Core Store Engine
 * Catálogo Inmediato | Carrito Drawer | Auth 1-Clic & Registro | Checkout & Recibo
 */

const API_URL = 'https://bonez-streetwear.onrender.com/api';

// Cuentas de Acceso Rápido (1 Clic)
const DEFAULT_ACCOUNTS = [
  { nombre: 'Cliente Demo', email: 'cliente@bonez.com', password: 'cliente123', role: 'CLIENTE' },
  { nombre: 'Admin BoneZ', email: 'admin@bonez.com', password: 'admin123', role: 'ADMIN' }
];

// Catálogo Oficial BoneZ (12 Prendas)
const OFFICIAL_PRODUCTS = [
  { id: 1, nombre: 'JEANS SLIM FIT', precio: 39.99, categoria: 'Pantalones', stock: 22, imagen: 'https://images.unsplash.com/photo-1542272604-780c96856592?q=80&w=800&auto=format&fit=crop', descripcion: 'Jeans corte slim fit en denim oscuro con acabados desgastados.' },
  { id: 2, nombre: 'BONEZ SKULL HEAVYWEIGHT HOODIE', precio: 64.99, categoria: 'Sudaderas', stock: 17, imagen: 'https://images.unsplash.com/photo-1556905055-8f358a7a47b2?q=80&w=800&auto=format&fit=crop', descripcion: 'Hoodie negro heavyweight 450 GSM con serigrafía de cráneo gótico.' },
  { id: 3, nombre: 'DEATH VALLEY ACID WASH HOODIE', precio: 69.99, categoria: 'Sudaderas', stock: 11, imagen: 'https://images.unsplash.com/photo-1509967419530-da38b4704bc6?q=80&w=800&auto=format&fit=crop', descripcion: 'Sudadera con capucha en lavado ácido gris con corte oversized.' },
  { id: 4, nombre: 'CYBER SKELETON ZIP-UP HOODIE', precio: 74.99, categoria: 'Sudaderas', stock: 10, imagen: 'https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?q=80&w=800&auto=format&fit=crop', descripcion: 'Chaqueta con cremallera completa e ilustraciones de esqueleto cibernético.' },
  { id: 5, nombre: 'RIBCAGE ANATOMICAL TEE', precio: 34.99, categoria: 'Camisetas', stock: 25, imagen: 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?q=80&w=800&auto=format&fit=crop', descripcion: 'Camiseta negra 100% algodón peinado con estampado anatómico frontal.' },
  { id: 6, nombre: 'SKELETON PEACE SIGN TEE', precio: 32.50, categoria: 'Camisetas', stock: 30, imagen: 'https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?q=80&w=800&auto=format&fit=crop', descripcion: 'Camiseta de corte urbano con gráfico de mano esquelética.' },
  { id: 7, nombre: 'GRIM REAPER VINTAGE TEE', precio: 36.00, categoria: 'Camisetas', stock: 20, imagen: 'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?q=80&w=800&auto=format&fit=crop', descripcion: 'Camiseta vintage lavado mineral con gráfica clásica.' },
  { id: 8, nombre: 'ETERNAL SPINE OVERSIZED TEE', precio: 34.00, categoria: 'Camisetas', stock: 15, imagen: 'https://images.unsplash.com/photo-1576566588028-4147f3842f27?q=80&w=800&auto=format&fit=crop', descripcion: 'Camiseta boxy fit con columna vertebral en la espalda.' },
  { id: 9, nombre: 'RIBCAGE TACTICAL CARGO PANTS', precio: 140.00, categoria: 'Pantalones', stock: 22, imagen: 'https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?q=80&w=800&auto=format&fit=crop', descripcion: 'Pantalón cargo técnico impermeable con correas tácticas ajustables.' },
  { id: 10, nombre: 'SKULL EMBROIDERED BEANIE', precio: 35.00, categoria: 'Accesorios', stock: 14, imagen: 'https://images.unsplash.com/photo-1576871337632-b9aef4c17ab9?q=80&w=800&auto=format&fit=crop', descripcion: 'Gorro de punto acrílico acanalado negro con parche frontal bordado.' },
  { id: 11, nombre: 'CYBER SKELETON BALACLAVA', precio: 45.00, categoria: 'Accesorios', stock: 8, imagen: 'https://images.unsplash.com/photo-1508214751196-bcfd4ca60f91?q=80&w=800&auto=format&fit=crop', descripcion: 'Pasamontañas técnico transpirable con estampado reflectante.' },
  { id: 12, nombre: 'FEMUR BONE INDUSTRIAL BELT', precio: 40.00, categoria: 'Accesorios', stock: 11, imagen: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?q=80&w=800&auto=format&fit=crop', descripcion: 'Cinturón industrial de alta resistencia con hebilla metálica.' }
];

let products = [...OFFICIAL_PRODUCTS];
let currentCategory = 'all';
let currentSearch = '';
let currentSort = 'default';

// ==========================================
// ARRANQUE SEGURO
// ==========================================
function startBoneZApp() {
  initStorage();
  ensureCatalogVisible();
  renderProducts();
  initCartUI();
  initAuthUI();
  initCatalogFilters();
  initCheckoutFlow();
  updateCartBadge();
  syncProductsFromAPI();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', startBoneZApp);
} else {
  startBoneZApp();
}

window.addEventListener('load', () => {
  renderProducts();
});

function initStorage() {
  try {
    if (!localStorage.getItem('bonez_cart')) localStorage.setItem('bonez_cart', JSON.stringify([]));
    if (!localStorage.getItem('bonez_registered_users')) localStorage.setItem('bonez_registered_users', JSON.stringify(DEFAULT_ACCOUNTS));
    if (!localStorage.getItem('bonez_orders')) localStorage.setItem('bonez_orders', JSON.stringify([]));
  } catch (e) {}
}

// Sincronización en segundo plano con límite de 4 segundos para no retrasar la tienda
async function syncProductsFromAPI() {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 4000);

    const res = await fetch(`${API_URL}/productos`, { signal: controller.signal });
    clearTimeout(timeoutId);

    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data) && data.length > 0) {
        products = data.map(p => ({
          id: p.id_producto || p.id,
          nombre: p.nombre_producto || p.nombre || 'Prenda BoneZ',
          precio: parseFloat(p.precio_unitario || p.precio) || 0,
          stock: parseInt(p.stock, 10) || 0,
          categoria: p.categoria || 'Streetwear',
          imagen: p.imagen_url || p.imagen || OFFICIAL_PRODUCTS[0].imagen,
          descripcion: p.descripcion || 'Prenda exclusiva BoneZ Streetwear.'
        }));
        renderProducts();
      }
    }
  } catch (err) {
    // Si Render duerme o se agota el tiempo, el catálogo oficial ya está visible
  }
}

// ==========================================
// CONTROL DE VISTAS (CATALOGO, CHECKOUT, RECIBO)
// ==========================================
function ensureCatalogVisible() {
  const catalogView = document.getElementById('view-catalog') || 
                      document.getElementById('catalog-view') || 
                      document.getElementById('catalog') || 
                      document.getElementById('tienda');
  if (catalogView) {
    catalogView.classList.remove('hidden');
    catalogView.style.display = '';
  }

  ['view-checkout', 'view-receipt', 'view-orders', 'checkout-view', 'receipt-view', 'orders-view'].forEach(id => {
    const el = document.getElementById(id);
    if (el) {
      el.classList.add('hidden');
      el.style.display = 'none';
    }
  });
}

function showView(viewName) {
  const views = {
    catalog: document.getElementById('view-catalog') || document.getElementById('catalog-view') || document.getElementById('catalog') || document.getElementById('tienda'),
    checkout: document.getElementById('view-checkout') || document.getElementById('checkout-view'),
    receipt: document.getElementById('view-receipt') || document.getElementById('receipt-view'),
    orders: document.getElementById('view-orders') || document.getElementById('orders-view')
  };

  Object.entries(views).forEach(([key, el]) => {
    if (el) {
      if (key === viewName) {
        el.classList.remove('hidden');
        el.style.display = '';
      } else {
        el.classList.add('hidden');
        el.style.display = 'none';
      }
    }
  });

  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// ==========================================
// LOCALIZADOR UNIVERSAL DEL GRID
// ==========================================
function findProductsGrid() {
  const ids = [
    'products-grid',
    'productos-grid',
    'grid-productos',
    'products-container',
    'productos-container',
    'product-grid',
    'catalog-grid',
    'tienda-grid',
    'products-list',
    'items-grid'
  ];

  for (const id of ids) {
    const el = document.getElementById(id);
    if (el) return el;
  }

  const selectors = [
    '[data-products-grid]',
    '#view-catalog .grid',
    '#catalog-view .grid',
    '#catalog .grid',
    'main .grid'
  ];

  for (const sel of selectors) {
    const el = document.querySelector(sel);
    if (el) return el;
  }

  const parent = document.getElementById('view-catalog') || document.querySelector('main');
  if (parent) {
    let created = parent.querySelector('.grid');
    if (!created) {
      created = document.createElement('div');
      created.id = 'products-grid';
      created.className = 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 py-6';
      parent.appendChild(created);
    }
    return created;
  }

  return null;
}

// Comparador flexible de categorías
function matchCategory(productCat, selectedCat) {
  if (!selectedCat || selectedCat === 'all' || selectedCat === 'todos' || selectedCat === '*') {
    return true;
  }
  const p = (productCat || '').toLowerCase().trim();
  const s = (selectedCat || '').toLowerCase().trim();

  if (p === s) return true;

  const aliases = {
    'sudaderas': ['sudaderas', 'hoodies', 'hoodie'],
    'hoodies': ['sudaderas', 'hoodies', 'hoodie'],
    'camisetas': ['camisetas', 'tees', 't-shirts', 'tshirts'],
    'tees': ['camisetas', 'tees', 't-shirts', 'tshirts'],
    'pantalones': ['pantalones', 'pants', 'jeans', 'cargos'],
    'pants': ['pantalones', 'pants', 'jeans', 'cargos'],
    'accesorios': ['accesorios', 'accessories', 'beanies'],
    'accessories': ['accesorios', 'accessories', 'beanies']
  };

  const group = aliases[s];
  if (group && group.includes(p)) return true;

  return p.includes(s) || s.includes(p);
}

// ==========================================
// RENDERIZADO DEL CATÁLOGO
// ==========================================
function renderProducts() {
  const grid = findProductsGrid();
  if (!grid) return;

  // Ocultar cualquier estado de carga anterior
  document.querySelectorAll('#catalog-loading, #products-loading, #loading-spinner, #grid-loading, .loading-skeleton, .skeleton').forEach(el => {
    el.classList.add('hidden');
    el.style.display = 'none';
  });

  grid.classList.remove('hidden');
  grid.style.display = '';

  let filtered = products.filter(p => {
    if (!p) return false;
    const matchCat = matchCategory(p.categoria, currentCategory);
    const name = (p.nombre || '').toLowerCase();
    const desc = (p.descripcion || '').toLowerCase();
    const matchSearch = !currentSearch || name.includes(currentSearch) || desc.includes(currentSearch);
    return matchCat && matchSearch;
  });

  if (currentSort === 'price-asc') filtered.sort((a, b) => a.precio - b.precio);
  else if (currentSort === 'price-desc') filtered.sort((a, b) => b.precio - a.precio);
  else if (currentSort === 'name-asc') filtered.sort((a, b) => (a.nombre || '').localeCompare(b.nombre || ''));

  if (filtered.length === 0) {
    grid.innerHTML = `
      <div class="col-span-full py-16 text-center text-zinc-500 font-mono">
        <p class="text-xl font-bold">NO SE ENCONTRARON PRENDAS</p>
        <p class="text-xs mt-2 text-zinc-600">Prueba con otra categoría o término de búsqueda.</p>
        <button onclick="resetFilters()" class="mt-4 px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-white text-xs font-mono rounded">
          Ver Todo el Catálogo
        </button>
      </div>`;
    return;
  }

  grid.innerHTML = filtered.map(p => `
    <div class="bg-zinc-900 border border-zinc-800 rounded-lg overflow-hidden flex flex-col hover:border-zinc-700 transition group">
      <div class="relative aspect-square overflow-hidden bg-zinc-950">
        <img src="${p.imagen}" alt="${p.nombre}" class="w-full h-full object-cover group-hover:scale-105 transition duration-300" onerror="this.src='${OFFICIAL_PRODUCTS[0].imagen}'" />
        <span class="absolute top-2 left-2 bg-black/80 backdrop-blur border border-zinc-800 text-[10px] font-mono uppercase px-2 py-0.5 text-zinc-300 rounded">
          ${p.categoria || 'Streetwear'}
        </span>
      </div>
      <div class="p-4 flex flex-col flex-1 justify-between">
        <div>
          <h3 class="font-bold text-white text-sm tracking-wide mb-1 uppercase font-mono">${p.nombre}</h3>
          <p class="text-zinc-400 text-xs line-clamp-2 mb-3">${p.descripcion || ''}</p>
        </div>
        <div class="pt-3 border-t border-zinc-800/80 flex items-center justify-between">
          <div>
            <span class="text-xs text-zinc-500 block font-mono">PRECIO</span>
            <span class="text-white font-mono font-bold text-base">$${Number(p.precio).toFixed(2)}</span>
          </div>
          <button onclick="addToCart('${p.id}')" class="bg-white hover:bg-zinc-200 text-black px-3 py-1.5 rounded text-xs font-mono font-bold uppercase transition flex items-center gap-1 active:scale-95 cursor-pointer">
            + Añadir
          </button>
        </div>
      </div>
    </div>
  `).join('');
}

function resetFilters() {
  currentCategory = 'all';
  currentSearch = '';
  currentSort = 'default';
  const searchInput = document.getElementById('search-input');
  if (searchInput) searchInput.value = '';
  document.querySelectorAll('.category-btn, [data-category]').forEach(btn => {
    const cat = btn.getAttribute('data-category') || '';
    if (cat === 'all' || cat === 'todos' || !cat) {
      btn.classList.add('bg-white', 'text-black', 'active');
      btn.classList.remove('text-zinc-400');
    } else {
      btn.classList.remove('bg-white', 'text-black', 'active');
      btn.classList.add('text-zinc-400');
    }
  });
  renderProducts();
}

function initCatalogFilters() {
  document.querySelectorAll('.category-btn, [data-category], .filter-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      document.querySelectorAll('.category-btn, [data-category], .filter-btn').forEach(b => {
        b.classList.remove('bg-white', 'text-black', 'active');
        b.classList.add('text-zinc-400');
      });
      btn.classList.add('bg-white', 'text-black', 'active');
      btn.classList.remove('text-zinc-400');

      currentCategory = btn.getAttribute('data-category') || btn.getAttribute('data-filter') || 'all';
      renderProducts();
    });
  });

  const searchInput = document.getElementById('search-input') || document.querySelector('input[type="search"]');
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      currentSearch = e.target.value.toLowerCase().trim();
      renderProducts();
    });
  }

  const sortSelect = document.getElementById('sort-select') || document.querySelector('select[name="sort"]');
  if (sortSelect) {
    sortSelect.addEventListener('change', (e) => {
      currentSort = e.target.value;
      renderProducts();
    });
  }
}

// ==========================================
// CARRITO DE COMPRAS
// ==========================================
function getCart() {
  try {
    return JSON.parse(localStorage.getItem('bonez_cart')) || [];
  } catch {
    return [];
  }
}

function saveCart(cart) {
  try {
    localStorage.setItem('bonez_cart', JSON.stringify(cart));
  } catch (e) {}
  updateCartBadge();
  renderCartDrawer();
}

function updateCartBadge() {
  const cart = getCart();
  const totalCount = cart.reduce((sum, item) => sum + (item.quantity || 1), 0);
  const cartBtn = document.getElementById('cart-btn');
  if (!cartBtn) return;

  let badge = document.getElementById('cart-count');
  if (!badge) {
    badge = document.createElement('span');
    badge.id = 'cart-count';
    badge.className = 'absolute -top-1 -right-1 bg-red-600 text-white text-[10px] font-bold font-mono h-4 w-4 rounded-full flex items-center justify-center pointer-events-none z-10';
    cartBtn.style.position = 'relative';
    cartBtn.appendChild(badge);
  }

  badge.textContent = totalCount;
  badge.style.display = totalCount > 0 ? 'flex' : 'none';
}

function addToCart(productId) {
  const product = products.find(p => String(p.id) === String(productId));
  if (!product) return;

  const cart = getCart();
  const existing = cart.find(item => String(item.id) === String(productId));

  if (existing) {
    existing.quantity = (existing.quantity || 1) + 1;
  } else {
    cart.push({
      id: product.id,
      nombre: product.nombre,
      precio: product.precio,
      imagen: product.imagen,
      categoria: product.categoria,
      quantity: 1
    });
  }

  saveCart(cart);
  showToast(`Añadido: ${product.nombre}`);
  openCartDrawer();
}

function initCartUI() {
  const cartBtn = document.getElementById('cart-btn');
  const cartClose = document.getElementById('cart-close');
  const cartBackdrop = document.getElementById('cart-backdrop');
  const checkoutBtn = document.getElementById('cart-checkout-btn') || document.getElementById('checkout-btn');

  if (cartBtn) cartBtn.addEventListener('click', (e) => { e.preventDefault(); openCartDrawer(); });
  if (cartClose) cartClose.addEventListener('click', (e) => { e.preventDefault(); closeCartDrawer(); });
  if (cartBackdrop) cartBackdrop.addEventListener('click', closeCartDrawer);

  if (checkoutBtn) {
    checkoutBtn.addEventListener('click', (e) => {
      e.preventDefault();
      proceedToCheckout();
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeCartDrawer();
      closeAuthModal();
    }
  });
}

function openCartDrawer() {
  const drawer = document.getElementById('cart-drawer');
  const backdrop = document.getElementById('cart-backdrop');
  renderCartDrawer();

  if (drawer) {
    drawer.classList.remove('hidden', 'translate-x-full');
    drawer.style.setProperty('display', 'flex', 'important');
    drawer.style.setProperty('transform', 'translateX(0)', 'important');
  }
  if (backdrop) {
    backdrop.classList.remove('hidden');
    backdrop.style.setProperty('display', 'block', 'important');
  }
}

function closeCartDrawer() {
  const drawer = document.getElementById('cart-drawer');
  const backdrop = document.getElementById('cart-backdrop');

  if (drawer) {
    drawer.classList.add('translate-x-full');
    drawer.style.setProperty('transform', 'translateX(100%)', 'important');
    setTimeout(() => {
      drawer.style.setProperty('display', 'none', 'important');
    }, 200);
  }
  if (backdrop) {
    backdrop.classList.add('hidden');
    backdrop.style.setProperty('display', 'none', 'important');
  }
}

function renderCartDrawer() {
  const container = document.getElementById('cart-items');
  const subtotalEl = document.getElementById('cart-subtotal');
  const cart = getCart();

  if (!container) return;

  if (cart.length === 0) {
    container.innerHTML = `
      <div class="h-64 flex flex-col items-center justify-center text-zinc-500 font-mono text-center">
        <svg class="w-12 h-12 mb-3 text-zinc-600 stroke-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"/>
        </svg>
        <p class="text-sm font-bold">TU CARRITO ESTÁ VACÍO</p>
        <span class="text-xs text-zinc-600 mt-1">Explora las prendas y añade tus favoritas</span>
      </div>`;
    if (subtotalEl) subtotalEl.textContent = '$0.00';
    return;
  }

  let total = 0;
  container.innerHTML = cart.map(item => {
    const itemTotal = item.precio * (item.quantity || 1);
    total += itemTotal;
    return `
      <div class="flex gap-3 p-3 bg-zinc-900 border border-zinc-800 rounded-lg items-center">
        <img src="${item.imagen}" class="w-16 h-16 object-cover rounded bg-black flex-shrink-0" onerror="this.src='${OFFICIAL_PRODUCTS[0].imagen}'" />
        <div class="flex-1 min-w-0">
          <h4 class="text-white text-xs font-mono font-bold truncate uppercase">${item.nombre}</h4>
          <p class="text-zinc-400 text-xs font-mono mt-0.5">$${item.precio.toFixed(2)} c/u</p>
          <div class="flex items-center gap-2 mt-2">
            <button onclick="changeCartQty('${item.id}', -1)" class="w-6 h-6 bg-zinc-800 hover:bg-zinc-700 text-white rounded flex items-center justify-center text-xs font-mono">-</button>
            <span class="text-white font-mono text-xs px-1">${item.quantity}</span>
            <button onclick="changeCartQty('${item.id}', 1)" class="w-6 h-6 bg-zinc-800 hover:bg-zinc-700 text-white rounded flex items-center justify-center text-xs font-mono">+</button>
          </div>
        </div>
        <div class="text-right flex flex-col justify-between items-end h-full">
          <button onclick="removeFromCart('${item.id}')" class="text-zinc-500 hover:text-red-400 text-sm p-1">✕</button>
          <span class="text-white font-mono font-bold text-xs mt-3">$${itemTotal.toFixed(2)}</span>
        </div>
      </div>
    `;
  }).join('');

  if (subtotalEl) subtotalEl.textContent = `$${total.toFixed(2)}`;
}

function changeCartQty(id, delta) {
  const cart = getCart();
  const item = cart.find(i => String(i.id) === String(id));
  if (!item) return;

  item.quantity = (item.quantity || 1) + delta;
  if (item.quantity <= 0) {
    removeFromCart(id);
  } else {
    saveCart(cart);
  }
}

function removeFromCart(id) {
  const cart = getCart().filter(i => String(i.id) !== String(id));
  saveCart(cart);
}

// ==========================================
// AUTENTICACIÓN (1-CLIC DEMO + LOGIN + REGISTRO)
// ==========================================
function getCurrentUser() {
  try {
    return JSON.parse(localStorage.getItem('bonez_user')) || null;
  } catch {
    return null;
  }
}

function setCurrentUser(user) {
  try {
    if (user) localStorage.setItem('bonez_user', JSON.stringify(user));
    else localStorage.removeItem('bonez_user');
  } catch (e) {}
  updateAuthHeader();
}

function updateAuthHeader() {
  const user = getCurrentUser();
  const loginBtn = document.getElementById('login-btn') || document.getElementById('nav-login');
  let userBadge = document.getElementById('user-profile-badge');

  if (user) {
    if (loginBtn) loginBtn.style.display = 'none';

    if (!userBadge) {
      userBadge = document.createElement('div');
      userBadge.id = 'user-profile-badge';
      userBadge.className = 'flex items-center gap-2 font-mono text-xs';
      if (loginBtn && loginBtn.parentNode) {
        loginBtn.parentNode.insertBefore(userBadge, loginBtn);
      }
    }

    userBadge.style.display = 'flex';
    userBadge.innerHTML = `
      <div class="flex items-center gap-2 bg-zinc-900 border border-zinc-800 px-2.5 py-1 rounded">
        <span class="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
        <span class="text-white font-bold truncate max-w-[120px]">${user.nombre}</span>
        <span class="text-[10px] bg-zinc-800 text-zinc-400 px-1 rounded">${user.role || 'CLIENTE'}</span>
      </div>
      <button onclick="logoutUser()" class="text-zinc-400 hover:text-white px-2 py-1 bg-zinc-900 border border-zinc-800 hover:border-zinc-700 rounded transition" title="Cerrar Sesión">
        Salir
      </button>
    `;
  } else {
    if (userBadge) userBadge.style.display = 'none';
    if (loginBtn) {
      loginBtn.style.display = 'inline-flex';
      loginBtn.textContent = 'Ingresar';
    }
  }
}

function logoutUser() {
  setCurrentUser(null);
  showToast('Sesión finalizada.');
  showView('catalog');
}

function initAuthUI() {
  updateAuthHeader();
  const loginBtn = document.getElementById('login-btn') || document.getElementById('nav-login');
  if (loginBtn) {
    loginBtn.addEventListener('click', (e) => {
      e.preventDefault();
      openAuthModal();
    });
  }
}

function openAuthModal(notice = '') {
  let modal = document.getElementById('auth-modal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'auth-modal';
    modal.className = 'fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm';
    modal.onclick = (e) => { if (e.target === modal) closeAuthModal(); };
    document.body.appendChild(modal);
  }

  modal.innerHTML = `
    <div class="bg-zinc-950 border border-zinc-800 rounded-xl w-full max-w-md p-6 relative shadow-2xl font-mono text-white" onclick="event.stopPropagation()">
      <button onclick="closeAuthModal()" class="absolute top-4 right-4 text-zinc-400 hover:text-white text-lg cursor-pointer">✕</button>

      <div class="text-center mb-5">
        <h2 class="text-xl font-bold tracking-widest uppercase">BONEZ ACCESS</h2>
        <p class="text-zinc-400 text-xs mt-1">${notice || 'Entra directamente o crea tu cuenta'}</p>
      </div>

      <!-- BOTONES DE ACCESO INMEDIATO (SIN CREAR CUENTA) -->
      <div class="mb-5 p-3 bg-zinc-900/90 border border-zinc-800 rounded-lg">
        <span class="text-[11px] text-zinc-400 font-bold block mb-2 uppercase tracking-wider text-center">⚡ Acceso Rápido (1 Clic)</span>
        <div class="grid grid-cols-2 gap-2">
          <button type="button" onclick="quickLogin('cliente@bonez.com')" class="bg-zinc-800 hover:bg-zinc-700 text-white text-xs py-2 px-2 rounded font-bold transition flex items-center justify-center gap-1.5 border border-zinc-700 active:scale-95 cursor-pointer">
            <span>👤</span> Cliente Demo
          </button>
          <button type="button" onclick="quickLogin('admin@bonez.com')" class="bg-zinc-800 hover:bg-zinc-700 text-amber-400 text-xs py-2 px-2 rounded font-bold transition flex items-center justify-center gap-1.5 border border-zinc-700 active:scale-95 cursor-pointer">
            <span>🛡️</span> Admin Demo
          </button>
        </div>
      </div>

      <div class="flex border-b border-zinc-800 mb-4">
        <button id="auth-tab-login" onclick="switchAuthTab('login')" class="flex-1 py-2 text-xs font-bold border-b-2 border-white text-white cursor-pointer">INICIAR SESIÓN</button>
        <button id="auth-tab-register" onclick="switchAuthTab('register')" class="flex-1 py-2 text-xs font-bold border-b-2 border-transparent text-zinc-500 hover:text-zinc-300 cursor-pointer">REGISTRARSE</button>
      </div>

      <!-- LOGIN -->
      <form id="auth-login-form" onsubmit="handleAuthLogin(event)" class="space-y-3">
        <div>
          <label class="block text-[11px] text-zinc-400 mb-1">CORREO ELECTRÓNICO</label>
          <input type="email" id="auth-email" required placeholder="cliente@bonez.com" class="w-full bg-zinc-900 border border-zinc-800 rounded p-2.5 text-xs text-white focus:outline-none focus:border-white font-mono" />
        </div>
        <div>
          <label class="block text-[11px] text-zinc-400 mb-1">CONTRASEÑA</label>
          <input type="password" id="auth-password" required placeholder="••••••••" class="w-full bg-zinc-900 border border-zinc-800 rounded p-2.5 text-xs text-white focus:outline-none focus:border-white font-mono" />
        </div>
        <button type="submit" class="w-full bg-white hover:bg-zinc-200 text-black py-2.5 rounded font-bold text-xs uppercase tracking-wider transition mt-4 cursor-pointer">
          Entrar a BoneZ
        </button>
      </form>

      <!-- REGISTRO -->
      <form id="auth-register-form" onsubmit="handleAuthRegister(event)" class="space-y-3 hidden">
        <div>
          <label class="block text-[11px] text-zinc-400 mb-1">NOMBRE COMPLETO</label>
          <input type="text" id="reg-name" required placeholder="Tu Nombre" class="w-full bg-zinc-900 border border-zinc-800 rounded p-2.5 text-xs text-white focus:outline-none focus:border-white font-mono" />
        </div>
        <div>
          <label class="block text-[11px] text-zinc-400 mb-1">CORREO ELECTRÓNICO</label>
          <input type="email" id="reg-email" required placeholder="tu@email.com" class="w-full bg-zinc-900 border border-zinc-800 rounded p-2.5 text-xs text-white focus:outline-none focus:border-white font-mono" />
        </div>
        <div>
          <label class="block text-[11px] text-zinc-400 mb-1">CREAR CONTRASEÑA</label>
          <input type="password" id="reg-password" required placeholder="Mínimo 4 caracteres" class="w-full bg-zinc-900 border border-zinc-800 rounded p-2.5 text-xs text-white focus:outline-none focus:border-white font-mono" />
        </div>
        <button type="submit" class="w-full bg-white hover:bg-zinc-200 text-black py-2.5 rounded font-bold text-xs uppercase tracking-wider transition mt-4 cursor-pointer">
          Crear mi Cuenta
        </button>
      </form>
    </div>
  `;

  modal.style.display = 'flex';
}

function closeAuthModal() {
  const modal = document.getElementById('auth-modal');
  if (modal) modal.style.display = 'none';
}

function switchAuthTab(tab) {
  const loginForm = document.getElementById('auth-login-form');
  const regForm = document.getElementById('auth-register-form');
  const tabLogin = document.getElementById('auth-tab-login');
  const tabReg = document.getElementById('auth-tab-register');

  if (tab === 'login') {
    if (loginForm) loginForm.classList.remove('hidden');
    if (regForm) regForm.classList.add('hidden');
    if (tabLogin) tabLogin.className = 'flex-1 py-2 text-xs font-bold border-b-2 border-white text-white cursor-pointer';
    if (tabReg) tabReg.className = 'flex-1 py-2 text-xs font-bold border-b-2 border-transparent text-zinc-500 hover:text-zinc-300 cursor-pointer';
  } else {
    if (loginForm) loginForm.classList.add('hidden');
    if (regForm) regForm.classList.remove('hidden');
    if (tabReg) tabReg.className = 'flex-1 py-2 text-xs font-bold border-b-2 border-white text-white cursor-pointer';
    if (tabLogin) tabLogin.className = 'flex-1 py-2 text-xs font-bold border-b-2 border-transparent text-zinc-500 hover:text-zinc-300 cursor-pointer';
  }
}

function quickLogin(email) {
  const account = DEFAULT_ACCOUNTS.find(a => a.email.toLowerCase() === email.toLowerCase());
  if (account) {
    setCurrentUser({ nombre: account.nombre, email: account.email, role: account.role });
    closeAuthModal();
    showToast(`Bienvenido, ${account.nombre}`);
  }
}

function handleAuthLogin(e) {
  e.preventDefault();
  const email = document.getElementById('auth-email').value.trim().toLowerCase();
  const pass = document.getElementById('auth-password').value;

  const users = JSON.parse(localStorage.getItem('bonez_registered_users')) || DEFAULT_ACCOUNTS;
  const found = users.find(u => u.email.toLowerCase() === email && u.password === pass);

  if (found) {
    setCurrentUser({ nombre: found.nombre, email: found.email, role: found.role || 'CLIENTE' });
    closeAuthModal();
    showToast(`Bienvenido, ${found.nombre}`);
  } else {
    alert('Credenciales no encontradas.\nPuedes entrar con "⚡ Cliente Demo" o crear una cuenta nueva en REGISTRARSE.');
  }
}

function handleAuthRegister(e) {
  e.preventDefault();
  const name = document.getElementById('reg-name').value.trim();
  const email = document.getElementById('reg-email').value.trim().toLowerCase();
  const pass = document.getElementById('reg-password').value;

  if (pass.length < 4) {
    alert('La contraseña debe tener al menos 4 caracteres.');
    return;
  }

  let users = JSON.parse(localStorage.getItem('bonez_registered_users')) || [...DEFAULT_ACCOUNTS];
  if (users.some(u => u.email.toLowerCase() === email)) {
    alert('Este correo ya está registrado.');
    return;
  }

  const newUser = { nombre: name, email, password: pass, role: 'CLIENTE' };
  users.push(newUser);
  localStorage.setItem('bonez_registered_users', JSON.stringify(users));

  setCurrentUser({ nombre: newUser.nombre, email: newUser.email, role: 'CLIENTE' });
  closeAuthModal();
  showToast(`¡Cuenta creada! Bienvenido, ${newUser.nombre}`);
}

// ==========================================
// CHECKOUT Y CONFIRMACIÓN DE COMPRA
// ==========================================
function proceedToCheckout() {
  const cart = getCart();
  if (cart.length === 0) {
    showToast('El carrito está vacío.');
    return;
  }

  const user = getCurrentUser();
  if (!user) {
    closeCartDrawer();
    openAuthModal('Inicia sesión para continuar con tu compra');
    return;
  }

  closeCartDrawer();
  renderCheckoutView();
  showView('checkout');
}

function renderCheckoutView() {
  const user = getCurrentUser();
  const cart = getCart();
  const total = cart.reduce((sum, i) => sum + i.precio * (i.quantity || 1), 0);

  const nameInput = document.getElementById('checkout-name');
  const emailInput = document.getElementById('checkout-email');
  if (nameInput && user) nameInput.value = user.nombre || '';
  if (emailInput && user) emailInput.value = user.email || '';

  const summaryItems = document.getElementById('checkout-summary-items');
  const summaryTotal = document.getElementById('checkout-total') || document.getElementById('checkout-summary-total');

  if (summaryItems) {
    summaryItems.innerHTML = cart.map(i => `
      <div class="flex justify-between items-center text-xs font-mono py-1.5 border-b border-zinc-800">
        <span class="text-zinc-300 truncate max-w-[200px]">${i.nombre} <span class="text-zinc-500">x${i.quantity}</span></span>
        <span class="text-white font-bold">$${(i.precio * i.quantity).toFixed(2)}</span>
      </div>
    `).join('');
  }

  if (summaryTotal) {
    summaryTotal.textContent = `$${total.toFixed(2)}`;
  }
}

function initCheckoutFlow() {
  const checkoutForm = document.getElementById('checkout-form');
  if (checkoutForm) {
    checkoutForm.addEventListener('submit', handleOrderSubmit);
  }

  const confirmBtn = document.getElementById('btn-confirm-order') || document.getElementById('checkout-submit-btn');
  if (confirmBtn && (!checkoutForm || confirmBtn.getAttribute('type') !== 'submit')) {
    confirmBtn.addEventListener('click', handleOrderSubmit);
  }
}

function handleOrderSubmit(e) {
  if (e) e.preventDefault();

  const cart = getCart();
  if (cart.length === 0) {
    showToast('El carrito está vacío.');
    showView('catalog');
    return;
  }

  const user = getCurrentUser();
  const customerName = document.getElementById('checkout-name')?.value.trim() || user?.nombre || 'Cliente BoneZ';
  const customerEmail = document.getElementById('checkout-email')?.value.trim() || user?.email || 'cliente@bonez.com';
  const customerAddress = document.getElementById('checkout-address')?.value.trim() || 'Dirección de Entrega';
  const total = cart.reduce((sum, i) => sum + i.precio * (i.quantity || 1), 0);

  const orderNumber = `BNZ-${Math.floor(100000 + Math.random() * 900000)}`;
  const orderDate = new Date().toLocaleDateString('es-ES', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });

  const orderData = {
    orderNumber,
    date: orderDate,
    customer: customerName,
    email: customerEmail,
    address: customerAddress,
    items: [...cart],
    total
  };

  const orders = JSON.parse(localStorage.getItem('bonez_orders')) || [];
  orders.unshift(orderData);
  localStorage.setItem('bonez_orders', JSON.stringify(orders));

  localStorage.setItem('bonez_cart', JSON.stringify([]));
  updateCartBadge();

  renderReceipt(orderData);
  showView('receipt');
  showToast(`¡Pedido confirmado #${orderNumber}!`);
}

function renderReceipt(order) {
  const receiptContainer = document.getElementById('view-receipt');
  if (!receiptContainer) return;

  receiptContainer.innerHTML = `
    <div class="max-w-2xl mx-auto py-12 px-4 font-mono text-white">
      <div class="bg-zinc-950 border border-zinc-800 rounded-xl p-8 shadow-2xl relative overflow-hidden">
        <div class="text-center pb-6 border-b border-zinc-800">
          <div class="inline-flex items-center justify-center w-12 h-12 rounded-full bg-emerald-500/10 text-emerald-400 mb-3 border border-emerald-500/20 text-xl font-bold">✓</div>
          <h1 class="text-2xl font-bold tracking-widest">BONEZ STREETWEAR</h1>
          <p class="text-xs text-zinc-500 mt-1">COMPROBANTE DE COMPRA OFICIAL</p>
        </div>

        <div class="grid grid-cols-2 gap-4 my-6 text-xs bg-zinc-900/60 p-4 rounded border border-zinc-800/80">
          <div>
            <span class="text-zinc-500 block">N° DE PEDIDO:</span>
            <span class="text-white font-bold">${order.orderNumber}</span>
          </div>
          <div>
            <span class="text-zinc-500 block">FECHA:</span>
            <span class="text-zinc-300">${order.date}</span>
          </div>
          <div>
            <span class="text-zinc-500 block">CLIENTE:</span>
            <span class="text-zinc-300">${order.customer}</span>
          </div>
          <div>
            <span class="text-zinc-500 block">CORREO:</span>
            <span class="text-zinc-300">${order.email}</span>
          </div>
        </div>

        <div class="mb-6">
          <h3 class="text-xs text-zinc-400 font-bold uppercase mb-3">ARTÍCULOS</h3>
          <div class="space-y-2">
            ${order.items.map(i => `
              <div class="flex justify-between items-center text-xs py-2 border-b border-zinc-900">
                <span class="text-zinc-200">${i.nombre} <span class="text-zinc-500 font-normal">x${i.quantity}</span></span>
                <span class="text-white font-bold">$${(i.precio * i.quantity).toFixed(2)}</span>
              </div>
            `).join('')}
          </div>
        </div>

        <div class="pt-4 border-t border-zinc-800 flex justify-between items-center text-sm font-bold">
          <span>TOTAL PAGADO:</span>
          <span class="text-emerald-400 text-lg">$${order.total.toFixed(2)}</span>
        </div>

        <div class="mt-8 flex gap-3">
          <button onclick="window.print()" class="flex-1 bg-zinc-900 hover:bg-zinc-800 text-white text-xs py-2.5 rounded font-bold uppercase border border-zinc-800 transition cursor-pointer">
            🖨️ Imprimir
          </button>
          <button onclick="showView('catalog')" class="flex-1 bg-white hover:bg-zinc-200 text-black text-xs py-2.5 rounded font-bold uppercase transition cursor-pointer">
            Volver a la Tienda
          </button>
        </div>
      </div>
    </div>
  `;
}

// ==========================================
// NOTIFICACIONES TOAST Y ACCIONES GLOBALES
// ==========================================
function showToast(message) {
  let toast = document.getElementById('bonez-toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'bonez-toast';
    toast.className = 'fixed bottom-5 right-5 z-50 bg-white text-black px-4 py-2.5 rounded shadow-2xl font-mono text-xs font-bold tracking-wide transition-all transform translate-y-20 opacity-0 pointer-events-none flex items-center gap-2';
    document.body.appendChild(toast);
  }

  toast.textContent = message;
  toast.classList.remove('translate-y-20', 'opacity-0');
  toast.classList.add('translate-y-0', 'opacity-100');

  setTimeout(() => {
    toast.classList.remove('translate-y-0', 'opacity-100');
    toast.classList.add('translate-y-20', 'opacity-0');
  }, 2200);
}

document.addEventListener('click', (e) => {
  const target = e.target;
  if (target && target.closest) {
    if (target.closest('#btn-back-to-store') || target.closest('[data-action="back-to-store"]')) {
      e.preventDefault();
      showView('catalog');
      renderProducts();
    }
  }
});

// Exposición global
window.addToCart = addToCart;
window.removeFromCart = removeFromCart;
window.changeCartQty = changeCartQty;
window.openCartDrawer = openCartDrawer;
window.closeCartDrawer = closeCartDrawer;
window.openAuthModal = openAuthModal;
window.closeAuthModal = closeAuthModal;
window.switchAuthTab = switchAuthTab;
window.quickLogin = quickLogin;
window.handleAuthLogin = handleAuthLogin;
window.handleAuthRegister = handleAuthRegister;
window.logoutUser = logoutUser;
window.proceedToCheckout = proceedToCheckout;
window.handleOrderSubmit = handleOrderSubmit;
window.showView = showView;
window.resetFilters = resetFilters;