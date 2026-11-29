/**
 * BONEZ STREETWEAR - STORE ENGINE (V1.0 PRODUCCIÓN COMPLETA)
 * Frontend SPA + Render Backend + Aiven MySQL Cloud
 */

// 1. Configuración de API
const BASE_HOST = (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')
    ? 'http://localhost:3000'
    : 'https://bonez-streetwear.onrender.com';

const API_BASE = `${BASE_HOST}/api`;

// 2. Estado Global
let products = [];
let cart = [];
let currentCategory = 'all';
let currentSearch = '';
let currentSort = 'featured';
let isAdmin = false;

// 3. Catálogo de Imágenes Oficiales BoneZ (Unsplash Curado)
const CURATED_IMAGES = {
    'Sudadera Oversize BoneZ': 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=800&q=80',
    'Heavyweight BoneZ Hoodie': 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=800&q=80',
    'Sudadera Acid Wash Skull': 'https://images.unsplash.com/photo-1578932750294-f5075e85f44a?auto=format&fit=crop&w=800&q=80',
    'Acid Wash Skull Hoodie': 'https://images.unsplash.com/photo-1578932750294-f5075e85f44a?auto=format&fit=crop&w=800&q=80',
    'Sudadera Cyber Zip-Up': 'https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?auto=format&fit=crop&w=800&q=80',
    'Cyber Zip-Up Hoodie': 'https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?auto=format&fit=crop&w=800&q=80',
    'Camiseta Ribcage': 'https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?auto=format&fit=crop&w=800&q=80',
    'Ribcage Tee': 'https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?auto=format&fit=crop&w=800&q=80',
    'Camiseta Skeleton Peace': 'https://images.unsplash.com/photo-1576566588028-4147f3842f27?auto=format&fit=crop&w=800&q=80',
    'Skeleton Peace Tee': 'https://images.unsplash.com/photo-1576566588028-4147f3842f27?auto=format&fit=crop&w=800&q=80',
    'Camiseta Grim Reaper': 'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?auto=format&fit=crop&w=800&q=80',
    'Grim Reaper Tee': 'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?auto=format&fit=crop&w=800&q=80',
    'Camiseta Spine Oversized': 'https://images.unsplash.com/photo-1618354691373-d851c5c3a990?auto=format&fit=crop&w=800&q=80',
    'Spine Oversized Tee': 'https://images.unsplash.com/photo-1618354691373-d851c5c3a990?auto=format&fit=crop&w=800&q=80',
    'Gorra Trucker Crossbones': 'https://images.unsplash.com/photo-1556306535-0f09a537f0a3?auto=format&fit=crop&w=800&q=80',
    'Crossbones Trucker Hat': 'https://images.unsplash.com/photo-1556306535-0f09a537f0a3?auto=format&fit=crop&w=800&q=80',
    'Gorro Beanie Skeleton': 'https://images.unsplash.com/photo-1521369909029-2af58827b3d9?auto=format&fit=crop&w=800&q=80',
    'Skeleton Beanie': 'https://images.unsplash.com/photo-1521369909029-2af58827b3d9?auto=format&fit=crop&w=800&q=80',
    'Gorra Plana BoneZ': 'https://images.unsplash.com/photo-1575425186775-b8de9a427e67?auto=format&fit=crop&w=800&q=80',
    'BoneZ Flat-Brim Cap': 'https://images.unsplash.com/photo-1575425186775-b8de9a427e67?auto=format&fit=crop&w=800&q=80',
    'Chaqueta Bomber BoneZ': 'https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=800&q=80',
    'BoneZ Bomber Jacket': 'https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=800&q=80',
    'Pantalón Cargo Tactical': 'https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?auto=format&fit=crop&w=800&q=80',
    'Tactical Cargo Pants': 'https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?auto=format&fit=crop&w=800&q=80'
};

const DEFAULT_IMG = 'https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?auto=format&fit=crop&w=800&q=80';

function getProductImage(item) {
    if (item.imagen && item.imagen.startsWith('http')) return item.imagen;
    return CURATED_IMAGES[item.nombre] || DEFAULT_IMG;
}

// 4. Sanitización Anti-XSS
function escapeHTML(str) {
    if (typeof str !== 'string') return str || '';
    return str
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}

// 5. Selector Universal de Contenedor de Productos
function getGridElement() {
    return document.getElementById('products-container')
        || document.getElementById('product-grid')
        || document.getElementById('products-grid')
        || document.getElementById('catalogo')
        || document.querySelector('#view-catalog .grid')
        || document.querySelector('main .grid')
        || document.querySelector('.grid');
}

// 6. Carga de Catálogo
async function loadCatalog() {
    const grid = getGridElement();
    if (grid && products.length === 0) {
        grid.innerHTML = `
            <div class="col-span-full text-center py-20">
                <div class="inline-block w-8 h-8 border-2 border-white border-t-transparent rounded-full animate-spin mb-4"></div>
                <p class="text-zinc-400 font-mono tracking-widest text-xs uppercase animate-pulse">Conectando con la colección en la nube...</p>
            </div>
        `;
    }

    try {
        const res = await fetch(`${API_BASE}/productos`);
        if (!res.ok) throw new Error(`HTTP Error ${res.status}`);
        products = await res.json();
        renderCatalog();
    } catch (err) {
        console.error('[BoneZ] Error al cargar catálogo:', err);
        if (grid) {
            grid.innerHTML = `
                <div class="col-span-full text-center py-16 bg-zinc-950 border border-zinc-800 rounded-lg p-6 max-w-lg mx-auto">
                    <p class="text-red-400 font-mono text-sm font-bold uppercase mb-2">Iniciando servidor en la nube (Render)</p>
                    <p class="text-zinc-400 text-xs mb-6 leading-relaxed">El clúster gratuito despierta tras inactividad. Presiona reintentar.</p>
                    <button onclick="loadCatalog()" class="px-6 py-2.5 bg-white text-black font-bold font-mono text-xs uppercase tracking-widest hover:bg-zinc-200 transition">
                        Reintentar ahora ↻
                    </button>
                </div>
            `;
        }
    }
}

// 7. Renderizado del Catálogo
function renderCatalog() {
    const grid = getGridElement();
    if (!grid) return;

    let filtered = products.filter(p => {
        const cat = (p.categoria || p.category || 'streetwear').toLowerCase();
        const matchesCat = currentCategory === 'all' || cat === currentCategory.toLowerCase();
        const matchesSearch = p.nombre.toLowerCase().includes(currentSearch.toLowerCase()) ||
                              (p.descripcion && p.descripcion.toLowerCase().includes(currentSearch.toLowerCase()));
        return matchesCat && matchesSearch;
    });

    if (currentSort === 'price-low') {
        filtered.sort((a, b) => Number(a.precio) - Number(b.precio));
    } else if (currentSort === 'price-high') {
        filtered.sort((a, b) => Number(b.precio) - Number(a.precio));
    } else if (currentSort === 'name-asc') {
        filtered.sort((a, b) => a.nombre.localeCompare(b.nombre));
    }

    if (filtered.length === 0) {
        grid.innerHTML = `
            <div class="col-span-full text-center py-20">
                <p class="text-zinc-500 font-mono uppercase tracking-widest text-xs">No se encontraron piezas con ese filtro.</p>
            </div>
        `;
        return;
    }

    grid.innerHTML = filtered.map(item => {
        const pId = item.id_producto || item.id;
        const pCat = item.categoria || item.category || 'Streetwear';
        const pStock = Number(item.stock) || 10;
        const pPrice = Number(item.precio || item.price || 0).toFixed(2);

        return `
            <div class="group relative bg-zinc-950 border border-zinc-800 hover:border-zinc-500 transition duration-300 flex flex-col overflow-hidden">
                <div class="relative w-full aspect-square bg-zinc-900 overflow-hidden cursor-pointer" onclick="openProductModal(${pId})">
                    <img src="${escapeHTML(getProductImage(item))}" 
                         alt="${escapeHTML(item.nombre)}" 
                         class="w-full h-full object-cover grayscale contrast-125 group-hover:scale-105 group-hover:grayscale-0 transition duration-500 ease-out"
                         loading="lazy">
                    <div class="absolute top-2 left-2 bg-black/80 px-2 py-0.5 text-[10px] font-mono tracking-widest text-zinc-400 border border-zinc-800 uppercase">
                        ${escapeHTML(pCat)}
                    </div>
                    ${pStock <= 5 ? `
                        <div class="absolute top-2 right-2 bg-red-950/80 text-red-400 px-2 py-0.5 text-[10px] font-mono border border-red-800">
                            ÚLTIMAS ${pStock}
                        </div>
                    ` : ''}
                </div>

                <div class="p-4 flex flex-col flex-grow justify-between">
                    <div>
                        <h3 class="font-bold text-sm tracking-tight text-white hover:text-zinc-300 transition cursor-pointer" onclick="openProductModal(${pId})">
                            ${escapeHTML(item.nombre)}
                        </h3>
                        <p class="text-zinc-500 text-xs mt-1 line-clamp-2">
                            ${escapeHTML(item.descripcion || 'Pieza oficial BoneZ Streetwear Co.')}
                        </p>
                    </div>

                    <div class="mt-4 pt-3 border-t border-zinc-900 flex items-center justify-between">
                        <span class="font-mono font-bold text-white tracking-wider text-sm">
                            $${pPrice} USD
                        </span>
                        <button onclick="addToCartDirect(${pId})" 
                                class="px-3 py-1.5 bg-white text-black font-bold text-xs uppercase tracking-wider hover:bg-zinc-200 transition cursor-pointer">
                            + Agregar
                        </button>
                    </div>
                </div>
            </div>
        `;
    }).join('');

    if (window.BoneZi18n && typeof window.BoneZi18n.applyTranslations === 'function') {
        window.BoneZi18n.applyTranslations();
    }
}

// 8. Lógica del Carrito
function initCart() {
    try {
        const saved = localStorage.getItem('bonez_cart');
        cart = saved ? JSON.parse(saved) : [];
        if (!Array.isArray(cart)) cart = [];
        cart = cart.filter(item => item && (item.id || item.id_producto) && !isNaN(item.price) && item.quantity > 0);
    } catch (e) {
        cart = [];
        localStorage.removeItem('bonez_cart');
    }
    updateCartUI();
}

function saveCart() {
    localStorage.setItem('bonez_cart', JSON.stringify(cart));
    updateCartUI();
}

function addToCartDirect(id) {
    const product = products.find(p => (p.id_producto == id || p.id == id));
    if (!product) return;

    const pId = product.id_producto || product.id;
    const existing = cart.find(item => item.id == pId);

    if (existing) {
        existing.quantity += 1;
    } else {
        cart.push({
            id: pId,
            name: product.nombre || product.name,
            price: Number(product.precio || product.price || 0),
            image: getProductImage(product),
            quantity: 1
        });
    }
    saveCart();
    toggleCartSidebar(true);
}

function updateCartQuantity(id, delta) {
    const item = cart.find(i => i.id == id);
    if (!item) return;

    item.quantity += delta;
    if (item.quantity <= 0) {
        cart = cart.filter(i => i.id != id);
    }
    saveCart();
}

function removeCartItem(id) {
    cart = cart.filter(i => i.id != id);
    saveCart();
}

function clearCart() {
    cart = [];
    saveCart();
}

function updateCartUI() {
    const countBadges = document.querySelectorAll('#cart-count, [data-cart-count]');
    const itemsContainer = document.getElementById('cart-items') || document.getElementById('cart-items-container');
    const subtotalEls = document.querySelectorAll('#cart-subtotal, [data-cart-subtotal]');

    const totalCount = cart.reduce((sum, item) => sum + (Number(item.quantity) || 0), 0);
    const subtotal = cart.reduce((sum, item) => sum + ((Number(item.price) || 0) * (Number(item.quantity) || 0)), 0);

    countBadges.forEach(b => b.textContent = totalCount);
    subtotalEls.forEach(s => s.textContent = `$${subtotal.toFixed(2)}`);

    if (itemsContainer) {
        if (cart.length === 0) {
            itemsContainer.innerHTML = `
                <div class="text-center py-16 text-zinc-500 font-mono text-xs uppercase tracking-widest">
                    El carrito está vacío
                </div>
            `;
        } else {
            itemsContainer.innerHTML = cart.map(item => `
                <div class="flex items-center gap-3 py-3 border-b border-zinc-900">
                    <img src="${escapeHTML(item.image)}" alt="${escapeHTML(item.name)}" class="w-14 h-14 object-cover bg-zinc-900 border border-zinc-800">
                    <div class="flex-grow">
                        <h4 class="text-xs font-bold text-white tracking-tight">${escapeHTML(item.name)}</h4>
                        <p class="text-zinc-400 text-xs font-mono">$${Number(item.price).toFixed(2)} USD</p>
                        <div class="flex items-center gap-2 mt-1">
                            <button onclick="updateCartQuantity(${item.id}, -1)" class="w-6 h-6 bg-zinc-800 hover:bg-zinc-700 text-white flex items-center justify-center font-mono text-xs cursor-pointer">-</button>
                            <span class="text-xs font-mono text-white px-1">${item.quantity}</span>
                            <button onclick="updateCartQuantity(${item.id}, 1)" class="w-6 h-6 bg-zinc-800 hover:bg-zinc-700 text-white flex items-center justify-center font-mono text-xs cursor-pointer">+</button>
                        </div>
                    </div>
                    <button onclick="removeCartItem(${item.id})" class="text-zinc-600 hover:text-red-500 text-lg font-bold px-2 cursor-pointer">&times;</button>
                </div>
            `).join('');
        }
    }
}

function toggleCartSidebar(open) {
    const sidebar = document.getElementById('cart-sidebar') || document.getElementById('cart-drawer');
    const overlay = document.getElementById('cart-overlay') || document.getElementById('cart-backdrop');
    if (!sidebar) return;

    if (open) {
        sidebar.classList.remove('translate-x-full', 'hidden');
        sidebar.style.transform = 'translateX(0)';
        if (overlay) {
            overlay.classList.remove('hidden');
            overlay.style.display = 'block';
        }
    } else {
        sidebar.classList.add('translate-x-full');
        sidebar.style.transform = '';
        if (overlay) {
            overlay.classList.add('hidden');
            overlay.style.display = 'none';
        }
    }
}

// 9. Vistas SPA y Checkout en Dos Pasos
function showView(viewName) {
    const views = ['view-catalog', 'view-checkout', 'view-receipt'];
    views.forEach(v => {
        const el = document.getElementById(v);
        if (el) {
            el.classList.add('hidden');
            el.style.display = 'none';
        }
    });

    const activeView = document.getElementById(viewName);
    if (activeView) {
        activeView.classList.remove('hidden');
        activeView.style.display = 'block';
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });

    if (window.BoneZi18n && typeof window.BoneZi18n.applyTranslations === 'function') {
        window.BoneZi18n.applyTranslations();
    }
}

