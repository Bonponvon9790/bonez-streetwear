/**
 * BONEZ STREETWEAR - store.js
 * Versión completa con inicio rápido (Admin / Cliente), indicador de sesión en Header y Carrito interactivo.
 */

// ==========================================================================
// 1. UTILIDADES Y CONSTANTES
// ==========================================================================
const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => Array.from(document.querySelectorAll(selector));

const storage = {
  get: (key, defaultValue) => {
    try {
      const val = localStorage.getItem(key);
      return val ? JSON.parse(val) : defaultValue;
    } catch {
      return defaultValue;
    }
  },
  set: (key, value) => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
      console.warn('Error en storage.set:', e);
    }
  }
};

// Catálogo de respaldo inmediato
const DEFAULT_PRODUCTS = [
  { id: 1, nombre: 'HOODIE BONEZ OVERSIZED HEAVYWEIGHT', precio: 89.99, categoria: 'hoodies', stock: 15, imagen: 'https://images.unsplash.com/photo-1556905055-8f358a7a47b2?w=800&q=80', descripcion: 'Hoodie negro corte oversized de 450 GSM con estampa gótica en serigrafía.' },
  { id: 2, nombre: 'CAMISETA ACID WASH SKULL LOGO', precio: 45.00, categoria: 'camisetas', stock: 25, imagen: 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=800&q=80', descripcion: 'Camiseta desgastada al ácido con corte drop shoulder y cuello grueso de 240 GSM.' },
  { id: 3, nombre: 'CARGO PANTS HEAVY POCKETS BLACK', precio: 95.00, categoria: 'pantalones', stock: 10, imagen: 'https://images.unsplash.com/photo-1517445312882-bc9910d016b7?w=800&q=80', descripcion: 'Pantalón cargo relaxed fit con 8 bolsillos tácticos y correas ajustables.' },
  { id: 4, nombre: 'GORRA DAD HAT BONEZ DISTRESSED', precio: 32.00, categoria: 'accesorios', stock: 30, imagen: 'https://images.unsplash.com/photo-1588850561407-ed78c282e89b?w=800&q=80', descripcion: 'Gorra curva estilo vintage con bordado frontal en 3D y hebilla metálica.' },
  { id: 5, nombre: 'HOODIE BONEZ VINTAGE WASH GREY', precio: 89.99, categoria: 'hoodies', stock: 12, imagen: 'https://images.unsplash.com/photo-1509967419530-da38b4704bc6?w=800&q=80', descripcion: 'Algodón pesado tratado con lavado vintage, capucha forrada doble capa.' },
  { id: 6, nombre: 'CAMISETA BONEZ BOX FIT OFF-WHITE', precio: 42.00, categoria: 'camisetas', stock: 20, imagen: 'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?w=800&q=80', descripcion: 'Camiseta boxy fit en algodón peinado premium color hueso.' },
  { id: 7, nombre: 'PANTALÓN BAGGY DENIM RAW INDIGO', precio: 99.00, categoria: 'pantalones', stock: 8, imagen: 'https://images.unsplash.com/photo-1542272604-780c96856592?w=800&q=80', descripcion: 'Denim japonés rígido 14oz corte extra ancho con remaches de acero.' },
  { id: 8, nombre: 'CADENA DE PLATA BONEZ CUBAN LINK', precio: 55.00, categoria: 'accesorios', stock: 18, imagen: 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=800&q=80', descripcion: 'Cadena eslabón cubano de 12mm en acero inoxidable con logo grabado.' }
];

// Estado global de la aplicación
let products = [...DEFAULT_PRODUCTS];
let currentCategory = 'all';
let currentSort = 'default';
let searchQuery = '';

// ==========================================================================
// 2. SISTEMA DE USUARIOS Y AUTENTICACIÓN
// ==========================================================================
function initSeedUsers() {
  let users = storage.get('bonez_registered_users', null);
  const defaultAccounts = [
    { nombre: 'Admin BoneZ', email: 'admin@bonez.com', password: 'admin123', role: 'ADMIN' },
    { nombre: 'Cliente BoneZ', email: 'cliente@bonez.com', password: 'cliente123', role: 'CLIENTE' }
  ];

  if (!users || !Array.isArray(users) || users.length === 0) {
    storage.set('bonez_registered_users', defaultAccounts);
  } else {
    // Asegurar que siempre existan Admin y Cliente
    defaultAccounts.forEach(defAcc => {
      const exists = users.some(u => u.email.toLowerCase() === defAcc.email.toLowerCase());
      if (!exists) users.push(defAcc);
    });
    storage.set('bonez_registered_users', users);
  }
}

function getCurrentUser() {
  return storage.get('bonez_user', null);
}

// Búsqueda exhaustiva de cualquier botón de inicio de sesión en el Header
function findLoginButtons() {
  return $$('a, button').filter(el => {
    if (el.closest('#auth-modal') || el.closest('#user-profile-modal') || el.closest('#cart-drawer')) return false;
    const id = (el.id || '').toLowerCase();
    const txt = (el.textContent || '').trim().toLowerCase();
    const href = (el.getAttribute('href') || '').toLowerCase();
    return id === 'login-btn' || id === 'btn-login' || id === 'nav-login' ||
           txt === 'ingresar' || txt === 'login' || txt === 'iniciar sesión' || href.includes('login.html');
  });
}

function initUserSession() {
  const currentUser = getCurrentUser();
  const loginBtns = findLoginButtons();

  loginBtns.forEach(btn => {
    if (currentUser) {
      btn.dataset.originalHtml = btn.dataset.originalHtml || btn.innerHTML;
      btn.className = 'bonez-user-badge inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-zinc-900 border border-zinc-700 text-xs text-white shadow-md hover:border-zinc-500 transition cursor-pointer';
      btn.removeAttribute('href');
      btn.onclick = (e) => {
        e.preventDefault();
        openAccountModal();
      };
      btn.innerHTML = `
        <span class="inline-block w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse shadow-[0_0_8px_rgba(52,211,153,0.8)]"></span>
        <span class="font-bold tracking-wide text-zinc-100">${escapeHTML(currentUser.nombre.split(' ')[0])}</span>
        <span class="text-[10px] font-mono px-1.5 py-0.2 rounded bg-zinc-800 text-zinc-400 border border-zinc-700 font-semibold">${escapeHTML(currentUser.role || 'CLIENTE')}</span>
        <button type="button" onclick="event.stopPropagation(); logoutUser();" title="Cerrar sesión" class="ml-1 text-zinc-400 hover:text-red-400 transition font-bold px-1">✕</button>
      `;
    } else {
      if (btn.dataset.originalHtml) {
        btn.innerHTML = btn.dataset.originalHtml;
        btn.className = btn.className.replace('bonez-user-badge', '').trim();
      } else {
        btn.innerHTML = 'Ingresar';
      }
      btn.onclick = (e) => {
        e.preventDefault();
        openAuthModal('login');
      };
    }
  });
}

// Iniciar sesión directamente con email y contraseña
function performLogin(email, password) {
  const cleanEmail = String(email || '').trim().toLowerCase();
  const cleanPass = String(password || '').trim();

  const users = storage.get('bonez_registered_users', []);
  const matchedUser = users.find(u => u.email.toLowerCase() === cleanEmail && u.password === cleanPass);

  if (matchedUser) {
    const sessionData = {
      nombre: matchedUser.nombre,
      email: matchedUser.email,
      role: matchedUser.role || 'CLIENTE'
    };
    storage.set('bonez_user', sessionData);
    initUserSession();
    closeAuthModal();
    showToast(`¡Bienvenido, ${matchedUser.nombre}! [${sessionData.role}]`, 'success');

    // Si estaba intentando pagar, enviarlo al checkout
    const cart = storage.get('bonez_cart', []);
    if (cart.length > 0 && window.location.hash === '#checkout') {
      showView('view-checkout');
    }
    return true;
  } else {
    showToast('Correo o contraseña incorrectos', 'error');
    return false;
  }
}

// BOTONES DE ADMIN Y CLIENTE RÁPIDOS
function quickFill(role) {
  const target = String(role || '').toLowerCase().trim();
  const isAdmin = target.includes('admin');
  const email = isAdmin ? 'admin@bonez.com' : 'cliente@bonez.com';
  const pass = isAdmin ? 'admin123' : 'cliente123';

  // Llenar campos si están visibles en pantalla
  const emailInput = $('#auth-email') || $('#login-email') || $('#auth-modal input[type="email"]') || $('input[type="email"]');
  const passInput = $('#auth-password') || $('#login-password') || $('#auth-modal input[type="password"]') || $('input[type="password"]');

  if (emailInput) emailInput.value = email;
  if (passInput) passInput.value = pass;

  // Iniciar sesión al instante
  performLogin(email, pass);
}

function handleAuthSubmit(e) {
  if (e) e.preventDefault();
  const activeTab = $('#auth-modal')?.dataset.tab || 'login';

  if (activeTab === 'login') {
    const email = ($('#auth-email')?.value || $('#login-email')?.value || '').trim();
    const pass = ($('#auth-password')?.value || $('#login-password')?.value || '').trim();
    if (!email || !pass) {
      showToast('Por favor completa todos los campos', 'error');
      return;
    }
    performLogin(email, pass);
  } else {
    // Registro de nuevo usuario
    const nombre = ($('#register-nombre')?.value || '').trim();
    const email = ($('#register-email')?.value || '').trim().toLowerCase();
    const pass = ($('#register-password')?.value || '').trim();

    if (!nombre || !email || !pass) {
      showToast('Completa todos los campos para registrarte', 'error');
      return;
    }

    const users = storage.get('bonez_registered_users', []);
    if (users.some(u => u.email.toLowerCase() === email)) {
      showToast('Este correo ya está registrado', 'error');
      return;
    }

    const newUser = { nombre, email, password: pass, role: 'CLIENTE' };
    users.push(newUser);
    storage.set('bonez_registered_users', users);

    storage.set('bonez_user', { nombre, email, role: 'CLIENTE' });
    initUserSession();
    closeAuthModal();
    showToast(`¡Cuenta creada con éxito! Bienvenido, ${nombre}`, 'success');
  }
}

function logoutUser() {
  localStorage.removeItem('bonez_user');
  initUserSession();
  showToast('Has cerrado sesión correctamente', 'info');
  showView('view-catalog');
}

// ==========================================================================
// 3. MODAL DE AUTENTICACIÓN
// ==========================================================================
function ensureAuthModal() {
  let modal = $('#auth-modal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'auth-modal';
    modal.className = 'fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm hidden';
    modal.innerHTML = `
      <div class="relative w-full max-w-md bg-zinc-950 border border-zinc-800 rounded-2xl p-6 shadow-2xl text-white">
        <button type="button" onclick="closeAuthModal()" class="absolute top-4 right-4 text-zinc-400 hover:text-white text-xl">✕</button>
        
        <!-- Pestañas -->
        <div class="flex border-b border-zinc-800 mb-6">
          <button id="auth-tab-login" type="button" onclick="switchAuthTab('login')" class="flex-1 pb-3 text-sm font-bold border-b-2 border-white text-white transition">INICIAR SESIÓN</button>
          <button id="auth-tab-register" type="button" onclick="switchAuthTab('register')" class="flex-1 pb-3 text-sm font-bold border-b-2 border-transparent text-zinc-400 hover:text-white transition">CREAR CUENTA</button>
        </div>

        <!-- Formulario Login -->
        <form id="auth-form-login" onsubmit="handleAuthSubmit(event)" class="space-y-4">
          <div>
            <label class="block text-xs uppercase text-zinc-400 mb-1 font-mono">Correo Electrónico</label>
            <input type="email" id="auth-email" required class="w-full px-3 py-2 bg-zinc-900 border border-zinc-700 rounded-lg text-white text-sm focus:outline-none focus:border-white transition" placeholder="tu@email.com">
          </div>
          <div>
            <label class="block text-xs uppercase text-zinc-400 mb-1 font-mono">Contraseña</label>
            <input type="password" id="auth-password" required class="w-full px-3 py-2 bg-zinc-900 border border-zinc-700 rounded-lg text-white text-sm focus:outline-none focus:border-white transition" placeholder="••••••••">
          </div>
          <button type="submit" class="w-full py-2.5 bg-white text-black font-bold uppercase rounded-lg hover:bg-zinc-200 transition text-sm tracking-wider">Ingresar</button>
          
          <!-- Botones de Acceso Rápido -->
          <div class="pt-3 border-t border-zinc-800/80">
            <p class="text-[11px] text-zinc-400 text-center mb-2 uppercase font-mono tracking-wider">Acceso de prueba rápido:</p>
            <div class="grid grid-cols-2 gap-2">
              <button type="button" onclick="quickFill('admin')" class="py-2 px-3 bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 rounded-lg text-xs font-bold text-emerald-400 transition flex items-center justify-center gap-1.5">
                ⚡ Entrar como Admin
              </button>
              <button type="button" onclick="quickFill('cliente')" class="py-2 px-3 bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 rounded-lg text-xs font-bold text-sky-400 transition flex items-center justify-center gap-1.5">
                ⚡ Entrar como Cliente
              </button>
            </div>
          </div>
        </form>

        <!-- Formulario Registro -->
        <form id="auth-form-register" onsubmit="handleAuthSubmit(event)" class="space-y-4 hidden">
          <div>
            <label class="block text-xs uppercase text-zinc-400 mb-1 font-mono">Nombre Completo</label>
            <input type="text" id="register-nombre" required class="w-full px-3 py-2 bg-zinc-900 border border-zinc-700 rounded-lg text-white text-sm focus:outline-none focus:border-white transition" placeholder="Ej. Juan Pérez">
          </div>
          <div>
            <label class="block text-xs uppercase text-zinc-400 mb-1 font-mono">Correo Electrónico</label>
            <input type="email" id="register-email" required class="w-full px-3 py-2 bg-zinc-900 border border-zinc-700 rounded-lg text-white text-sm focus:outline-none focus:border-white transition" placeholder="tu@email.com">
          </div>
          <div>
            <label class="block text-xs uppercase text-zinc-400 mb-1 font-mono">Contraseña</label>
            <input type="password" id="register-password" required class="w-full px-3 py-2 bg-zinc-900 border border-zinc-700 rounded-lg text-white text-sm focus:outline-none focus:border-white transition" placeholder="Mínimo 6 caracteres">
          </div>
          <button type="submit" class="w-full py-2.5 bg-white text-black font-bold uppercase rounded-lg hover:bg-zinc-200 transition text-sm tracking-wider">Crear Cuenta</button>
        </form>
      </div>
    `;
    document.body.appendChild(modal);
  }
}

function openAuthModal(tab = 'login') {
  ensureAuthModal();
  const modal = $('#auth-modal');
  if (modal) {
    modal.classList.remove('hidden');
    switchAuthTab(tab);
  }
}

function closeAuthModal() {
  const modal = $('#auth-modal');
  if (modal) modal.classList.add('hidden');
}

function switchAuthTab(tab) {
  const modal = $('#auth-modal');
  if (!modal) return;
  modal.dataset.tab = tab;

  const loginTab = $('#auth-tab-login');
  const regTab = $('#auth-tab-register');
  const loginForm = $('#auth-form-login');
  const regForm = $('#auth-form-register');

  if (tab === 'login') {
    if (loginTab) { loginTab.classList.add('border-white', 'text-white'); loginTab.classList.remove('border-transparent', 'text-zinc-400'); }
    if (regTab) { regTab.classList.remove('border-white', 'text-white'); regTab.classList.add('border-transparent', 'text-zinc-400'); }
    if (loginForm) loginForm.classList.remove('hidden');
    if (regForm) regForm.classList.add('hidden');
  } else {
    if (regTab) { regTab.classList.add('border-white', 'text-white'); regTab.classList.remove('border-transparent', 'text-zinc-400'); }
    if (loginTab) { loginTab.classList.remove('border-white', 'text-white'); loginTab.classList.add('border-transparent', 'text-zinc-400'); }
    if (loginForm) loginForm.classList.add('hidden');
    if (regForm) regForm.classList.remove('hidden');
  }
}

// Modal de detalles de cuenta
function openAccountModal() {
  const user = getCurrentUser();
  if (!user) {
    openAuthModal('login');
    return;
  }

  let modal = $('#user-profile-modal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'user-profile-modal';
    modal.className = 'fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm';
    document.body.appendChild(modal);
  }

  const orders = storage.get('bonez_orders', []).filter(o => o.customerEmail === user.email);

  modal.innerHTML = `
    <div class="relative w-full max-w-md bg-zinc-950 border border-zinc-800 rounded-2xl p-6 shadow-2xl text-white">
      <button type="button" onclick="closeAccountModal()" class="absolute top-4 right-4 text-zinc-400 hover:text-white text-xl">✕</button>
      <div class="flex items-center gap-3 mb-4">
        <div class="w-12 h-12 rounded-full bg-zinc-800 border border-zinc-700 flex items-center justify-center text-lg font-bold text-white">
          ${user.nombre.charAt(0).toUpperCase()}
        </div>
        <div>
          <h3 class="font-bold text-lg text-white leading-tight">${escapeHTML(user.nombre)}</h3>
          <p class="text-xs text-zinc-400 font-mono">${escapeHTML(user.email)}</p>
          <span class="inline-block mt-1 text-[10px] uppercase font-mono px-2 py-0.5 rounded bg-emerald-950/80 text-emerald-400 border border-emerald-800 font-bold">● ${escapeHTML(user.role || 'CLIENTE')}</span>
        </div>
      </div>

      <div class="border-t border-zinc-800 pt-4 mb-4">
        <h4 class="text-xs uppercase font-mono text-zinc-400 mb-2">Tus Compras Recientes:</h4>
        <div class="max-h-40 overflow-y-auto space-y-2 pr-1">
          ${orders.length === 0 ? '<p class="text-xs text-zinc-500 italic">No tienes órdenes registradas todavía.</p>' :
            orders.map(o => `
              <div class="bg-zinc-900 border border-zinc-800 p-2.5 rounded-lg text-xs flex justify-between items-center">
                <div>
                  <p class="font-bold text-white">${o.orderNumber}</p>
                  <p class="text-zinc-400 text-[10px]">${o.date} (${o.items.length} items)</p>
                </div>
                <span class="font-mono font-bold text-emerald-400">$${Number(o.total).toFixed(2)}</span>
              </div>
            `).join('')
          }
        </div>
      </div>

      <div class="flex gap-2">
        <button type="button" onclick="logoutUser(); closeAccountModal();" class="flex-1 py-2 bg-red-950/60 hover:bg-red-900 border border-red-800 text-red-300 font-bold rounded-lg text-xs uppercase transition">
          Cerrar Sesión
        </button>
        <button type="button" onclick="closeAccountModal()" class="flex-1 py-2 bg-zinc-800 hover:bg-zinc-700 text-white font-bold rounded-lg text-xs uppercase transition">
          Cerrar
        </button>
      </div>
    </div>
  `;
  modal.classList.remove('hidden');
}

function closeAccountModal() {
  const modal = $('#user-profile-modal');
  if (modal) modal.classList.add('hidden');
}

// Delegación de clics global para detectar botones de Admin y Cliente en cualquier parte
document.addEventListener('click', (e) => {
  const btn = e.target.closest('button, a');
  if (!btn) return;
  const txt = (btn.textContent || '').trim().toLowerCase();
  const id = (btn.id || '').toLowerCase();
  const role = (btn.dataset.role || '').toLowerCase();

  if (role === 'admin' || id.includes('quick-admin') || txt === 'admin' || txt.includes('entrar como admin')) {
    e.preventDefault();
    quickFill('admin');
  } else if (role === 'cliente' || id.includes('quick-cliente') || txt === 'cliente' || txt.includes('entrar como cliente')) {
    e.preventDefault();
    quickFill('cliente');
  }
});

// ==========================================================================
// 4. CARRITO DE COMPRAS Y CONTADOR
// ==========================================================================
function getCart() {
  return storage.get('bonez_cart', []);
}

function saveCart(cart) {
  storage.set('bonez_cart', cart);
  updateCartUI();
}

function addToCart(productId, quantity = 1) {
  const prod = products.find(p => p.id === Number(productId));
  if (!prod) return;

  const cart = getCart();
  const existing = cart.find(item => item.id === prod.id);

  if (existing) {
    if (existing.quantity + quantity > prod.stock) {
      showToast(`Stock máximo alcanzado (${prod.stock} disp.)`, 'error');
      return;
    }
    existing.quantity += quantity;
  } else {
    cart.push({
      id: prod.id,
      nombre: prod.nombre,
      precio: prod.precio,
      imagen: prod.imagen,
      stock: prod.stock,
      quantity: Math.min(quantity, prod.stock)
    });
  }

  saveCart(cart);
  showToast(`Agregado al carrito: ${prod.nombre}`, 'success');
  openCart();
}

function updateCartQty(productId, delta) {
  const cart = getCart();
  const item = cart.find(i => i.id === Number(productId));
  if (!item) return;

  const newQty = item.quantity + delta;
  if (newQty <= 0) {
    removeFromCart(productId);
    return;
  }
  if (newQty > item.stock) {
    showToast(`Solo hay ${item.stock} unidades en stock`, 'error');
    return;
  }

  item.quantity = newQty;
  saveCart(cart);
}

function removeFromCart(productId) {
  let cart = getCart();
  cart = cart.filter(i => i.id !== Number(productId));
  saveCart(cart);
  showToast('Producto eliminado del carrito', 'info');
}

function updateCartUI() {
  const cart = getCart();
  const totalCount = cart.reduce((acc, i) => acc + i.quantity, 0);
  const totalPrice = cart.reduce((acc, i) => acc + (i.precio * i.quantity), 0);

  // Actualizar el número del badge en el icono del carrito SIN borrar el icono SVG
  const cartBtn = $('#cart-btn') || $('#btn-cart');
  if (cartBtn) {
    let badge = cartBtn.querySelector('.bonez-cart-badge');
    if (!badge) {
      badge = document.createElement('span');
      badge.className = 'bonez-cart-badge absolute -top-1 -right-1 bg-red-600 text-white font-bold text-[11px] rounded-full min-w-[20px] h-5 px-1.5 flex items-center justify-center border-2 border-black pointer-events-none';
      cartBtn.style.position = 'relative';
      cartBtn.appendChild(badge);
    }
    badge.textContent = totalCount;
    badge.style.display = totalCount > 0 ? 'flex' : 'none';
  }

  // Renderizar items dentro del drawer
  const container = $('#cart-items') || $('#cart-drawer-items');
  if (container) {
    if (cart.length === 0) {
      container.innerHTML = `
        <div class="flex flex-col items-center justify-center py-16 text-zinc-500 text-center">
          <p class="text-sm font-mono uppercase tracking-wider mb-2">Tu carrito está vacío</p>
          <p class="text-xs text-zinc-600">Explora la tienda y agrega piezas a tu orden.</p>
        </div>
      `;
    } else {
      container.innerHTML = cart.map(item => `
        <div class="flex items-center gap-3 py-3 border-b border-zinc-800 text-white">
          <img src="${item.imagen}" alt="${escapeHTML(item.nombre)}" class="w-16 h-16 object-cover rounded-lg bg-zinc-900 border border-zinc-800">
          <div class="flex-1 min-w-0">
            <h4 class="text-xs font-bold truncate leading-tight">${escapeHTML(item.nombre)}</h4>
            <p class="text-xs font-mono text-zinc-400 mt-0.5">$${Number(item.precio).toFixed(2)}</p>
            <div class="flex items-center gap-2 mt-2">
              <button type="button" onclick="updateCartQty(${item.id}, -1)" class="w-6 h-6 rounded bg-zinc-800 hover:bg-zinc-700 flex items-center justify-center text-xs font-bold text-white transition">-</button>
              <span class="text-xs font-mono font-bold w-4 text-center">${item.quantity}</span>
              <button type="button" onclick="updateCartQty(${item.id}, 1)" class="w-6 h-6 rounded bg-zinc-800 hover:bg-zinc-700 flex items-center justify-center text-xs font-bold text-white transition">+</button>
            </div>
          </div>
          <button type="button" onclick="removeFromCart(${item.id})" class="text-zinc-500 hover:text-red-400 p-1 text-sm transition" title="Eliminar">✕</button>
        </div>
      `).join('');
    }
  }

  // Subtotal y Total
  const totalEl = $('#cart-total') || $('#cart-drawer-total');
  if (totalEl) totalEl.textContent = `$${totalPrice.toFixed(2)}`;
}

// Drawer del Carrito
function toggleCart() {
  const drawer = $('#cart-drawer');
  if (!drawer) return;
  drawer.classList.contains('hidden') ? openCart() : closeCart();
}

function openCart() {
  const drawer = $('#cart-drawer');
  if (drawer) {
    drawer.classList.remove('hidden');
    drawer.classList.add('flex');
    updateCartUI();
  }
}

function closeCart() {
  const drawer = $('#cart-drawer');
  if (drawer) {
    drawer.classList.add('hidden');
    drawer.classList.remove('flex');
  }
}

// ==========================================================================
// 5. NAVEGACIÓN Y VISTAS (CHECKOUT Y CONFIRMACIÓN)
// ==========================================================================
function showView(viewId) {
  const views = ['view-catalog', 'view-checkout', 'view-success'];
  views.forEach(id => {
    const el = document.getElementById(id);
    if (el) {
      if (id === viewId) {
        el.classList.remove('hidden');
      } else {
        el.classList.add('hidden');
      }
    }
  });
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// Control de seguridad para pagar
function handleProceedToCheckout() {
  const cart = getCart();
  if (cart.length === 0) {
    showToast('Tu carrito está vacío', 'error');
    return;
  }

  const currentUser = getCurrentUser();
  if (!currentUser) {
    closeCart();
    showToast('Debes iniciar sesión para realizar tu compra', 'info');
    openAuthModal('login');
    return;
  }

  closeCart();
  showView('view-checkout');
  renderCheckoutSummary();
}

function renderCheckoutSummary() {
  const cart = getCart();
  const user = getCurrentUser();
  const total = cart.reduce((acc, i) => acc + (i.precio * i.quantity), 0);

  const nameInput = $('#checkout-name') || $('input[name="checkout-name"]');
  const emailInput = $('#checkout-email') || $('input[name="checkout-email"]');

  if (nameInput && user) nameInput.value = user.nombre;
  if (emailInput && user) emailInput.value = user.email;

  const summary = $('#checkout-items-summary');
  if (summary) {
    summary.innerHTML = cart.map(i => `
      <div class="flex justify-between py-2 border-b border-zinc-800 text-xs">
        <span class="text-zinc-300">${escapeHTML(i.nombre)} (x${i.quantity})</span>
        <span class="font-mono text-white">$${(i.precio * i.quantity).toFixed(2)}</span>
      </div>
    `).join('') + `
      <div class="flex justify-between pt-3 font-bold text-sm">
        <span>TOTAL:</span>
        <span class="font-mono text-emerald-400">$${total.toFixed(2)}</span>
      </div>
    `;
  }
}

function confirmOrder(e) {
  if (e) e.preventDefault();
  const cart = getCart();
  if (cart.length === 0) return;

  const user = getCurrentUser();
  const total = cart.reduce((acc, i) => acc + (i.precio * i.quantity), 0);
  const orderNumber = `BNZ-${Math.floor(100000 + Math.random() * 900000)}`;

  const orderData = {
    orderNumber,
    date: new Date().toLocaleDateString('es-ES', { day: '2-digit', month: 'short', year: 'numeric' }),
    customer: user ? user.nombre : 'Cliente',
    customerEmail: user ? user.email : 'cliente@bonez.com',
    items: [...cart],
    total
  };

  const orders = storage.get('bonez_orders', []);
  orders.unshift(orderData);
  storage.set('bonez_orders', orders);

  // Vaciar carrito
  storage.set('bonez_cart', []);
  updateCartUI();

  // Mostrar vista de éxito
  const successOrderNum = $('#success-order-id') || $('#order-id');
  if (successOrderNum) successOrderNum.textContent = orderNumber;

  showView('view-success');
  showToast(`¡Orden ${orderNumber} confirmada!`, 'success');
}

// ==========================================================================
// 6. CATÁLOGO, FILTROS Y ORDENAMIENTO
// ==========================================================================
function renderCatalog(itemsToRender) {
  const grid = $('#products-grid') || $('#catalog-grid') || $('#products-container');
  if (!grid) return;

  const list = itemsToRender || products;

  if (list.length === 0) {
    grid.innerHTML = `
      <div class="col-span-full py-20 text-center text-zinc-500 font-mono text-sm uppercase">
        No se encontraron productos en esta categoría.
      </div>
    `;
    return;
  }

  grid.innerHTML = list.map(p => `
    <div class="group relative bg-zinc-950 border border-zinc-800 rounded-xl overflow-hidden hover:border-zinc-600 transition flex flex-col">
      <div class="relative w-full aspect-square overflow-hidden bg-zinc-900 cursor-pointer" onclick="openProductModal(${p.id})">
        <img src="${p.imagen}" alt="${escapeHTML(p.nombre)}" class="w-full h-full object-cover group-hover:scale-105 transition duration-500">
        <span class="absolute top-2 left-2 px-2 py-0.5 bg-black/80 backdrop-blur-md text-[10px] font-mono uppercase tracking-wider text-zinc-300 rounded border border-zinc-800">
          ${escapeHTML(p.categoria)}
        </span>
      </div>
      <div class="p-4 flex-1 flex flex-col justify-between">
        <div>
          <h3 class="text-sm font-bold text-white tracking-wide leading-tight group-hover:text-zinc-300 transition cursor-pointer" onclick="openProductModal(${p.id})">
            ${escapeHTML(p.nombre)}
          </h3>
          <p class="text-xs text-zinc-400 font-mono mt-1">$${Number(p.precio).toFixed(2)}</p>
        </div>
        <div class="mt-4 flex gap-2">
          <button type="button" onclick="addToCart(${p.id}, 1)" class="flex-1 py-2 bg-white text-black font-bold uppercase rounded text-xs hover:bg-zinc-200 transition tracking-wider">
            Agregar
          </button>
          <button type="button" onclick="openProductModal(${p.id})" class="px-2.5 py-2 bg-zinc-900 border border-zinc-700 hover:border-zinc-500 text-white rounded text-xs transition" title="Ver detalle">
            👁
          </button>
        </div>
      </div>
    </div>
  `).join('');
}

function applyFilters() {
  let filtered = [...products];

  if (currentCategory !== 'all') {
    filtered = filtered.filter(p => (p.categoria || '').toLowerCase() === currentCategory.toLowerCase());
  }

  if (searchQuery.trim() !== '') {
    const q = searchQuery.toLowerCase();
    filtered = filtered.filter(p => p.nombre.toLowerCase().includes(q) || (p.descripcion && p.descripcion.toLowerCase().includes(q)));
  }

  if (currentSort === 'price-asc') {
    filtered.sort((a, b) => a.precio - b.precio);
  } else if (currentSort === 'price-desc') {
    filtered.sort((a, b) => b.precio - a.precio);
  }

  renderCatalog(filtered);
}

// Modal de detalles de producto
function openProductModal(productId) {
  const p = products.find(prod => prod.id === Number(productId));
  if (!p) return;

  let modal = $('#product-modal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'product-modal';
    modal.className = 'fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm';
    document.body.appendChild(modal);
  }

  modal.innerHTML = `
    <div class="relative w-full max-w-2xl bg-zinc-950 border border-zinc-800 rounded-2xl overflow-hidden shadow-2xl flex flex-col md:flex-row text-white">
      <button type="button" onclick="closeProductModal()" class="absolute top-4 right-4 z-10 w-8 h-8 rounded-full bg-black/70 text-white flex items-center justify-center hover:bg-zinc-800 transition">✕</button>
      <div class="md:w-1/2 aspect-square bg-zinc-900">
        <img src="${p.imagen}" alt="${escapeHTML(p.nombre)}" class="w-full h-full object-cover">
      </div>
      <div class="p-6 md:w-1/2 flex flex-col justify-between">
        <div>
          <span class="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-zinc-800 text-zinc-400 border border-zinc-700">${escapeHTML(p.categoria)}</span>
          <h2 class="text-base font-bold text-white mt-2 leading-tight">${escapeHTML(p.nombre)}</h2>
          <p class="text-lg font-mono font-bold text-white mt-1">$${Number(p.precio).toFixed(2)}</p>
          <p class="text-xs text-zinc-400 mt-4 leading-relaxed">${escapeHTML(p.descripcion)}</p>
          <p class="text-[11px] font-mono text-zinc-500 mt-2">Disponibles en inventario: ${p.stock}</p>
        </div>
        <div class="mt-6 flex gap-2">
          <button type="button" onclick="addToCart(${p.id}, 1); closeProductModal();" class="flex-1 py-3 bg-white text-black font-bold uppercase rounded-lg hover:bg-zinc-200 transition text-xs tracking-wider">
            Agregar al Carrito
          </button>
        </div>
      </div>
    </div>
  `;
  modal.classList.remove('hidden');
}

function closeProductModal() {
  const modal = $('#product-modal');
  if (modal) modal.classList.add('hidden');
}

// Sincronización con backend si está disponible (sin bloquear la tienda)
async function syncProductsFromBackend() {
  try {
    const res = await fetch('https://bonez-streetwear.onrender.com/api/productos', { cache: 'no-store' });
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data) && data.length > 0) {
        products = data.map(item => ({
          id: item.id,
          nombre: item.nombre || item.name,
          precio: Number(item.precio || item.price || 0),
          categoria: item.categoria || item.category || 'general',
          stock: Number(item.stock || 10),
          imagen: item.imagen || item.image || DEFAULT_PRODUCTS[0].imagen,
          descripcion: item.descripcion || item.description || ''
        }));
        applyFilters();
      }
    }
  } catch (e) {
    // Si Render duerme, continuamos con DEFAULT_PRODUCTS sin errores
  }
}

