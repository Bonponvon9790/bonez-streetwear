/**
 * BoneZ Streetwear - Store Engine
 * Login, Sign-up, Cart Drawer & Counter, Native Views & Universal Checkout/Order Confirmation
 */

// ==========================================
// 1. ESTADO GLOBAL DE LA APLICACIÓN
// ==========================================
const API_BASE_URL = 'https://bonez-streetwear.onrender.com/api';

const DEFAULT_PRODUCTS = [
  { id: 1, nombre: "JEANS SLIM FIT", categoria: "Pantalones", precio: 39.99, stock: 22, descripcion: "Jeans slim fit de corte moderno en denim negro lavado con costuras reforzadas.", imagen: "https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&w=600&q=80" },
  { id: 2, nombre: "BONEZ SKULL HEAVYWEIGHT HOODIE", categoria: "Sudaderas", precio: 64.99, stock: 17, descripcion: "Sudadera de algodón pesado de 450 GSM con serigrafía táctil de calavera gótica.", imagen: "https://images.unsplash.com/photo-1556905055-8f358a7a47b2?auto=format&fit=crop&w=600&q=80" },
  { id: 3, nombre: "DEATH VALLEY ACID WASH HOODIE", categoria: "Sudaderas", precio: 69.99, stock: 11, descripcion: "Sudadera con tratamiento acid wash vintage y corte relajado oversized.", imagen: "https://images.unsplash.com/photo-1509967419530-da38b4704bc6?auto=format&fit=crop&w=600&q=80" },
  { id: 4, nombre: "CYBER SKELETON ZIP-UP HOODIE", categoria: "Sudaderas", precio: 74.99, stock: 10, descripcion: "Chaqueta zip-up con gráficos biomecánicos y cremallera metálica YKK.", imagen: "https://images.unsplash.com/photo-1578587018452-892bacefd3f2?auto=format&fit=crop&w=600&q=80" },
  { id: 5, nombre: "RIBCAGE ANATOMICAL TEE", categoria: "Camisetas", precio: 34.99, stock: 25, descripcion: "Camiseta de corte oversized con estampado anatómico frontal y dorsal.", imagen: "https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=600&q=80" },
  { id: 6, nombre: "SKELETON PEACE SIGN TEE", categoria: "Camisetas", precio: 32.50, stock: 30, descripcion: "Camiseta gráfica en algodón peinado 100% con estampado BoneZ Peace.", imagen: "https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?auto=format&fit=crop&w=600&q=80" },
  { id: 7, nombre: "GRIM REAPER VINTAGE TEE", categoria: "Camisetas", precio: 36.00, stock: 20, descripcion: "Camiseta estilo vintage wash con ilustración gótica inspirada en los 90.", imagen: "https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?auto=format&fit=crop&w=600&q=80" },
  { id: 8, nombre: "ETERNAL SPINE OVERSIZED TEE", categoria: "Camisetas", precio: 34.00, stock: 15, descripcion: "Camiseta de cuello cerrado con detalle de columna vertebral minimalista.", imagen: "https://images.unsplash.com/photo-1618354691373-d851c5c3a990?auto=format&fit=crop&w=600&q=80" },
  { id: 9, nombre: "RIBCAGE TACTICAL CARGO PANTS", categoria: "Pantalones", precio: 140.00, stock: 22, descripcion: "Pantalones cargo de alta durabilidad con 6 bolsillos y correas ajustables.", imagen: "https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?auto=format&fit=crop&w=600&q=80" },
  { id: 10, nombre: "SKULL EMBROIDERED BEANIE", categoria: "Accesorios", precio: 35.00, stock: 14, descripcion: "Gorro tejido de canalé con bordado frontal de alta densidad.", imagen: "https://images.unsplash.com/photo-1576871337632-b9aef4c17ab9?auto=format&fit=crop&w=600&q=80" },
  { id: 11, nombre: "CYBER SKELETON BALACLAVA", categoria: "Accesorios", precio: 45.00, stock: 8, descripcion: "Pasamontañas técnico transpirable con detalles reflectantes góticos.", imagen: "https://images.unsplash.com/photo-1508214751196-bcfd4ca60f91?auto=format&fit=crop&w=600&q=80" },
  { id: 12, nombre: "FEMUR BONE INDUSTRIAL BELT", categoria: "Accesorios", precio: 40.00, stock: 11, descripcion: "Cinturón de lona táctica de 140cm con hebilla de liberación rápida grabada.", imagen: "https://images.unsplash.com/photo-1624222247344-550fb60583dc?auto=format&fit=crop&w=600&q=80" }
];

let products = [...DEFAULT_PRODUCTS];
let cart = JSON.parse(localStorage.getItem('bonez_cart')) || [];
let currentUser = JSON.parse(localStorage.getItem('bonez_user')) || null;
let lastOrder = null;

// ==========================================
// 2. SELECTORES DE ELEMENTOS PRINCIPALES
// ==========================================
function getCartDrawer() {
  return document.getElementById('cart-drawer') ||
         document.getElementById('cart-sidebar') ||
         document.getElementById('cart-panel') ||
         document.getElementById('cart-modal') ||
         document.querySelector('[data-cart-drawer]') ||
         document.querySelector('#cart-items-container')?.closest('aside, div.fixed') ||
         document.querySelector('#cart-items')?.closest('aside, div.fixed') ||
         document.querySelector('aside');
}

function getCartBackdrop() {
  return document.getElementById('cart-backdrop') ||
         document.getElementById('cart-overlay') ||
         document.getElementById('backdrop') ||
         document.querySelector('[data-cart-backdrop]');
}

function getCatalogView() {
  return document.getElementById('view-catalog') ||
         document.getElementById('catalog-view') ||
         document.getElementById('products-container')?.closest('section, main') ||
         document.querySelector('main');
}

function getCheckoutView() {
  return document.getElementById('view-checkout') ||
         document.getElementById('checkout-view') ||
         document.querySelector('[data-view="checkout"]');
}