function proceedToCheckout() {
    if (cart.length === 0) {
        alert('Tu carrito está vacío. Agrega prendas antes de continuar.');
        return;
    }
    toggleCartSidebar(false);

    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const shipping = 10.00;
    const tax = subtotal * 0.16;
    const total = subtotal + shipping + tax;

    const listEl = document.getElementById('checkout-items-list');
    if (listEl) {
        listEl.innerHTML = cart.map(item => `
            <div class="flex justify-between items-center text-xs py-2 border-b border-zinc-900 font-mono">
                <span class="text-zinc-300">${escapeHTML(item.name)} &times; ${item.quantity}</span>
                <span class="text-white font-bold">$${(item.price * item.quantity).toFixed(2)} USD</span>
            </div>
        `).join('');
    }

    const subEl = document.getElementById('checkout-subtotal');
    const shipEl = document.getElementById('checkout-shipping');
    const taxEl = document.getElementById('checkout-tax');
    const totalEl = document.getElementById('checkout-total');

    if (subEl) subEl.textContent = `$${subtotal.toFixed(2)} USD`;
    if (shipEl) shipEl.textContent = `$${shipping.toFixed(2)} USD`;
    if (taxEl) taxEl.textContent = `$${tax.toFixed(2)} USD`;
    if (totalEl) totalEl.textContent = `$${total.toFixed(2)} USD`;

    showView('view-checkout');
}

