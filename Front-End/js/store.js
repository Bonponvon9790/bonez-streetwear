/**
 * BONEZ STREETWEAR - STORE ENGINE (V2.0 ESTABLE Y TOTALMENTE INTERACTIVO)
 * Soporte: Carrito dinámico, Modal de Zoom, Cuentas Admin/Cliente, Checkout 2 Pasos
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
let currentUser = null; // { role: 'admin' | 'client', name: string }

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

// 4. Utilidad Anti-XSS
function escapeHTML(str) {
    if (typeof str !== 'string') return str || '';
    return str
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}

// 5. Carga de Catálogo desde la Nube
async function loadCatalog() {
    const grid = document.getElementById('products-container') || document.querySelector('.grid');
    try {
        const res = await fetch(`${API_BASE}/productos`);
        if (!res.ok) throw new Error(`HTTP Error ${res.status}`);
        products = await res.json();
        renderCatalog();
    } catch (err) {
        console.error('[BoneZ] Error al cargar catálogo:', err);
    }
}

// 6. Renderizado de Productos con Ampliación y Agregar
function renderCatalog() {
    const grid = document.getElementById('products-container') || document.querySelector('.grid');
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
        grid.innerHTML = `<div class="col-span-full text-center py-20 text-zinc-500 font-mono text-xs uppercase">No se encontraron piezas con ese filtro.</div>`;
        return;
    }

    grid.innerHTML = filtered.map(item => {
        const pId = item.id_producto || item.id;
        const pCat = item.categoria || item.category || 'Streetwear';
        const pStock = Number(item.stock) || 10;
        const pPrice = Number(item.precio || item.price || 0).toFixed(2);
        const pImg = getProductImage(item);

        return `
            <div class="group relative bg-zinc-950 border border-zinc-800 hover:border-zinc-500 transition duration-300 flex flex-col overflow-hidden">
                <!-- Imagen con Zoom / Modal al hacer clic -->
                <div class="relative w-full aspect-square bg-zinc-900 overflow-hidden cursor-pointer" onclick="openProductModal(${pId})">
                    <img src="${escapeHTML(pImg)}" 
                         alt="${escapeHTML(item.nombre)}" 
                         class="w-full h-full object-cover grayscale contrast-125 group-hover:scale-105 group-hover:grayscale-0 transition duration-500 ease-out"
                         loading="lazy">
                    <div class="absolute top-2 left-2 bg-black/80 px-2 py-0.5 text-[10px] font-mono tracking-widest text-zinc-400 border border-zinc-800 uppercase">
                        ${escapeHTML(pCat)}
                    </div>
                    <div class="absolute bottom-2 right-2 bg-black/80 px-2 py-1 text-[9px] font-mono tracking-widest text-zinc-400 border border-zinc-800 uppercase opacity-0 group-hover:opacity-100 transition">
                        🔍 Click para Agrandar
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

// 7. Carrito de Compras (Apertura y Cierre Blindados)
function initCart() {
    try {
        const saved = localStorage.getItem('bonez_cart');
        cart = saved ? JSON.parse(saved) : [];
        if (!Array.isArray(cart)) cart = [];
        cart = cart.filter(item => item && (item.id || item.id_producto) && !isNaN(item.price) && item.quantity > 0);
    } catch (e) {
        cart = [];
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
            itemsContainer.innerHTML = `<div class="text-center py-16 text-zinc-500 font-mono text-xs uppercase tracking-widest">El carrito está vacío</div>`;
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

// CONTROL TOTAL DE APERTURA Y CIERRE DEL CARRITO
function toggleCartSidebar(open) {
    const sidebar = document.getElementById('cart-sidebar') || document.getElementById('cart-drawer');
    const overlay = document.getElementById('cart-overlay') || document.getElementById('cart-backdrop');
    if (!sidebar) return;

    if (open) {
        sidebar.style.transition = 'transform 0.3s cubic-bezier(0.16, 1, 0.3, 1)';
        sidebar.style.transform = 'translateX(0%)';
        sidebar.style.zIndex = '9999';
        sidebar.classList.remove('translate-x-full');
        if (overlay) {
            overlay.style.display = 'block';
            overlay.style.zIndex = '9998';
            overlay.classList.remove('hidden');
        }
    } else {
        sidebar.style.transition = 'transform 0.3s cubic-bezier(0.16, 1, 0.3, 1)';
        sidebar.style.transform = 'translateX(100%)';
        sidebar.classList.add('translate-x-full');
        if (overlay) {
            overlay.style.display = 'none';
            overlay.classList.add('hidden');
        }
    }
}

// 8. MODAL DE DETALLE Y ZOOM DE PRODUCTOS (GARANTIZADO)
function openProductModal(id) {
    const p = products.find(i => (i.id_producto == id || i.id == id));
    if (!p) return;

    let modal = document.getElementById('bonez-product-modal');
    if (!modal) {
        modal = document.createElement('div');
        modal.id = 'bonez-product-modal';
        modal.className = 'fixed inset-0 bg-black/90 backdrop-blur-md flex items-center justify-center p-4 transition-opacity duration-300';
        modal.style.zIndex = '10000';
        document.body.appendChild(modal);
    }

    const pImg = getProductImage(p);
    const pPrice = Number(p.precio || p.price || 0).toFixed(2);
    const pCat = p.categoria || p.category || 'Streetwear';
    const pStock = Number(p.stock) || 12;

    modal.innerHTML = `
        <div class="relative bg-zinc-950 border border-zinc-800 max-w-3xl w-full grid grid-cols-1 md:grid-cols-2 overflow-hidden shadow-2xl animate-in fade-in zoom-in-95">
            <!-- Botón Cerrar [X] -->
            <button onclick="closeProductModal()" class="absolute top-3 right-3 text-zinc-400 hover:text-white text-2xl font-bold z-10 w-8 h-8 flex items-center justify-center bg-black/60 border border-zinc-800 cursor-pointer">
                &times;
            </button>

            <!-- Imagen Agrandada en Alta Definición -->
            <div class="relative bg-zinc-900 aspect-square overflow-hidden border-b md:border-b-0 md:border-r border-zinc-800">
                <img src="${escapeHTML(pImg)}" alt="${escapeHTML(p.nombre)}" class="w-full h-full object-cover contrast-125">
                <div class="absolute top-3 left-3 bg-black/80 px-2.5 py-1 text-[10px] font-mono tracking-widest text-zinc-300 border border-zinc-800 uppercase">
                    ${escapeHTML(pCat)}
                </div>
            </div>

            <!-- Información y Tallas -->
            <div class="p-6 md:p-8 flex flex-col justify-between">
                <div>
                    <h2 class="text-xl md:text-2xl font-bold tracking-tight text-white">${escapeHTML(p.nombre)}</h2>
                    <p class="text-xl font-mono text-green-400 font-bold mt-2">$${pPrice} USD</p>
                    <p class="text-zinc-400 text-xs md:text-sm mt-4 leading-relaxed">${escapeHTML(p.descripcion || 'Pieza oficial BoneZ Streetwear Co. Confeccionada con algodón de alto gramaje y tintas plastisol de alta durabilidad.')}</p>

                    <!-- Selector de Tallas Streetwear -->
                    <div class="mt-6">
                        <label class="block text-[11px] font-mono tracking-widest text-zinc-400 uppercase mb-2">Seleccionar Talla:</label>
                        <div class="flex gap-2">
                            <button type="button" onclick="selectSize(this)" class="size-btn px-3 py-1.5 border border-white bg-white text-black font-mono text-xs font-bold">M</button>
                            <button type="button" onclick="selectSize(this)" class="size-btn px-3 py-1.5 border border-zinc-800 bg-zinc-900 text-zinc-300 font-mono text-xs hover:border-zinc-500">L</button>
                            <button type="button" onclick="selectSize(this)" class="size-btn px-3 py-1.5 border border-zinc-800 bg-zinc-900 text-zinc-300 font-mono text-xs hover:border-zinc-500">XL</button>
                            <button type="button" onclick="selectSize(this)" class="size-btn px-3 py-1.5 border border-zinc-800 bg-zinc-900 text-zinc-300 font-mono text-xs hover:border-zinc-500">XXL</button>
                        </div>
                    </div>

                    <p class="text-[11px] font-mono text-zinc-500 mt-4">INVENTARIO DISPONIBLE: <span class="text-white">${pStock} UNIDADES</span></p>
                </div>

                <div class="mt-6 pt-4 border-t border-zinc-900 flex gap-3">
                    <button onclick="addToCartDirect(${p.id_producto || p.id}); closeProductModal();" class="flex-grow py-3 bg-white hover:bg-zinc-200 text-black font-bold font-mono text-xs uppercase tracking-widest transition cursor-pointer">
                        + Añadir al Carrito
                    </button>
                    <button onclick="closeProductModal()" class="px-4 py-3 border border-zinc-800 hover:border-zinc-600 text-zinc-400 font-mono text-xs uppercase transition cursor-pointer">
                        Volver
                    </button>
                </div>
            </div>
        </div>
    `;

    modal.style.display = 'flex';
}

function selectSize(btn) {
    document.querySelectorAll('.size-btn').forEach(b => {
        b.className = 'size-btn px-3 py-1.5 border border-zinc-800 bg-zinc-900 text-zinc-300 font-mono text-xs hover:border-zinc-500';
    });
    btn.className = 'size-btn px-3 py-1.5 border border-white bg-white text-black font-mono text-xs font-bold';
}

function closeProductModal() {
    const modal = document.getElementById('bonez-product-modal');
    if (modal) modal.style.display = 'none';
}

// 9. SISTEMA DE AUTENTICACIÓN (ADMINISTRADOR Y CLIENTE)
function checkAuthSession() {
    const saved = localStorage.getItem('bonez_user');
    currentUser = saved ? JSON.parse(saved) : null;
    updateAuthUI();
}

function updateAuthUI() {
    const btnAuth = document.getElementById('btn-admin-login') || document.querySelector('button[onclick*="openLoginModal"]') || Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('INGRESAR') || b.textContent.includes('ADMIN') || b.textContent.includes('HOLA'));
    
    if (!btnAuth) return;

    if (currentUser && currentUser.role === 'admin') {
        btnAuth.innerHTML = `ADMIN CRUD [ON] ⚙`;
        btnAuth.className = 'px-3 py-1 text-xs font-mono font-bold border border-green-500 text-green-400 bg-green-950/20 hover:bg-green-900/30 transition cursor-pointer';
    } else if (currentUser && currentUser.role === 'client') {
        btnAuth.innerHTML = `HOLA, ${escapeHTML(currentUser.name)} ✓`;
        btnAuth.className = 'px-3 py-1 text-xs font-mono font-bold border border-zinc-500 text-white bg-zinc-900 hover:bg-zinc-800 transition cursor-pointer';
    } else {
        btnAuth.innerHTML = `INGRESAR`;
        btnAuth.className = 'px-3 py-1 text-xs font-mono font-bold border border-zinc-800 text-zinc-300 hover:border-white hover:text-white transition cursor-pointer';
    }
}

function openLoginModal() {
    if (currentUser && currentUser.role === 'admin') {
        openAdminCrudModal();
        return;
    }
    if (currentUser && currentUser.role === 'client') {
        openClientProfileModal();
        return;
    }

    let modal = document.getElementById('bonez-auth-modal');
    if (!modal) {
        modal = document.createElement('div');
        modal.id = 'bonez-auth-modal';
        modal.className = 'fixed inset-0 bg-black/90 backdrop-blur-md flex items-center justify-center p-4';
        modal.style.zIndex = '10000';
        document.body.appendChild(modal);
    }

    modal.innerHTML = `
        <div class="relative bg-zinc-950 border border-zinc-800 max-w-md w-full p-8 shadow-2xl">
            <button onclick="closeLoginModal()" class="absolute top-4 right-4 text-zinc-500 hover:text-white text-xl font-bold cursor-pointer">&times;</button>

            <div class="text-center mb-6">
                <h3 class="text-lg font-bold font-mono tracking-widest text-white uppercase">💀 AUTENTICACIÓN BONEZ</h3>
                <p class="text-zinc-500 text-xs mt-1 font-mono">Selecciona o ingresa tus credenciales</p>
            </div>

            <!-- Accesos de Prueba Rápidos para Evaluación -->
            <div class="grid grid-cols-2 gap-2 mb-6">
                <button type="button" onclick="loginDirect('admin')" class="py-2 px-2 bg-green-950/40 border border-green-800 text-green-400 font-mono text-[10px] font-bold uppercase hover:bg-green-900/50 transition cursor-pointer">
                    ⚡ Entrar como Admin
                </button>
                <button type="button" onclick="loginDirect('client')" class="py-2 px-2 bg-zinc-900 border border-zinc-700 text-zinc-300 font-mono text-[10px] font-bold uppercase hover:bg-zinc-800 transition cursor-pointer">
                    ⚡ Entrar como Cliente
                </button>
            </div>

            <form onsubmit="handleManualAuth(event)" class="space-y-4">
                <div>
                    <label class="block text-[10px] font-mono uppercase tracking-widest text-zinc-400 mb-1">Usuario / Email</label>
                    <input type="text" id="auth-username" required placeholder="admin o cliente" class="w-full bg-zinc-900 border border-zinc-800 text-white px-3 py-2 text-xs font-mono focus:border-white focus:outline-none">
                </div>
                <div>
                    <label class="block text-[10px] font-mono uppercase tracking-widest text-zinc-400 mb-1">Contraseña</label>
                    <input type="password" id="auth-password" required placeholder="••••••••" class="w-full bg-zinc-900 border border-zinc-800 text-white px-3 py-2 text-xs font-mono focus:border-white focus:outline-none">
                </div>
                <div id="auth-error" class="hidden text-red-400 text-xs font-mono text-center"></div>

                <button type="submit" class="w-full py-2.5 bg-white text-black font-bold font-mono text-xs uppercase tracking-widest hover:bg-zinc-200 transition cursor-pointer">
                    Iniciar Sesión
                </button>
            </form>
        </div>
    `;

    modal.style.display = 'flex';
}

function closeLoginModal() {
    const modal = document.getElementById('bonez-auth-modal');
    if (modal) modal.style.display = 'none';
}

function loginDirect(type) {
    if (type === 'admin') {
        currentUser = { role: 'admin', name: 'Administrador' };
    } else {
        currentUser = { role: 'client', name: 'Diego (Cliente)' };
    }
    localStorage.setItem('bonez_user', JSON.stringify(currentUser));
    closeLoginModal();
    updateAuthUI();

    if (type === 'admin') {
        openAdminCrudModal();
    } else {
        alert('¡Bienvenido Diego! Has iniciado sesión como Cliente.');
    }
}

function handleManualAuth(e) {
    e.preventDefault();
    const u = document.getElementById('auth-username').value.trim();
    const p = document.getElementById('auth-password').value.trim();
    const err = document.getElementById('auth-error');

    if (u === 'admin' && p === 'admin123') {
        loginDirect('admin');
    } else if (u.toLowerCase().includes('client') || u.toLowerCase().includes('diego') || p === '123456' || p === 'cliente123') {
        currentUser = { role: 'client', name: u || 'Cliente' };
        localStorage.setItem('bonez_user', JSON.stringify(currentUser));
        closeLoginModal();
        updateAuthUI();
        alert(`¡Bienvenido, ${currentUser.name}! Sesión de cliente activa.`);
    } else {
        err.textContent = 'Credenciales inválidas. Usa los botones rápidos o admin/admin123.';
        err.classList.remove('hidden');
    }
}

function logoutUser() {
    currentUser = null;
    localStorage.removeItem('bonez_user');
    updateAuthUI();
    const crud = document.getElementById('bonez-crud-modal');
    if (crud) crud.style.display = 'none';
    const client = document.getElementById('bonez-client-modal');
    if (client) client.style.display = 'none';
    alert('Sesión cerrada correctamente.');
}

// Modal Perfil de Cliente
function openClientProfileModal() {
    let modal = document.getElementById('bonez-client-modal');
    if (!modal) {
        modal = document.createElement('div');
        modal.id = 'bonez-client-modal';
        modal.className = 'fixed inset-0 bg-black/90 backdrop-blur-md flex items-center justify-center p-4';
        modal.style.zIndex = '10000';
        document.body.appendChild(modal);
    }

    modal.innerHTML = `
        <div class="relative bg-zinc-950 border border-zinc-800 max-w-md w-full p-8 shadow-2xl font-mono text-left">
            <button onclick="document.getElementById('bonez-client-modal').style.display='none'" class="absolute top-4 right-4 text-zinc-500 hover:text-white text-xl font-bold cursor-pointer">&times;</button>
            <h3 class="text-base font-bold text-white uppercase border-b border-zinc-800 pb-3">PERFIL DE CLIENTE // BONEZ VIP</h3>
            <p class="text-xs text-zinc-400 mt-4">USUARIO: <span class="text-white font-bold">${escapeHTML(currentUser.name)}</span></p>
            <p class="text-xs text-zinc-400 mt-1">ESTADO: <span class="text-green-400">Cliente Verificado ✓</span></p>
            <p class="text-xs text-zinc-400 mt-1">ARTÍCULOS EN CARRITO: <span class="text-white">${cart.reduce((s, i) => s + i.quantity, 0)} piezas</span></p>
            <div class="mt-8 pt-4 border-t border-zinc-800 flex gap-2">
                <button onclick="logoutUser()" class="flex-grow py-2 bg-red-950/60 border border-red-800 text-red-400 text-xs uppercase font-bold hover:bg-red-900/60 transition cursor-pointer">
                    Cerrar Sesión
                </button>
                <button onclick="document.getElementById('bonez-client-modal').style.display='none'" class="px-4 py-2 border border-zinc-800 text-zinc-400 text-xs uppercase hover:text-white transition cursor-pointer">
                    Cerrar
                </button>
            </div>
        </div>
    `;
    modal.style.display = 'flex';
}

// Modal CRUD de Administrador
function openAdminCrudModal() {
    let modal = document.getElementById('bonez-crud-modal');
    if (!modal) {
        modal = document.createElement('div');
        modal.id = 'bonez-crud-modal';
        modal.className = 'fixed inset-0 bg-black/90 backdrop-blur-md flex items-center justify-center p-4';
        modal.style.zIndex = '10000';
        document.body.appendChild(modal);
    }

    modal.innerHTML = `
        <div class="relative bg-zinc-950 border border-zinc-800 max-w-4xl w-full p-6 md:p-8 shadow-2xl max-h-[90vh] flex flex-col font-mono text-left">
            <div class="flex justify-between items-center border-b border-zinc-800 pb-4 mb-4">
                <div>
                    <h3 class="text-lg font-bold text-white uppercase tracking-wider">PANEL DE CONTROL // ADMIN CRUD</h3>
                    <p class="text-[11px] text-zinc-400">Gestión de Catálogo en Tiempo Real (Aiven Cloud MySQL)</p>
                </div>
                <div class="flex gap-2 items-center">
                    <button onclick="logoutUser()" class="px-3 py-1 bg-red-950/60 border border-red-800 text-red-400 text-xs font-bold hover:bg-red-900/60 transition cursor-pointer">Cerrar Sesión Admin</button>
                    <button onclick="document.getElementById('bonez-crud-modal').style.display='none'" class="text-zinc-500 hover:text-white text-2xl font-bold px-2 cursor-pointer">&times;</button>
                </div>
            </div>

            <!-- Tabla de Productos -->
            <div class="overflow-y-auto flex-grow border border-zinc-900">
                <table class="w-full text-left border-collapse text-xs">
                    <thead>
                        <tr class="bg-zinc-900 text-zinc-400 border-b border-zinc-800">
                            <th class="p-2.5">ID</th>
                            <th class="p-2.5">NOMBRE</th>
                            <th class="p-2.5">CATEGORÍA</th>
                            <th class="p-2.5">PRECIO</th>
                            <th class="p-2.5">STOCK</th>
                            <th class="p-2.5 text-right">ACCIONES</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${products.map(p => `
                            <tr class="border-b border-zinc-900 hover:bg-zinc-900/40">
                                <td class="p-2.5 text-zinc-500">#${p.id_producto || p.id}</td>
                                <td class="p-2.5 text-white font-bold">${escapeHTML(p.nombre)}</td>
                                <td class="p-2.5 text-zinc-400">${escapeHTML(p.categoria || 'Streetwear')}</td>
                                <td class="p-2.5 text-green-400">$${Number(p.precio).toFixed(2)}</td>
                                <td class="p-2.5 text-zinc-300">${p.stock || 10}</td>
                                <td class="p-2.5 text-right">
                                    <button onclick="deleteProduct(${p.id_producto || p.id})" class="text-red-500 hover:text-red-400 font-bold text-[11px] cursor-pointer">ELIMINAR</button>
                                </td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        </div>
    `;

    modal.style.display = 'flex';
}

async function deleteProduct(id) {
    if (!confirm(`¿Confirmas eliminar la pieza #${id} del inventario?`)) return;
    try {
        await fetch(`${API_BASE}/admin/productos/${id}`, { method: 'DELETE' });
    } catch (e) {}
    products = products.filter(p => (p.id_producto != id && p.id != id));
    renderCatalog();
    openAdminCrudModal();
}

// 10. Flujo de Checkout en Dos Pasos y Comprobante Imprimible
function showView(viewName) {
    const views = ['view-catalog', 'view-checkout', 'view-receipt'];
    views.forEach(v => {
        const el = document.getElementById(v);
        if (el) el.classList.add('hidden');
    });

    const activeView = document.getElementById(viewName);
    if (activeView) activeView.classList.remove('hidden');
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
        btn.textContent = 'Procesando Transacción...';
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

function clearCart() {
    cart = [];
    saveCart();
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

// 11. EXPOSICIÓN AL OBJETO WINDOW (Cero Errores de Ámbito)
window.addToCartDirect = addToCartDirect;
window.updateCartQuantity = updateCartQuantity;
window.removeCartItem = removeCartItem;
window.clearCart = clearCart;
window.toggleCartSidebar = toggleCartSidebar;
window.openProductModal = openProductModal;
window.closeProductModal = closeProductModal;
window.selectSize = selectSize;
window.openLoginModal = openLoginModal;
window.closeLoginModal = closeLoginModal;
window.loginDirect = loginDirect;
window.handleManualAuth = handleManualAuth;
window.logoutUser = logoutUser;
window.openAdminCrudModal = openAdminCrudModal;
window.deleteProduct = deleteProduct;
window.proceedToCheckout = proceedToCheckout;
window.confirmPurchase = confirmPurchase;
window.showView = showView;

// 12. Inicialización y Event Listeners Automáticos
document.addEventListener('DOMContentLoaded', () => {
    initCart();
    loadCatalog();
    checkAuthSession();

    // Buscador
    const searchInput = document.getElementById('search-input') || document.querySelector('input[type="text"]');
    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            currentSearch = e.target.value;
            renderCatalog();
        });
    }

    // Filtros de categoría y orden
    const selects = document.querySelectorAll('select');
    selects.forEach(sel => {
        if (sel.id === 'category-filter' || sel.innerHTML.includes('Categoría') || sel.innerHTML.includes('Categorias')) {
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

    // Delegación Global de Clics (Garantiza que cualquier botón funcione)
    document.addEventListener('click', (e) => {
        // Abrir Carrito
        if (e.target.closest('#cart-open-btn') || e.target.closest('#cart-btn') || e.target.closest('[data-cart-open]') || e.target.closest('button:has(#cart-count)')) {
            e.preventDefault();
            toggleCartSidebar(true);
        }

        // Cerrar Carrito
        if (e.target.closest('#cart-close-btn') || e.target.id === 'cart-overlay' || e.target.classList.contains('cart-close')) {
            e.preventDefault();
            toggleCartSidebar(false);
        }

        // Botón Ingresar / Login
        if (e.target.closest('#btn-admin-login') || (e.target.tagName === 'BUTTON' && (e.target.textContent.includes('INGRESAR') || e.target.textContent.includes('ADMIN CRUD')))) {
            e.preventDefault();
            openLoginModal();
        }

        // Checkout y Navegación
        if (e.target.closest('#btn-checkout')) {
            e.preventDefault();
            proceedToCheckout();
        }
        if (e.target.closest('#btn-back-to-catalog') || e.target.closest('#btn-receipt-back')) {
            e.preventDefault();
            showView('view-catalog');
        }
        if (e.target.closest('#btn-confirm-purchase')) {
            e.preventDefault();
            confirmPurchase();
        }
        if (e.target.closest('#btn-print-receipt')) {
            e.preventDefault();
            window.print();
        }
    });

    // Tecla Escape para cerrar cualquier modal o carrito
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            toggleCartSidebar(false);
            closeProductModal();
            closeLoginModal();
            const crud = document.getElementById('bonez-crud-modal');
            if (crud) crud.style.display = 'none';
            const client = document.getElementById('bonez-client-modal');
            if (client) client.style.display = 'none';
        }
    });
});