function getReceiptView() {
  return document.getElementById('view-receipt') ||
         document.getElementById('receipt-view') ||
         document.getElementById('view-invoice') ||
         document.querySelector('[data-view="receipt"]');
}

function getOrdersView() {
  return document.getElementById('view-orders') ||
         document.getElementById('orders-view') ||
         document.querySelector('[data-view="orders"]');
}

// ==========================================
// 3. APERTURA Y CIERRE DEL CARRITO
// ==========================================
function toggleCartDrawer(forceState) {
  const drawer = getCartDrawer();
  const backdrop = getCartBackdrop();
  if (!drawer) return;

  const isHidden = drawer.classList.contains('translate-x-full') ||
                   drawer.classList.contains('hidden') ||
                   drawer.style.display === 'none' ||
                   drawer.style.transform.includes('100%');

  const shouldOpen = forceState !== undefined ? forceState : isHidden;

  if (shouldOpen) {
    drawer.classList.remove('hidden', 'translate-x-full', 'pointer-events-none');
    drawer.classList.add('translate-x-0');
    drawer.style.setProperty('display', 'flex', 'important');
    drawer.style.setProperty('transform', 'translateX(0%)', 'important');
    drawer.style.setProperty('visibility', 'visible', 'important');
    drawer.style.setProperty('opacity', '1', 'important');

    if (backdrop) {
      backdrop.classList.remove('hidden', 'pointer-events-none');
      backdrop.style.setProperty('display', 'block', 'important');
      backdrop.style.setProperty('opacity', '1', 'important');
    }

    renderCartDrawer();
  } else {
    drawer.classList.add('translate-x-full');
    drawer.classList.remove('translate-x-0');
    drawer.style.setProperty('transform', 'translateX(100%)', 'important');

    if (backdrop) {
      backdrop.classList.add('hidden');
      backdrop.style.setProperty('display', 'none', 'important');
    }
  }
}

// ==========================================
// 4. INICIALIZACIÓN
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
  initUserSession();
  fetchProducts();
  setupEventListeners();
  renderCartButtonBadge();
  setupAuthModalDOM();
});

// ==========================================
// 5. CARGA DE PRODUCTOS
// ==========================================
async function fetchProducts() {
  try {
    const res = await fetch(`${API_BASE_URL}/productos`);
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data) && data.length > 0) {
        products = data.map((p, index) => ({
          id: p.id !== undefined ? p.id : (index + 1),
          nombre: p.nombre || p.name,
          categoria: p.categoria || p.category || 'Streetwear',
          precio: parseFloat(p.precio || p.price || 0),
          stock: p.stock !== undefined ? parseInt(p.stock) : 10,
          descripcion: p.descripcion || p.description || 'Prenda exclusiva BoneZ.',
          imagen: p.imagen || p.image || DEFAULT_PRODUCTS[index % DEFAULT_PRODUCTS.length].imagen
        }));
      }
    }
  } catch (err) {
    console.warn('Conectando catálogo local...');
  }
  renderCatalog(products);
}

// ==========================================
// 6. RENDERIZADO DEL CATÁLOGO
// ==========================================
function renderCatalog(items) {
  const container = document.getElementById('products-container') || document.querySelector('.grid');
  if (!container) return;

  if (items.length === 0) {
    container.innerHTML = `
      <div class="col-span-full text-center py-16 text-zinc-500">
        <p class="text-xl">No se encontraron productos coincidentes.</p>
      </div>`;
    return;
  }

  container.innerHTML = items.map(p => `
    <div class="bg-zinc-900/90 border border-zinc-800 rounded-2xl overflow-hidden shadow-xl hover:border-zinc-600 transition-all duration-300 flex flex-col group">
      <div class="relative overflow-hidden aspect-square bg-black">
        <img src="${p.imagen}" alt="${escapeHTML(p.nombre)}" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" loading="lazy">
        <span class="absolute top-3 left-3 bg-black/80 backdrop-blur-md text-[10px] font-bold tracking-wider px-2.5 py-1 rounded text-zinc-300 uppercase border border-zinc-700">
          ${p.stock} PIEZAS DISPONIBLES
        </span>
      </div>
      <div class="p-5 flex-1 flex flex-col justify-between">
        <div>
          <span class="text-xs uppercase font-semibold text-zinc-400 tracking-wider">${escapeHTML(p.categoria)}</span>
          <h3 class="text-lg font-black text-white tracking-wide mt-1 uppercase line-clamp-1">${escapeHTML(p.nombre)}</h3>
        </div>
        <div class="mt-4 pt-4 border-t border-zinc-800/80 flex items-center justify-between">
          <div>
            <span class="text-xs text-zinc-400 block font-medium">PRECIO</span>
            <span class="text-xl font-black text-white tracking-tight">$${p.precio.toFixed(2)}</span>
          </div>
          <div class="flex items-center gap-2">
            <button onclick="openProductModal('${p.id}')" class="px-3 py-2 bg-zinc-800 hover:bg-zinc-700 text-xs font-bold text-white rounded-lg transition-colors border border-zinc-700">
              Ver Detalle
            </button>
            <button onclick="addToCart('${p.id}')" class="w-9 h-9 bg-white hover:bg-zinc-200 text-black font-bold rounded-lg transition-transform active:scale-95 flex items-center justify-center text-lg" title="Agregar al Carrito">
              +
            </button>
          </div>
        </div>
      </div>
    </div>
  `).join('');
}

// ==========================================
// 7. CARRITO DE COMPRAS & CONTADOR
// ==========================================
function getCartTotalCount() {
  if (!Array.isArray(cart)) return 0;
  return cart.reduce((sum, item) => sum + (parseInt(item.quantity, 10) || 1), 0);
}