async function confirmPurchase(e) {
    if (e) e.preventDefault();
    if (cart.length === 0) return;

    const btn = document.getElementById('btn-confirm-purchase');
    if (btn) {
        btn.disabled = true;
        btn.textContent = 'Procesando Transacción Segura...';
    }

    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const grandTotal = subtotal + 10.00 + (subtotal * 0.16);

    const orderPayload = {
        total: grandTotal,
        id_usuario: 1,
        items: cart.map(i => ({
            id_producto: i.id,
            nombre: i.name,
            cantidad: i.quantity,
            precio_unitario: i.price
        }))
    };

    try {
        const res = await fetch(`${API_BASE}/pedidos`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(orderPayload)
        });

        const orderData = res.ok ? await res.json() : null;
        const orderId = (orderData && orderData.id_pedido) ? orderData.id_pedido : ('BZ-' + Date.now().toString().slice(-6));
        renderReceipt(orderId, grandTotal);
        clearCart();
        showView('view-receipt');
    } catch (err) {
        renderReceipt('BZ-' + Date.now().toString().slice(-6), grandTotal);
        clearCart();
        showView('view-receipt');
    } finally {
        if (btn) {
            btn.disabled = false;
            btn.textContent = 'Confirmar Compra ✓';
        }
    }
}