// ==========================================================================
// 7. TOAST NOTIFICACIONES
// ==========================================================================
function showToast(message, type = 'info') {
  let toast = $('#bonez-toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'bonez-toast';
    toast.className = 'fixed bottom-5 right-5 z-[200] max-w-sm px-4 py-3 rounded-xl shadow-2xl text-xs font-mono font-bold flex items-center gap-2 transition-all duration-300 transform translate-y-10 opacity-0 pointer-events-none border';
    document.body.appendChild(toast);
  }

  const styles = {
    success: 'bg-zinc-900 border-emerald-500 text-emerald-400',
    error: 'bg-zinc-900 border-red-500 text-red-400',
    info: 'bg-zinc-900 border-zinc-700 text-white'
  };

  toast.className = `fixed bottom-5 right-5 z-[200] max-w-sm px-4 py-3 rounded-xl shadow-2xl text-xs font-mono font-bold flex items-center gap-2 transition-all duration-300 transform translate-y-0 opacity-100 pointer-events-auto border ${styles[type] || styles.info}`;
  toast.textContent = message;

  clearTimeout(toast._timeout);
  toast._timeout = setTimeout(() => {
    toast.classList.add('translate-y-10', 'opacity-0');
    toast.classList.remove('translate-y-0', 'opacity-100');
  }, 3200);
}