function renderCartButtonBadge() {
  const totalCount = getCartTotalCount();
  const cartButtons = document.querySelectorAll('#cart-btn, #cart-button, #btn-cart, [data-cart-button]');

  cartButtons.forEach(btn => {
    btn.style.position = 'relative';

    if (!btn.querySelector('svg')) {
      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.setAttribute('class', 'w-6 h-6 inline-block text-white');
      svg.setAttribute('fill', 'none');
      svg.setAttribute('stroke', 'currentColor');
      svg.setAttribute('viewBox', '0 0 24 24');
      svg.innerHTML = '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"></path>';
      btn.prepend(svg);
    }

    let badge = btn.querySelector('#cart-count, #cart-counter-badge, .cart-badge, .cart-count') || document.getElementById('cart-count') || document.getElementById('cart-counter-badge');

    if (!badge) {
      badge = document.createElement('span');
      badge.id = 'cart-count';
      badge.className = 'absolute -top-1.5 -right-1.5 bg-red-600 text-white font-black text-[11px] rounded-full w-5 h-5 flex items-center justify-center border-2 border-black shadow-md pointer-events-none transition-transform duration-200';
      btn.appendChild(badge);
    }

    badge.textContent = totalCount;
    if (totalCount > 0) {
      badge.classList.remove('hidden');
      badge.style.display = 'flex';
      badge.style.transform = 'scale(1.2)';
      setTimeout(() => { badge.style.transform = 'scale(1)'; }, 150);
    } else {
      badge.classList.add('hidden');
      badge.style.display = 'none';
    }
  });

  document.querySelectorAll('#cart-count, #cart-counter, .cart-count, #cart-items-count, #drawer-cart-count').forEach(el => {
    el.textContent = totalCount;
    if (totalCount > 0) el.classList.remove('hidden');
  });
}

function addToCart(productId) {
  if (productId === undefined || productId === null) return;

  const prod = products.find(p => String(p.id) === String(productId));
  if (!prod) {
    showToast('Producto no encontrado.', 'error');
    return;
  }

  const existingIndex = cart.findIndex(item => String(item.id) === String(productId));
  const currentStock = parseInt(prod.stock, 10) || 99;

  if (existingIndex > -1) {
    const existing = cart[existingIndex];
    const currentQty = parseInt(existing.quantity, 10) || 1;
    if (currentQty >= currentStock) {
      showToast(`Stock máximo alcanzado (${currentStock} piezas).`, 'error');
      return;
    }
    existing.quantity = currentQty + 1;
  } else {
    cart.push({
      id: prod.id,
      nombre: prod.nombre,
      categoria: prod.categoria,
      precio: parseFloat(prod.precio) || 0,
      stock: currentStock,
      descripcion: prod.descripcion || '',
      imagen: prod.imagen || '',
      quantity: 1
    });
  }

  saveCart();
  renderCartDrawer();
  renderCartButtonBadge();
  showToast(`+1 "${prod.nombre}" añadido al carrito`, 'success');
}

function updateCartQuantity(productId, delta) {
  const itemIndex = cart.findIndex(i => String(i.id) === String(productId));
  if (itemIndex === -1) return;

  const item = cart[itemIndex];
  const prod = products.find(p => String(p.id) === String(productId));
  const maxStock = prod ? (parseInt(prod.stock, 10) || 99) : 99;

  const newQty = (parseInt(item.quantity, 10) || 1) + delta;

  if (delta > 0 && newQty > maxStock) {
    showToast('Stock máximo alcanzado', 'error');
    return;
  }

  if (newQty <= 0) {
    cart.splice(itemIndex, 1);
  } else {
    item.quantity = newQty;
  }

  saveCart();
  renderCartDrawer();
  renderCartButtonBadge();
}

function removeFromCart(productId) {
  cart = cart.filter(i => String(i.id) !== String(productId));
  saveCart();
  renderCartDrawer();
  renderCartButtonBadge();
  showToast('Producto eliminado del carrito', 'info');
}

function saveCart() {
  localStorage.setItem('bonez_cart', JSON.stringify(cart));
}

function renderCartDrawer() {
  const container = document.getElementById('cart-items-container') || document.getElementById('cart-items');
  const totalEl = document.getElementById('cart-total-price') || document.getElementById('cart-total');

  const subtotal = cart.reduce((sum, item) => sum + ((parseFloat(item.precio) || 0) * (parseInt(item.quantity, 10) || 1)), 0);
  if (totalEl) totalEl.textContent = `$${subtotal.toFixed(2)}`;

  if (!container) return;

  if (cart.length === 0) {
    container.innerHTML = `
      <div class="text-center py-20 text-zinc-500">
        <svg class="w-16 h-16 mx-auto mb-4 stroke-zinc-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
        </svg>
        <p class="text-base font-bold text-zinc-400">Tu carrito está vacío</p>
        <p class="text-xs text-zinc-600 mt-1">Agrega prendas exclusivas del catálogo.</p>
      </div>`;
    return;
  }

  container.innerHTML = cart.map(item => `
    <div class="flex items-center gap-4 bg-zinc-900/60 p-3.5 rounded-xl border border-zinc-800">
      <img src="${item.imagen}" alt="${escapeHTML(item.nombre)}" class="w-16 h-16 object-cover rounded-lg bg-black border border-zinc-700 flex-shrink-0">
      <div class="flex-1 min-w-0">
        <h4 class="text-sm font-bold text-white uppercase truncate">${escapeHTML(item.nombre)}</h4>
        <span class="text-xs text-zinc-400 font-semibold">$${Number(item.precio).toFixed(2)} c/u</span>
        <div class="flex items-center gap-2 mt-2">
          <button onclick="updateCartQuantity('${item.id}', -1)" class="w-6 h-6 bg-zinc-800 hover:bg-zinc-700 text-white rounded flex items-center justify-center font-bold text-xs">-</button>
          <span class="text-xs font-bold text-white px-2">${item.quantity}</span>
          <button onclick="updateCartQuantity('${item.id}', 1)" class="w-6 h-6 bg-zinc-800 hover:bg-zinc-700 text-white rounded flex items-center justify-center font-bold text-xs">+</button>
        </div>
      </div>
      <div class="text-right flex flex-col justify-between items-end h-16">
        <button onclick="removeFromCart('${item.id}')" class="text-zinc-500 hover:text-red-400 transition-colors" title="Eliminar">
          ✕
        </button>
        <span class="text-sm font-black text-white">$${(item.precio * item.quantity).toFixed(2)}</span>
      </div>
    </div>
  `).join('');
}