function renderReceipt(orderId, total) {
    const receiptContainer = document.getElementById('receipt-container');
    if (!receiptContainer) return;

    const dateStr = new Date().toLocaleString('es-MX', { dateStyle: 'medium', timeStyle: 'short' });

    receiptContainer.innerHTML = `
        <div class="p-8 bg-zinc-950 border border-zinc-800 text-left font-mono">
            <div class="text-center border-b border-zinc-800 pb-6 mb-6">
                <h2 class="text-2xl font-bold tracking-widest text-white uppercase">💀 BONEZ STREETWEAR CO.</h2>
                <p class="text-xs text-zinc-400 mt-1">COMPROBANTE OFICIAL DE COMPRA // INVOICE</p>
                <p class="text-[11px] text-zinc-500 mt-0.5">ORDEN: #${escapeHTML(String(orderId))}</p>
                <p class="text-[11px] text-zinc-500">FECHA: ${dateStr}</p>
            </div>

            <div class="mb-6">
                <p class="text-xs text-zinc-400 uppercase font-bold mb-3 border-b border-zinc-900 pb-1">Detalle de Compra</p>
                ${cart.map(i => `
                    <div class="flex justify-between text-xs py-1.5 border-b border-zinc-900">
                        <span class="text-zinc-300">${escapeHTML(i.name)} &times; ${i.quantity}</span>
                        <span class="text-white font-bold">$${(i.price * i.quantity).toFixed(2)} USD</span>
                    </div>
                `).join('')}
            </div>

            <div class="border-t border-zinc-800 pt-4 space-y-1.5 text-xs">
                <div class="flex justify-between text-zinc-400">
                    <span>Envío Courier Express:</span>
                    <span>$10.00 USD</span>
                </div>
                <div class="flex justify-between text-zinc-400">
                    <span>Impuestos (16% IVA):</span>
                    <span>$${(cart.reduce((s, i) => s + (i.price * i.quantity), 0) * 0.16).toFixed(2)} USD</span>
                </div>
                <div class="flex justify-between text-base font-bold text-white pt-2 border-t border-zinc-800">
                    <span>TOTAL PAGADO:</span>
                    <span class="text-green-400">$${Number(total).toFixed(2)} USD</span>
                </div>
            </div>

            <div class="mt-8 pt-6 border-t border-zinc-800 text-center text-[10px] text-zinc-500 uppercase">
                <p>Comprobante válido para garantía y seguimiento.</p>
                <p class="mt-1">Soporte: support@bonez.com | Cifrado TLS 1.3</p>
            </div>
        </div>
    `;
}