function escapeHTML(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// ==========================================================================
// 8. INICIALIZACIÓN
// ==========================================================================
document.addEventListener('DOMContentLoaded', () => {
  initSeedUsers();
  initUserSession();
  ensureAuthModal();

  // Render inicial inmediato
  renderCatalog();
  updateCartUI();

  // Eventos de categorías
  $$('.category-btn, [data-category]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      $$('.category-btn, [data-category]').forEach(b => b.classList.remove('active', 'border-white', 'text-white'));
      btn.classList.add('active', 'border-white', 'text-white');
      currentCategory = btn.dataset.category || 'all';
      applyFilters();
    });
  });

  // Evento de ordenamiento
  const sortSelect = $('#sort-price') || $('#sort-select');
  if (sortSelect) {
    sortSelect.addEventListener('change', (e) => {
      currentSort = e.target.value;
      applyFilters();
    });
  }

  // Buscador
  const searchInput = $('#search-input');
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      searchQuery = e.target.value;
      applyFilters();
    });
  }

  // Cierre de carrito con botón X o fondo
  const closeCartBtn = $('#close-cart') || $('#cart-close') || $('[data-close-cart]');
  if (closeCartBtn) closeCartBtn.addEventListener('click', closeCart);

  const cartDrawer = $('#cart-drawer');
  if (cartDrawer) {
    cartDrawer.addEventListener('click', (e) => {
      if (e.target === cartDrawer) closeCart();
    });
  }

  // Botón pagar en el drawer
  const checkoutBtn = $('#btn-checkout') || $('#cart-checkout-btn') || $('#checkout-btn');
  if (checkoutBtn) checkoutBtn.addEventListener('click', handleProceedToCheckout);

  // Sincronizar catálogo en segundo plano
  syncProductsFromBackend();
});

// ==========================================================================
// 9. EXPORTACIÓN GLOBAL PARA HTML ONCLICK
// ==========================================================================
window.showView = showView;
window.addToCart = addToCart;
window.updateCartQty = updateCartQty;
window.removeFromCart = removeFromCart;
window.toggleCart = toggleCart;
window.openCart = openCart;
window.closeCart = closeCart;
window.openAuthModal = openAuthModal;
window.closeAuthModal = closeAuthModal;
window.switchAuthTab = switchAuthTab;
window.quickFill = quickFill;
window.handleAuthSubmit = handleAuthSubmit;
window.logoutUser = logoutUser;
window.openAccountModal = openAccountModal;
window.closeAccountModal = closeAccountModal;
window.handleProceedToCheckout = handleProceedToCheckout;
window.proceedToCheckout = handleProceedToCheckout;
window.confirmOrder = confirmOrder;
window.openProductModal = openProductModal;
window.closeProductModal = closeProductModal;