// ==========================================
// 8. CHECKOUT Y CONFIRMACIÓN DE COMPRA
// ==========================================
function handleProceedToCheckout() {
  if (!Array.isArray(cart) || cart.length === 0) {
    showToast('Tu carrito está vacío.', 'error');
    return;
  }

  // OBLIGATORIO: INICIAR SESIÓN O REGISTRARSE
  if (!currentUser) {
    showToast('Debes iniciar sesión o registrarte para continuar al pago.', 'info');
    toggleCartDrawer(false);
    openAuthModal('login');
    return;
  }

  toggleCartDrawer(false);
  renderCheckoutView();
  showView('checkout');
}

function renderCheckoutView() {
  const checkoutContainer = getCheckoutView();
  if (!checkoutContainer) return;

  const subtotal = cart.reduce((sum, item) => sum + ((parseFloat(item.precio) || 0) * (parseInt(item.quantity, 10) || 1)), 0);
  const itemsListEl = document.getElementById('checkout-items-list') || document.getElementById('checkout-items') || checkoutContainer.querySelector('.checkout-items');

  if (itemsListEl) {
    itemsListEl.innerHTML = cart.map(item => `
      <div class="flex justify-between items-center py-2.5 border-b border-zinc-800 text-sm">
        <div class="flex items-center gap-3">
          <img src="${item.imagen}" class="w-12 h-12 object-cover rounded bg-black border border-zinc-700">
          <div>
            <p class="font-bold text-white uppercase text-xs">${escapeHTML(item.nombre)}</p>
            <p class="text-zinc-500 text-[11px] font-semibold">Cant: ${item.quantity} × $${Number(item.precio).toFixed(2)}</p>
          </div>
        </div>
        <span class="font-black text-white">$${(Number(item.precio) * parseInt(item.quantity, 10)).toFixed(2)}</span>
      </div>
    `).join('');
  }

  const subtotalEl = document.getElementById('checkout-subtotal') || document.getElementById('checkout-total-price');
  const totalEl = document.getElementById('checkout-total') || document.getElementById('checkout-final-total');
  if (subtotalEl) subtotalEl.textContent = `$${subtotal.toFixed(2)}`;
  if (totalEl) totalEl.textContent = `$${subtotal.toFixed(2)}`;

  // Enlazar listeners directamente en los botones de Checkout
  attachCheckoutButtonListeners();
}

function attachCheckoutButtonListeners() {
  const checkoutView = getCheckoutView();
  if (!checkoutView) return;

  // Detectar cualquier botón de confirmación en la vista de Checkout
  const buttons = checkoutView.querySelectorAll('button, a[role="button"]');
  buttons.forEach(btn => {
    const text = btn.textContent.toLowerCase();
    const id = (btn.id || '').toLowerCase();

    if (
      id.includes('confirm') || id.includes('order') ||
      text.includes('confirmar') || text.includes('finalizar') || text.includes('completar') || text.includes('comprar')
    ) {
      btn.onclick = (e) => {
        e.preventDefault();
        e.stopPropagation();
        confirmOrder();
      };
    }
  });
}

function confirmOrder() {
  if (!currentUser) {
    showToast('Sesión no válida. Inicia sesión para confirmar tu compra.', 'error');
    openAuthModal('login');
    return;
  }

  if (!Array.isArray(cart) || cart.length === 0) {
    showToast('No hay artículos en el carrito para procesar.', 'error');
    showView('catalog');
    return;
  }

  const subtotal = cart.reduce((sum, item) => sum + ((parseFloat(item.precio) || 0) * (parseInt(item.quantity, 10) || 1)), 0);
  const orderNumber = 'BNZ-' + Math.floor(100000 + Math.random() * 900000);
  const orderDate = new Date().toLocaleDateString('es-ES', { 
    year: 'numeric', 
    month: 'long', 
    day: 'numeric', 
    hour: '2-digit', 
    minute: '2-digit' 
  });

  lastOrder = {
    orderNumber,
    date: orderDate,
    customer: currentUser.nombre || currentUser.email || 'Cliente BoneZ',
    customerEmail: currentUser.email || '',
    items: [...cart],
    total: subtotal
  };

  // Guardar en el historial de pedidos
  try {
    const existingOrders = JSON.parse(localStorage.getItem('bonez_orders') || '[]');
    existingOrders.unshift(lastOrder);
    localStorage.setItem('bonez_orders', JSON.stringify(existingOrders));
  } catch (err) {
    console.error('Error guardando en historial:', err);
  }

  // Vaciar carrito
  cart = [];
  saveCart();
  renderCartButtonBadge();
  renderCartDrawer();

  // Mostrar el recibo
  renderReceiptView(lastOrder);
  showView('receipt');
  showToast('¡Compra confirmada con éxito!', 'success');
}