// 10. Modal de Detalle de Producto
function openProductModal(id) {
    const p = products.find(i => (i.id_producto == id || i.id == id));
    if (!p) return;

    const modal = document.getElementById('product-modal');
    const content = document.getElementById('modal-product-content');
    if (!modal || !content) return;

    const pId = p.id_producto || p.id;
    const pCat = p.categoria || p.category || 'Streetwear';
    const pStock = Number(p.stock) || 10;
    const pPrice = Number(p.precio || p.price || 0).toFixed(2);

    content.innerHTML = `
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6 p-6">
            <div class="aspect-square bg-zinc-900 overflow-hidden border border-zinc-800">
                <img src="${escapeHTML(getProductImage(p))}" alt="${escapeHTML(p.nombre)}" class="w-full h-full object-cover grayscale contrast-125">
            </div>
            <div class="flex flex-col justify-between">
                <div>
                    <span class="text-[10px] font-mono tracking-widest text-zinc-400 uppercase bg-zinc-900 px-2 py-1 border border-zinc-800">
                        ${escapeHTML(pCat)}
                    </span>
                    <h2 class="text-xl font-bold text-white mt-3">${escapeHTML(p.nombre)}</h2>
                    <p class="text-lg font-mono text-green-400 font-bold mt-2">$${pPrice} USD</p>
                    <p class="text-zinc-400 text-xs mt-4 leading-relaxed">${escapeHTML(p.descripcion || 'Pieza oficial BoneZ Streetwear Co. con serigrafía de alta densidad.')}</p>
                    <p class="text-xs font-mono text-zinc-500 mt-4">DISPONIBILIDAD: <span class="text-white">${pStock} UNIDADES</span></p>
                </div>
                <div class="mt-6 pt-4 border-t border-zinc-900 flex gap-3">
                    <button onclick="addToCartDirect(${pId}); closeProductModal();" class="flex-grow py-3 bg-white hover:bg-zinc-200 text-black font-bold text-xs uppercase tracking-widest transition cursor-pointer">
                        Añadir al Carrito
                    </button>
                    <button onclick="closeProductModal()" class="px-4 py-3 border border-zinc-800 hover:border-zinc-600 text-zinc-400 font-mono text-xs uppercase transition cursor-pointer">
                        Cerrar
                    </button>
                </div>
            </div>
        </div>
    `;

    modal.classList.remove('hidden');
    modal.style.display = 'flex';
}

function closeProductModal() {
    const modal = document.getElementById('product-modal');
    if (modal) {
        modal.classList.add('hidden');
        modal.style.display = 'none';
    }
}

// 11. Autenticación y Panel de Administración
function checkAuthSession() {
    isAdmin = localStorage.getItem('bonez_admin') === 'true';
    updateAdminNavUI();
}

function updateAdminNavUI() {
    const btn = document.getElementById('btn-admin-login');
    if (!btn) return;
    if (isAdmin) {
        btn.textContent = 'ADMIN CRUD [ON]';
        btn.classList.add('text-green-400', 'border-green-500');
    } else {
        btn.textContent = 'INGRESAR';
        btn.classList.remove('text-green-400', 'border-green-500');
    }
}

function openLoginModal() {
    if (isAdmin) {
        openAdminCrudModal();
        return;
    }
    const modal = document.getElementById('login-modal');
    if (modal) {
        modal.classList.remove('hidden');
        modal.style.display = 'flex';
    }
}

function closeLoginModal() {
    const modal = document.getElementById('login-modal');
    if (modal) {
        modal.classList.add('hidden');
        modal.style.display = 'none';
    }
}

async function handleLogin(e) {
    if (e) e.preventDefault();
    const userInput = document.getElementById('login-username');
    const passInput = document.getElementById('login-password');
    const errEl = document.getElementById('login-error');

    const username = userInput ? userInput.value.trim() : '';
    const password = passInput ? passInput.value.trim() : '';

    if (username === 'admin' && password === 'admin123') {
        isAdmin = true;
        localStorage.setItem('bonez_admin', 'true');
        closeLoginModal();
        updateAdminNavUI();
        openAdminCrudModal();
    } else {
        if (errEl) {
            errEl.textContent = 'Credenciales no autorizadas (Usa: admin / admin123).';
            errEl.classList.remove('hidden');
        }
    }
}

function logoutAdmin() {
    isAdmin = false;
    localStorage.removeItem('bonez_admin');
    updateAdminNavUI();
    closeAdminCrudModal();
}

function openAdminCrudModal() {
    const modal = document.getElementById('admin-crud-modal');
    if (!modal) return;
    renderAdminTable();
    modal.classList.remove('hidden');
    modal.style.display = 'flex';
}

function closeAdminCrudModal() {
    const modal = document.getElementById('admin-crud-modal');
    if (modal) {
        modal.classList.add('hidden');
        modal.style.display = 'none';
    }
}

function renderAdminTable() {
    const tbody = document.getElementById('admin-products-table');
    if (!tbody) return;

    tbody.innerHTML = products.map(p => {
        const pId = p.id_producto || p.id;
        const pPrice = Number(p.precio || p.price || 0).toFixed(2);
        return `
            <tr class="border-b border-zinc-900 text-xs font-mono">
                <td class="py-2 text-zinc-500">#${pId}</td>
                <td class="py-2 text-white font-bold">${escapeHTML(p.nombre)}</td>
                <td class="py-2 text-zinc-400">${escapeHTML(p.categoria || 'Streetwear')}</td>
                <td class="py-2 text-green-400">$${pPrice}</td>
                <td class="py-2 text-white">${p.stock || 10}</td>
                <td class="py-2 text-right">
                    <button onclick="deleteProduct(${pId})" class="text-red-500 hover:text-red-400 uppercase font-bold text-[10px] cursor-pointer">
                        Eliminar
                    </button>
                </td>
            </tr>
        `;
    }).join('');
}