function renderReceiptView(order) {
  const receiptContainer = getReceiptView();
  if (!receiptContainer) return;

  document.querySelectorAll('#receipt-order-id, #receipt-order-number, #receipt-id, .receipt-order-id').forEach(el => {
    el.textContent = `#${order.orderNumber}`;
  });

  document.querySelectorAll('#receipt-date, #receipt-order-date, .receipt-date').forEach(el => {
    el.textContent = order.date;
  });

  document.querySelectorAll('#receipt-customer, #receipt-customer-name, .receipt-customer').forEach(el => {
    el.textContent = order.customer;
  });

  document.querySelectorAll('#receipt-customer-email, #receipt-email, .receipt-email').forEach(el => {
    el.textContent = order.customerEmail;
  });

  document.querySelectorAll('#receipt-total, #receipt-final-total, .receipt-total').forEach(el => {
    el.textContent = `$${order.total.toFixed(2)} USD`;
  });

  const itemsContainer = document.getElementById('receipt-items') || document.getElementById('receipt-items-list') || receiptContainer.querySelector('.receipt-items');
  if (itemsContainer) {
    itemsContainer.innerHTML = order.items.map(i => `
      <div class="flex justify-between py-2 border-b border-zinc-200 text-zinc-900 text-sm">
        <span>${i.quantity}x ${escapeHTML(i.nombre)}</span>
        <span class="font-bold">$${((parseFloat(i.precio) || 0) * (parseInt(i.quantity, 10) || 1)).toFixed(2)}</span>
      </div>
    `).join('');
  }
}

// ==========================================
// 9. CONTROL DE VISTAS (NATIVE VIEWS)
// ==========================================
function showView(viewName) {
  const catalogView = getCatalogView();
  const checkoutView = getCheckoutView();
  const receiptView = getReceiptView();
  const ordersView = getOrdersView();

  const views = {
    catalog: catalogView,
    checkout: checkoutView,
    receipt: receiptView,
    orders: ordersView
  };

  Object.entries(views).forEach(([name, el]) => {
    if (!el) return;
    if (name === viewName) {
      el.classList.remove('hidden');
      el.style.setProperty('display', 'block', 'important');
    } else {
      el.classList.add('hidden');
      el.style.setProperty('display', 'none', 'important');
    }
  });

  if (viewName === 'checkout') renderCheckoutView();
  if (viewName === 'orders') renderOrdersList();

  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function renderOrdersList() {
  const container = document.getElementById('orders-list-container') || document.getElementById('orders-container');
  if (!container) return;

  const orders = JSON.parse(localStorage.getItem('bonez_orders') || '[]');
  const userOrders = currentUser 
    ? orders.filter(o => o.customerEmail === currentUser.email || o.customer === currentUser.nombre) 
    : [];

  if (userOrders.length === 0) {
    container.innerHTML = `
      <div class="text-center py-16 text-zinc-500">
        <p class="text-base font-bold text-zinc-400">No tienes pedidos registrados aún.</p>
        <button onclick="showView('catalog')" class="mt-4 px-4 py-2 bg-white text-black font-bold text-xs rounded-lg uppercase">Ir al Catálogo</button>
      </div>`;
    return;
  }

  container.innerHTML = userOrders.map(o => `
    <div class="bg-zinc-900 border border-zinc-800 rounded-xl p-5 mb-4">
      <div class="flex justify-between items-start border-b border-zinc-800 pb-3 mb-3">
        <div>
          <span class="text-xs font-black text-white">PEDIDO #${o.orderNumber}</span>
          <p class="text-[11px] text-zinc-500">${o.date}</p>
        </div>
        <span class="text-sm font-black text-white">$${o.total.toFixed(2)} USD</span>
      </div>
      <div class="space-y-1">
        ${o.items.map(i => `
          <div class="text-xs text-zinc-400 flex justify-between">
            <span>${i.quantity}x ${escapeHTML(i.nombre)}</span>
            <span>$${(i.precio * i.quantity).toFixed(2)}</span>
          </div>
        `).join('')}
      </div>
    </div>
  `).join('');
}

// ==========================================
// 10. SISTEMA DE LOGIN Y SIGN UP
// ==========================================
function setupAuthModalDOM() {
  let modal = document.getElementById('auth-modal');
  if (modal) return;

  modal = document.createElement('div');
  modal.id = 'auth-modal';
  modal.className = 'fixed inset-0 z-[9999] bg-black/80 backdrop-blur-sm flex items-center justify-center hidden p-4';
  modal.innerHTML = `
    <div class="bg-zinc-900 border border-zinc-800 w-full max-w-md rounded-2xl p-6 shadow-2xl relative text-white">
      <button onclick="closeAuthModal()" class="absolute top-4 right-4 text-zinc-400 hover:text-white text-xl font-bold">✕</button>
      
      <!-- Pestañas Auth -->
      <div class="flex border-b border-zinc-800 mb-6 pb-2 gap-4">
        <button id="tab-btn-login" onclick="switchAuthTab('login')" class="text-sm font-black uppercase tracking-wider pb-2 border-b-2 border-white text-white transition-colors">
          Iniciar Sesión
        </button>
        <button id="tab-btn-register" onclick="switchAuthTab('register')" class="text-sm font-black uppercase tracking-wider pb-2 border-b-2 border-transparent text-zinc-400 hover:text-white transition-colors">
          Registrarse
        </button>
      </div>

      <!-- FORMULARIO LOGIN -->
      <form id="form-login" onsubmit="handleLoginSubmit(event)" class="space-y-4">
        <div>
          <label class="block text-xs font-bold uppercase text-zinc-400 mb-1">Correo Electrónico</label>
          <input type="email" id="login-email" required placeholder="tu@correo.com" class="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-4 py-2.5 text-sm text-white focus:outline-none focus:border-zinc-500">
        </div>
        <div>
          <label class="block text-xs font-bold uppercase text-zinc-400 mb-1">Contraseña</label>
          <input type="password" id="login-password" required placeholder="••••••••" class="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-4 py-2.5 text-sm text-white focus:outline-none focus:border-zinc-500">
        </div>
        <button type="submit" class="w-full py-3 bg-white hover:bg-zinc-200 text-black font-black uppercase rounded-lg text-sm tracking-wider transition-colors mt-2">
          Entrar
        </button>

        <div class="pt-4 border-t border-zinc-800/80">
          <p class="text-[11px] text-zinc-500 text-center mb-2 font-bold uppercase">Cuentas Rápidas:</p>
          <div class="grid grid-cols-2 gap-2">
            <button type="button" onclick="quickFillLogin('admin@bonez.com', 'admin123')" class="px-2 py-1.5 bg-zinc-800 hover:bg-zinc-700 text-[11px] font-bold rounded text-zinc-300 border border-zinc-700">
              🔑 Admin
            </button>
            <button type="button" onclick="quickFillLogin('cliente@bonez.com', 'cliente123')" class="px-2 py-1.5 bg-zinc-800 hover:bg-zinc-700 text-[11px] font-bold rounded text-zinc-300 border border-zinc-700">
              👤 Cliente
            </button>
          </div>
        </div>
      </form>

      <!-- FORMULARIO REGISTRO -->
      <form id="form-register" onsubmit="handleRegisterSubmit(event)" class="space-y-4 hidden">
        <div>
          <label class="block text-xs font-bold uppercase text-zinc-400 mb-1">Nombre Completo</label>
          <input type="text" id="reg-name" required placeholder="Ej. Alex BoneZ" class="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-4 py-2.5 text-sm text-white focus:outline-none focus:border-zinc-500">
        </div>
        <div>
          <label class="block text-xs font-bold uppercase text-zinc-400 mb-1">Correo Electrónico</label>
          <input type="email" id="reg-email" required placeholder="ejemplo@correo.com" class="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-4 py-2.5 text-sm text-white focus:outline-none focus:border-zinc-500">
        </div>
        <div>
          <label class="block text-xs font-bold uppercase text-zinc-400 mb-1">Contraseña</label>
          <input type="password" id="reg-password" required minlength="4" placeholder="Mínimo 4 caracteres" class="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-4 py-2.5 text-sm text-white focus:outline-none focus:border-zinc-500">
        </div>
        <button type="submit" class="w-full py-3 bg-white hover:bg-zinc-200 text-black font-black uppercase rounded-lg text-sm tracking-wider transition-colors mt-2">
          Crear Cuenta y Entrar
        </button>
      </form>
    </div>
  `;
  document.body.appendChild(modal);
}

function openAuthModal(tab = 'login') {
  setupAuthModalDOM();
  const modal = document.getElementById('auth-modal');
  if (modal) {
    modal.classList.remove('hidden');
    modal.style.setProperty('display', 'flex', 'important');
    switchAuthTab(tab);
  }
}

function closeAuthModal() {
  const modal = document.getElementById('auth-modal');
  if (modal) {
    modal.classList.add('hidden');
    modal.style.setProperty('display', 'none', 'important');
  }
}

function switchAuthTab(tab) {
  const loginForm = document.getElementById('form-login');
  const regForm = document.getElementById('form-register');
  const tabLogin = document.getElementById('tab-btn-login');
  const tabReg = document.getElementById('tab-btn-register');

  if (!loginForm || !regForm) return;

  if (tab === 'login') {
    loginForm.classList.remove('hidden');
    regForm.classList.add('hidden');
    tabLogin.classList.add('border-white', 'text-white');
    tabLogin.classList.remove('border-transparent', 'text-zinc-400');
    tabReg.classList.remove('border-white', 'text-white');
    tabReg.classList.add('border-transparent', 'text-zinc-400');
  } else {
    loginForm.classList.add('hidden');
    regForm.classList.remove('hidden');
    tabReg.classList.add('border-white', 'text-white');
    tabReg.classList.remove('border-transparent', 'text-zinc-400');
    tabLogin.classList.remove('border-white', 'text-white');
    tabLogin.classList.add('border-transparent', 'text-zinc-400');
  }
}

function quickFillLogin(email, password) {
  const emailInput = document.getElementById('login-email');
  const passInput = document.getElementById('login-password');
  if (emailInput) emailInput.value = email;
  if (passInput) passInput.value = password;
}

function handleLoginSubmit(e) {
  e.preventDefault();
  const email = document.getElementById('login-email').value.trim();
  const password = document.getElementById('login-password').value;

  const registeredUsers = JSON.parse(localStorage.getItem('bonez_registered_users') || '[]');
  const matchedUser = registeredUsers.find(u => u.email.toLowerCase() === email.toLowerCase() && u.password === password);

  if (matchedUser) {
    loginUser({ nombre: matchedUser.nombre, email: matchedUser.email, role: 'CLIENTE' });
    return;
  }

  if (email.toLowerCase() === 'admin@bonez.com') {
    loginUser({ nombre: 'Admin BoneZ', email: 'admin@bonez.com', role: 'ADMIN' });
    return;
  }

  if (email.toLowerCase() === 'cliente@bonez.com') {
    loginUser({ nombre: 'Goth Skater', email: 'cliente@bonez.com', role: 'CLIENTE' });
    return;
  }

  if (email && password) {
    const inferredName = email.split('@')[0];
    loginUser({ nombre: inferredName, email: email, role: 'CLIENTE' });
    return;
  }

  showToast('Credenciales incorrectas.', 'error');
}

function handleRegisterSubmit(e) {
  e.preventDefault();
  const nombre = document.getElementById('reg-name').value.trim();
  const email = document.getElementById('reg-email').value.trim();
  const password = document.getElementById('reg-password').value;

  if (!nombre || !email || !password) {
    showToast('Por favor completa todos los campos.', 'error');
    return;
  }

  const registeredUsers = JSON.parse(localStorage.getItem('bonez_registered_users') || '[]');
  const exists = registeredUsers.some(u => u.email.toLowerCase() === email.toLowerCase());

  if (exists) {
    showToast('Este correo ya está registrado. Inicia sesión.', 'error');
    switchAuthTab('login');
    return;
  }

  const newUser = { nombre, email, password, role: 'CLIENTE', createdAt: new Date().toISOString() };
  registeredUsers.push(newUser);
  localStorage.setItem('bonez_registered_users', JSON.stringify(registeredUsers));

  loginUser({ nombre: newUser.nombre, email: newUser.email, role: newUser.role });
  showToast(`¡Cuenta creada con éxito! Bienvenido, ${newUser.nombre}`, 'success');
}

function loginUser(userData) {
  currentUser = userData;
  localStorage.setItem('bonez_user', JSON.stringify(currentUser));
  initUserSession();
  closeAuthModal();
  showToast(`Sesión iniciada como ${currentUser.nombre}`, 'success');
}

function logoutUser() {
  currentUser = null;
  localStorage.removeItem('bonez_user');
  initUserSession();
  showView('catalog');
  showToast('Sesión cerrada correctamente', 'info');
}

function initUserSession() {
  const authContainer = document.getElementById('auth-header-container') || document.getElementById('login-btn')?.parentElement;
  const myOrdersNav = document.getElementById('nav-my-orders');

  if (currentUser) {
    if (myOrdersNav) myOrdersNav.classList.remove('hidden');

    if (authContainer) {
      authContainer.innerHTML = `
        <div class="flex items-center gap-2">
          <span class="text-xs font-bold text-white tracking-wide">${escapeHTML(currentUser.nombre)} <span class="text-zinc-400 font-normal">[${currentUser.role}]</span></span>
          <span class="text-zinc-600">|</span>
          <button onclick="logoutUser()" class="text-xs font-bold text-red-400 hover:text-red-300 transition-colors">Salir</button>
        </div>
      `;
    }
  } else {
    if (myOrdersNav) myOrdersNav.classList.add('hidden');

    if (authContainer) {
      authContainer.innerHTML = `
        <button id="login-btn" onclick="openAuthModal('login')" class="text-xs font-bold text-white bg-zinc-800 hover:bg-zinc-700 px-3 py-1.5 rounded-lg border border-zinc-700 transition-colors uppercase tracking-wider">
          Ingresar
        </button>
      `;
    }
  }
}

// ==========================================
// 11. MODAL DETALLE DE PRODUCTO
// ==========================================
function openProductModal(productId) {
  const p = products.find(prod => String(prod.id) === String(productId));
  if (!p) return;

  let modal = document.getElementById('product-detail-modal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'product-detail-modal';
    modal.className = 'fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4';
    document.body.appendChild(modal);
  }

  modal.classList.remove('hidden');
  modal.innerHTML = `
    <div class="bg-zinc-900 border border-zinc-800 rounded-2xl max-w-2xl w-full overflow-hidden shadow-2xl relative flex flex-col md:flex-row text-white">
      <button onclick="document.getElementById('product-detail-modal').classList.add('hidden')" class="absolute top-3 right-3 z-10 w-8 h-8 bg-black/60 rounded-full flex items-center justify-center text-white hover:bg-black transition-colors">✕</button>
      <div class="md:w-1/2 bg-black aspect-square md:aspect-auto">
        <img src="${p.imagen}" class="w-full h-full object-cover">
      </div>
      <div class="p-6 md:w-1/2 flex flex-col justify-between">
        <div>
          <span class="text-xs uppercase font-bold text-zinc-400 tracking-wider">${escapeHTML(p.categoria)}</span>
          <h2 class="text-xl font-black uppercase mt-1 mb-2">${escapeHTML(p.nombre)}</h2>
          <p class="text-zinc-400 text-xs leading-relaxed mb-4">${escapeHTML(p.descripcion)}</p>
          <div class="inline-block bg-zinc-800 px-2.5 py-1 rounded text-[11px] font-bold text-zinc-300">
            Stock disponible: ${p.stock} pzas
          </div>
        </div>
        <div class="mt-6 pt-4 border-t border-zinc-800 flex items-center justify-between">
          <span class="text-2xl font-black">$${p.precio.toFixed(2)}</span>
          <button onclick="addToCart('${p.id}'); document.getElementById('product-detail-modal').classList.add('hidden');" class="px-5 py-2.5 bg-white hover:bg-zinc-200 text-black font-black uppercase rounded-lg text-xs tracking-wider">
            Agregar al Carrito
          </button>
        </div>
      </div>
    </div>
  `;
}

// ==========================================
// 12. FILTROS Y BÚSQUEDA
// ==========================================
function filterProducts() {
  const searchInput = document.getElementById('search-input');
  const catFilter = document.getElementById('category-filter');
  const sortFilter = document.getElementById('sort-filter');

  const query = searchInput ? searchInput.value.toLowerCase().trim() : '';
  const category = catFilter ? catFilter.value : 'all';
  const sort = sortFilter ? sortFilter.value : 'default';

  let filtered = products.filter(p => {
    const matchesSearch = p.nombre.toLowerCase().includes(query) || p.categoria.toLowerCase().includes(query);
    const matchesCat = category === 'all' || p.categoria.toLowerCase() === category.toLowerCase();
    return matchesSearch && matchesCat;
  });

  if (sort === 'price-asc') filtered.sort((a, b) => a.precio - b.precio);
  if (sort === 'price-desc') filtered.sort((a, b) => b.precio - a.precio);
  if (sort === 'name-asc') filtered.sort((a, b) => a.nombre.localeCompare(b.nombre));

  renderCatalog(filtered);
}

// ==========================================
// 13. DELEGACIÓN GLOBAL DE EVENTOS
// ==========================================
function setupEventListeners() {
  // 1. Interceptar envío de formularios dentro de Checkout
  document.addEventListener('submit', (e) => {
    const checkoutView = getCheckoutView();
    if (checkoutView && checkoutView.contains(e.target)) {
      e.preventDefault();
      e.stopPropagation();
      confirmOrder();
    }
  });

  // 2. Delegación de Clics Global
  document.addEventListener('click', (e) => {
    // Cerrar Carrito
    const closeBtn = e.target.closest('#close-cart, #close-cart-btn, #cart-close, [data-close-cart]');
    if (closeBtn) {
      e.preventDefault();
      e.stopPropagation();
      toggleCartDrawer(false);
      return;
    }

    // Backdrop Carrito
    const backdrop = getCartBackdrop();
    if (backdrop && (e.target === backdrop || e.target.id === 'cart-backdrop')) {
      e.preventDefault();
      toggleCartDrawer(false);
      return;
    }

    // Proceder al Checkout desde el Carrito
    const drawer = getCartDrawer();
    const isCheckoutProceedBtn = e.target.closest('#proceed-checkout-btn, #checkout-btn, #btn-checkout, #checkout-button, #btn-pay, #pay-now, [data-checkout]') ||
      (e.target.closest('button, a') && (
        e.target.closest('button, a').textContent.toLowerCase().includes('pagar') ||
        e.target.closest('button, a').textContent.toLowerCase().includes('checkout') ||
        e.target.closest('button, a').textContent.toLowerCase().includes('tramitar')
      ) && drawer && drawer.contains(e.target.closest('button, a')));

    if (isCheckoutProceedBtn) {
      e.preventDefault();
      e.stopPropagation();
      handleProceedToCheckout();
      return;
    }

    // Confirmar Compra en Pantalla de Checkout
    const checkoutView = getCheckoutView();
    const isConfirmOrderBtn = e.target.closest('#btn-confirm-order, #confirm-order-btn, #confirm-order, #btn-confirm, #confirm-btn, [data-confirm-order]') ||
      (e.target.closest('button, a') && (
        e.target.closest('button, a').textContent.toLowerCase().includes('confirmar') ||
        e.target.closest('button, a').textContent.toLowerCase().includes('finalizar') ||
        e.target.closest('button, a').textContent.toLowerCase().includes('completar compra')
      ) && (!checkoutView || checkoutView.contains(e.target.closest('button, a'))));

    if (isConfirmOrderBtn) {
      e.preventDefault();
      e.stopPropagation();
      confirmOrder();
      return;
    }

    // Imprimir Recibo
    const isPrintBtn = e.target.closest('#btn-print-receipt, #print-receipt, [data-print-receipt]') ||
      (e.target.closest('button, a') && e.target.closest('button, a').textContent.toLowerCase().includes('imprimir'));

    if (isPrintBtn) {
      e.preventDefault();
      window.print();
      return;
    }

    // Volver a la Tienda / Catálogo
    const isBackStoreBtn = e.target.closest('#btn-back-catalog, #btn-back-store, #back-to-store, [data-back-catalog], [data-back-store]') ||
      (e.target.closest('button, a') && (
        e.target.closest('button, a').textContent.toLowerCase().includes('volver a la tienda') ||
        e.target.closest('button, a').textContent.toLowerCase().includes('seguir comprando')
      ));

    if (isBackStoreBtn) {
      e.preventDefault();
      showView('catalog');
      return;
    }

    // Abrir Carrito
    const cartBtn = e.target.closest('#cart-btn, #cart-button, #btn-cart, #open-cart, [data-cart-button]');
    if (cartBtn && (!drawer || !drawer.contains(cartBtn))) {
      e.preventDefault();
      e.stopPropagation();
      toggleCartDrawer(true);
      return;
    }
  });

  // Filtros
  const searchInput = document.getElementById('search-input');
  const catFilter = document.getElementById('category-filter');
  const sortFilter = document.getElementById('sort-filter');

  if (searchInput) searchInput.oninput = filterProducts;
  if (catFilter) catFilter.onchange = filterProducts;
  if (sortFilter) sortFilter.onchange = filterProducts;

  // Escape
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      toggleCartDrawer(false);
      closeAuthModal();
      const prodModal = document.getElementById('product-detail-modal');
      if (prodModal) prodModal.classList.add('hidden');
    }
  });
}