async function deleteProduct(id) {
    if (!confirm(`¿Eliminar producto #${id}?`)) return;
    try {
        await fetch(`${API_BASE}/admin/productos/${id}`, { method: 'DELETE' });
    } catch (e) {}
    products = products.filter(p => (p.id_producto != id && p.id != id));
    renderCatalog();
    renderAdminTable();
}

// 12. EXPORTAR FUNCIONES AL OBJETO WINDOW (Acceso Global Garantizado)
window.addToCartDirect = addToCartDirect;
window.updateCartQuantity = updateCartQuantity;
window.removeCartItem = removeCartItem;
window.clearCart = clearCart;
window.openProductModal = openProductModal;
window.closeProductModal = closeProductModal;
window.toggleCartSidebar = toggleCartSidebar;
window.proceedToCheckout = proceedToCheckout;
window.confirmPurchase = confirmPurchase;
window.showView = showView;
window.openLoginModal = openLoginModal;
window.closeLoginModal = closeLoginModal;
window.handleLogin = handleLogin;
window.logoutAdmin = logoutAdmin;
window.openAdminCrudModal = openAdminCrudModal;
window.closeAdminCrudModal = closeAdminCrudModal;
window.deleteProduct = deleteProduct;
window.loadCatalog = loadCatalog;

// 13. Vinculación Dinámica de Eventos
document.addEventListener('DOMContentLoaded', () => {
    initCart();

    // Buscador
    const searchInput = document.getElementById('search-input') 
        || document.querySelector('input[placeholder*="Buscar"]') 
        || document.querySelector('input[type="text"]');
    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            currentSearch = e.target.value;
            renderCatalog();
        });
    }

    // Filtros de categoría y orden
    const selects = document.querySelectorAll('select');
    selects.forEach(sel => {
        if (sel.id === 'category-filter' || sel.innerHTML.includes('Categoría')) {
            sel.addEventListener('change', (e) => {
                currentCategory = e.target.value;
                renderCatalog();
            });
        } else if (sel.id === 'sort-filter' || sel.innerHTML.includes('Ordenar')) {
            sel.addEventListener('change', (e) => {
                currentSort = e.target.value;
                renderCatalog();
            });
        }
    });

    // Botón Carrito en Barra de Navegación
    const cartTriggers = document.querySelectorAll('#cart-open-btn, #cart-btn, [data-action="cart"], button:has(#cart-count)');
    cartTriggers.forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            toggleCartSidebar(true);
        });
    });

    // Cierre de Carrito
    const closeCartBtn = document.getElementById('cart-close-btn');
    const cartOverlay = document.getElementById('cart-overlay') || document.getElementById('cart-backdrop');
    if (closeCartBtn) closeCartBtn.addEventListener('click', () => toggleCartSidebar(false));
    if (cartOverlay) cartOverlay.addEventListener('click', () => toggleCartSidebar(false));

    // Botones de Flujo de Checkout
    const btnCheckout = document.getElementById('btn-checkout') || document.querySelector('[data-action="checkout"]');
    if (btnCheckout) btnCheckout.addEventListener('click', proceedToCheckout);

    const btnConfirm = document.getElementById('btn-confirm-purchase');
    if (btnConfirm) btnConfirm.addEventListener('click', confirmPurchase);

    const btnBackCatalog = document.getElementById('btn-back-to-catalog');
    if (btnBackCatalog) btnBackCatalog.addEventListener('click', () => showView('view-catalog'));

    const btnReceiptBack = document.getElementById('btn-receipt-back');
    if (btnReceiptBack) btnReceiptBack.addEventListener('click', () => showView('view-catalog'));

    const btnPrint = document.getElementById('btn-print-receipt');
    if (btnPrint) btnPrint.addEventListener('click', () => window.print());

    // Botón Login / Admin
    const btnAdmin = document.getElementById('btn-admin-login') || document.querySelector('button[data-action="login"]');
    if (btnAdmin) btnAdmin.addEventListener('click', openLoginModal);

    const loginForm = document.getElementById('login-form');
    if (loginForm) loginForm.addEventListener('submit', handleLogin);

    // Cargar Catálogo e Iniciar Sesión
    loadCatalog();
    checkAuthSession();
});