function showToast(message, type = 'info') {
  let toast = document.getElementById('bonez-toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'bonez-toast';
    toast.className = 'fixed bottom-5 right-5 z-[10000] px-4 py-3 rounded-xl font-bold text-xs tracking-wider uppercase shadow-2xl transition-all duration-300 transform translate-y-10 opacity-0 pointer-events-none flex items-center gap-2';
    document.body.appendChild(toast);
  }

  if (type === 'success') toast.className = toast.className.replace(/bg-\w+-[\d]+/g, '') + ' bg-white text-black';
  else if (type === 'error') toast.className = toast.className.replace(/bg-\w+-[\d]+/g, '') + ' bg-red-600 text-white';
  else toast.className = toast.className.replace(/bg-\w+-[\d]+/g, '') + ' bg-zinc-800 text-white border border-zinc-700';

  toast.textContent = message;
  toast.classList.remove('translate-y-10', 'opacity-0', 'pointer-events-none');

  setTimeout(() => {
    toast.classList.add('translate-y-10', 'opacity-0', 'pointer-events-none');
  }, 3000);
}

function escapeHTML(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

// ==========================================
// 14. EXPOSICIÓN GLOBAL EN WINDOW
// ==========================================
window.showView = showView;
window.addToCart = addToCart;
window.updateCartQuantity = updateCartQuantity;
window.removeFromCart = removeFromCart;
window.toggleCart = toggleCartDrawer;
window.toggleCartDrawer = toggleCartDrawer;
window.openCart = () => toggleCartDrawer(true);
window.closeCart = () => toggleCartDrawer(false);
window.openAuthModal = openAuthModal;
window.closeAuthModal = closeAuthModal;
window.switchAuthTab = switchAuthTab;
window.quickFillLogin = quickFillLogin;
window.logoutUser = logoutUser;
window.handleProceedToCheckout = handleProceedToCheckout;
window.proceedToCheckout = handleProceedToCheckout;
window.goToCheckout = handleProceedToCheckout;
window.checkout = handleProceedToCheckout;
window.payNow = handleProceedToCheckout;
window.confirmOrder = confirmOrder;
window.confirmPurchase = confirmOrder;
window.submitOrder = confirmOrder;
window.openProductModal = openProductModal;