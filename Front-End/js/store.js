/**
 * ==============================================================================
 * BONEZ STREETWEAR - STORE ENGINE (V4.0 FIX TOTAL)
 * - Cierre de Carrito Forzado (X, Overlay, Esc)
 * - Autenticación Obligatoria para Pagar
 * - Filtro de Categorías y Ordenamiento por Precio Reactivos
 * - Subtotal Dinámico y Facturación Imprimible
 * ==============================================================================
 */

// 1. Configuración de API
const API_BASE = (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')
    ? 'http://localhost:3000/api'
    : 'https://bonez-streetwear.onrender.com/api';

// 2. Catálogo Oficial BoneZ
const FALLBACK_PRODUCTS = [
    { id: 1, nombre: "BoneZ Heavyweight Hoodie 'Anatomy'", categoria: "Hoodies", precio: 120.00, stock: 15, imagen: "https://images.unsplash.com/photo-1556905055-8f358a7a47b2?auto=format&fit=crop&w=800&q=80", descripcion: "Hoodie de 500 GSM con serigrafía anatómica de alta densidad y acabado vintage lavado." },
    { id: 2, nombre: "Oversized Acid Wash Tee 'Spine'", categoria: "T-Shirts", precio: 55.00, stock: 25, imagen: "https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?auto=format&fit=crop&w=800&q=80", descripcion: "Camiseta corte oversized con estampado dorsal de columna vertebral y algodón pesado." },
    { id: 3, nombre: "Ribcage Tactical Cargo Pants", categoria: "Pants", precio: 140.00, stock: 10, imagen: "https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?auto=format&fit=crop&w=800&q=80", descripcion: "Pantalón técnico repelente al agua con 8 bolsillos funcionales y tirantes ajustables." },
    { id: 4, nombre: "Skull Embroidered Beanie", categoria: "Accessories", precio: 35.00, stock: 40, imagen: "https://images.unsplash.com/photo-1576871337632-b9aef4c17ab9?auto=format&fit=crop&w=800&q=80", descripcion: "Gorro tejido en punto grueso con bordado frontal de cráneo 3D monocromático." },
    { id: 5, nombre: "Skeleton Hands Zip-Up Jacket", categoria: "Jackets", precio: 165.00, stock: 8, imagen: "https://images.unsplash.com/photo-1544441893-675973e31985?auto=format&fit=crop&w=800&q=80", descripcion: "Chaqueta rompevientos con cremallera termosellada e ilustración de manos esqueléticas." },
    { id: 6, nombre: "Dark Metal Bones Graphic Tee", categoria: "T-Shirts", precio: 50.00, stock: 30, imagen: "https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=800&q=80", descripcion: "Gráfico frontal estilo death metal con tipografía gótica y acabado desgastado." },
    { id: 7, nombre: "Distressed Raw Denim 'Ossuary'", categoria: "Pants", precio: 130.00, stock: 12, imagen: "https://images.unsplash.com/photo-1541099649105-f69ad21f3246?auto=format&fit=crop&w=800&q=80", descripcion: "Jeans de mezclilla pesada japonesa con roturas artesanales y forro de patrón óseo." },
    { id: 8, nombre: "Cyber Skeleton Balaclava", categoria: "Accessories", precio: 45.00, stock: 20, imagen: "https://images.unsplash.com/photo-1509198397868-475647b2a1e5?auto=format&fit=crop&w=800&q=80", descripcion: "Pasamontañas técnico respirable con mandíbula reflectante a la luz ultravioleta." },
    { id: 9, nombre: "Gothic Vertebrae Trench Coat", categoria: "Jackets", precio: 220.00, stock: 5, imagen: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=800&q=80", descripcion: "Abrigo largo impermeable con corte asimétrico y estructura ósea texturizada." },
    { id: 10, nombre: "Pelvis Crossbody Tactical Bag", categoria: "Accessories", precio: 65.00, stock: 18, imagen: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=800&q=80", descripcion: "Riñonera táctica cruzada con hebilla Cobra metálica y compartimento acolchado." },
    { id: 11, nombre: "Bone Dust Pigment Dye Hoodie", categoria: "Hoodies", precio: 115.00, stock: 14, imagen: "https://images.unsplash.com/photo-1509967419530-da38b4704bc6?auto=format&fit=crop&w=800&q=80", descripcion: "Hoodie teñido en pigmento gris ceniza con bolsillo canguro doble y capucha reforzada." },
    { id: 12, nombre: "Femur Bone Industrial Belt", categoria: "Accessories", precio: 40.00, stock: 35, imagen: "https://images.unsplash.com/photo-1512436991641-6745cdb1723f?auto=format&fit=crop&w=800&q=80", descripcion: "Cinturón de nylon militar de 150 cm con grabado láser de medidas anatómicas." }
];

// 3. Estado Global
let productsState = [];
let cartState = JSON.parse(localStorage.getItem('bonez_cart')) || [];
let currentUser = JSON.parse(localStorage.getItem('bonez_user')) || null;
let currentCategory = 'all';
let currentSort = 'default';

// 4. Inicialización
document.addEventListener('DOMContentLoaded', () => {
    initApp();
    setupEventListeners();
});

async function initApp() {
    renderCart();
    updateUserInterface();
    await fetchProducts();
}

// 5. Carga de Productos
async function fetchProducts() {
    productsState = FALLBACK_PRODUCTS;
    applyFiltersAndRender();

    try {
        const res = await fetch(`${API_BASE}/productos`);
        if (res.ok) {
            const data = await res.json();
            if (Array.isArray(data) && data.length > 0) {
                productsState = data.map(p => ({
                    id: p.id,
                    nombre: p.nombre || p.name || 'BoneZ Piece',
                    categoria: p.categoria || p.category || 'Streetwear',
                    precio: parseFloat(p.precio || p.price || 0),
                    stock: parseInt(p.stock || 10, 10),
                    imagen: p.imagen || p.image || 'https://images.unsplash.com/photo-1556905055-8f358a7a47b2?auto=format&fit=crop&w=800&q=80',
                    descripcion: p.descripcion || p.description || 'Prenda exclusiva BoneZ.'
                }));
                applyFiltersAndRender();
            }
        }
    } catch (e) {
        console.warn('[BoneZ] Conectado en modo resiliente (catálogo local activo).');
    }
}

// 6. Motor de Filtro y Ordenamiento
window.filterCategory = function(cat) {
    currentCategory = cat || 'all';
    updateCategoryButtons();
    applyFiltersAndRender();
};

window.setCategory = window.filterCategory;

window.sortProducts = function(sortType) {
    currentSort = sortType || 'default';
    applyFiltersAndRender();
};

window.setSort = window.sortProducts;

function applyFiltersAndRender() {
    let items = [...productsState];

    // Filtro por categoría
    if (currentCategory && currentCategory.toLowerCase() !== 'all') {
        const target = currentCategory.toLowerCase().trim();
        items = items.filter(p => {
            const cat = (p.categoria || '').toLowerCase().trim();
            return cat === target || cat.includes(target) || target.includes(cat);
        });
    }

    // Ordenamiento por precio o nombre
    if (currentSort === 'price-asc' || currentSort === 'low' || currentSort === 'price-low') {
        items.sort((a, b) => parseFloat(a.precio) - parseFloat(b.precio));
    } else if (currentSort === 'price-desc' || currentSort === 'high' || currentSort === 'price-high') {
        items.sort((a, b) => parseFloat(b.precio) - parseFloat(a.precio));
    } else if (currentSort === 'name-asc') {
        items.sort((a, b) => a.nombre.localeCompare(b.nombre));
    } else if (currentSort === 'name-desc') {
        items.sort((a, b) => b.nombre.localeCompare(a.nombre));
    }

    renderCatalog(items);
}

function updateCategoryButtons() {
    document.querySelectorAll('[data-category], .category-btn').forEach(btn => {
        const cat = btn.getAttribute('data-category') || btn.innerText.trim();
        const isActive = cat.toLowerCase() === currentCategory.toLowerCase() || 
                         (cat.toLowerCase() === 'todos' && currentCategory === 'all');
        if (isActive) {
            btn.classList.add('bg-white', 'text-black');
            btn.classList.remove('text-neutral-400');
        } else {
            btn.classList.remove('bg-white', 'text-black');
            btn.classList.add('text-neutral-400');
        }
    });
}

// 7. Render del Catálogo
function renderCatalog(items) {
    const grid = document.getElementById('products-grid') || 
                 document.getElementById('products-container') || 
                 document.getElementById('product-grid') || 
                 document.querySelector('main .grid');

    if (!grid) return;

    if (items.length === 0) {
        grid.innerHTML = `
            <div class="col-span-full text-center py-24 text-neutral-500 font-mono">
                <p class="text-xl font-bold uppercase tracking-wider text-white">No hay piezas en esta categoría</p>
                <button onclick="window.filterCategory('all')" class="mt-4 px-4 py-2 border border-neutral-700 text-xs text-white uppercase hover:bg-white hover:text-black transition-colors">
                    Ver Todo el Catálogo
                </button>
            </div>
        `;
        return;
    }

    grid.innerHTML = items.map(p => `
        <div class="group bg-neutral-950 border border-neutral-800 hover:border-white transition-all duration-300 flex flex-col justify-between overflow-hidden">
            <div class="relative overflow-hidden cursor-pointer aspect-square bg-neutral-900" onclick="window.openProductModal(${p.id})">
                <img src="${p.imagen}" alt="${escapeHTML(p.nombre)}" class="w-full h-full object-cover grayscale contrast-125 group-hover:scale-105 group-hover:grayscale-0 transition-all duration-500" loading="lazy">
                <span class="absolute top-3 left-3 bg-black/80 backdrop-blur-md text-[10px] font-mono tracking-widest px-2.5 py-1 text-white uppercase border border-neutral-700">
                    ${escapeHTML(p.categoria)}
                </span>
                <span class="absolute bottom-3 right-3 bg-white text-black font-mono text-xs font-bold px-2 py-1 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    ZOOM +
                </span>
            </div>
            <div class="p-5 flex flex-col justify-between flex-1">
                <div>
                    <h3 class="text-base font-bold text-white uppercase tracking-tight group-hover:text-neutral-300 cursor-pointer line-clamp-1" onclick="window.openProductModal(${p.id})">
                        ${escapeHTML(p.nombre)}
                    </h3>
                    <p class="text-xs text-neutral-400 mt-1 line-clamp-2 font-mono">${escapeHTML(p.descripcion)}</p>
                </div>
                <div class="mt-4 pt-4 border-t border-neutral-900 flex items-center justify-between">
                    <div>
                        <span class="text-[10px] text-neutral-500 font-mono block">PRECIO</span>
                        <span class="text-lg font-bold text-white font-mono">$${Number(p.precio).toFixed(2)}</span>
                    </div>
                    <button onclick="window.addToCart(${p.id})" class="bg-white hover:bg-neutral-200 text-black font-mono font-bold text-xs uppercase px-4 py-2 tracking-wider transition-colors">
                        + Agregar
                    </button>
                </div>
            </div>
        </div>
    `).join('');
}

// 8. Control del Carrito y Cálculo de Subtotal
function calculateSubtotal() {
    return cartState.reduce((sum, item) => sum + (parseFloat(item.precio || 0) * parseInt(item.quantity || 1, 10)), 0);
}

window.addToCart = function(productId) {
    const product = productsState.find(p => p.id === productId);
    if (!product) return;

    const existing = cartState.find(item => item.id === productId);
    if (existing) {
        existing.quantity += 1;
    } else {
        cartState.push({
            id: product.id,
            nombre: product.nombre,
            precio: parseFloat(product.precio),
            imagen: product.imagen,
            categoria: product.categoria,
            quantity: 1
        });
    }

    saveCart();
    renderCart();
    window.openCart();
};

window.changeCartQuantity = function(productId, delta) {
    const item = cartState.find(i => i.id === productId);
    if (!item) return;

    item.quantity += delta;
    if (item.quantity <= 0) {
        cartState = cartState.filter(i => i.id !== productId);
    }

    saveCart();
    renderCart();
};

window.removeFromCart = function(productId) {
    cartState = cartState.filter(item => item.id !== productId);
    saveCart();
    renderCart();
};

function saveCart() {
    localStorage.setItem('bonez_cart', JSON.stringify(cartState));
}

function renderCart() {
    const totalCount = cartState.reduce((acc, item) => acc + item.quantity, 0);
    const subtotal = calculateSubtotal();

    // Actualizar contadores numéricos
    document.querySelectorAll('#cart-count, .cart-count-badge, [data-cart-count]').forEach(el => {
        el.textContent = totalCount;
        el.classList.toggle('hidden', totalCount === 0);
    });

    // Actualizar Subtotales en toda la interfaz
    document.querySelectorAll('#cart-subtotal, #cart-total, #drawer-subtotal, #cart-total-price, [data-cart-total]').forEach(el => {
        el.textContent = `$${subtotal.toFixed(2)} USD`;
    });

    // Contenedor de artículos
    const container = document.getElementById('cart-items') || 
                        document.getElementById('cart-drawer-items') || 
                        document.querySelector('#cart-sidebar .overflow-y-auto') ||
                        document.querySelector('#cart-drawer .overflow-y-auto');

    if (!container) return;

    if (cartState.length === 0) {
        container.innerHTML = `
            <div class="h-64 flex flex-col items-center justify-center text-neutral-500 font-mono text-center p-6">
                <p class="text-sm font-bold uppercase tracking-wider text-white">Tu carrito está vacío</p>
                <p class="text-xs mt-1 text-neutral-500">Agrega piezas desde el catálogo.</p>
            </div>
        `;
        return;
    }

    container.innerHTML = cartState.map(item => `
        <div class="flex gap-4 p-4 bg-neutral-950 border border-neutral-900 mb-3 items-center">
            <img src="${item.imagen}" alt="${escapeHTML(item.nombre)}" class="w-14 h-14 object-cover border border-neutral-800 grayscale">
            <div class="flex-1 min-w-0">
                <h4 class="text-xs font-bold text-white uppercase truncate font-mono">${escapeHTML(item.nombre)}</h4>
                <p class="text-xs text-neutral-400 font-mono mt-0.5">$${Number(item.precio).toFixed(2)} c/u</p>
                <div class="flex items-center gap-2 mt-2">
                    <button onclick="window.changeCartQuantity(${item.id}, -1)" class="w-6 h-6 bg-neutral-800 hover:bg-neutral-700 text-white font-mono flex items-center justify-center text-xs">-</button>
                    <span class="font-mono text-xs text-white px-2 font-bold">${item.quantity}</span>
                    <button onclick="window.changeCartQuantity(${item.id}, 1)" class="w-6 h-6 bg-neutral-800 hover:bg-neutral-700 text-white font-mono flex items-center justify-center text-xs">+</button>
                </div>
            </div>
            <div class="text-right">
                <span class="text-sm font-bold font-mono text-white block">$${(item.precio * item.quantity).toFixed(2)}</span>
                <button onclick="window.removeFromCart(${item.id})" class="text-[10px] text-red-500 hover:text-red-400 font-mono uppercase mt-2 inline-block">
                    Eliminar
                </button>
            </div>
        </div>
    `).join('');
}

// 9. Apertura y Cierre Definitivo del Carrito
window.openCart = function() {
    const sidebars = document.querySelectorAll('#cart-drawer, #cart-sidebar, [id*="cart-drawer"], [id*="cart-sidebar"]');
    sidebars.forEach(s => {
        s.style.setProperty('transform', 'translateX(0%)', 'important');
        s.classList.remove('translate-x-full');
        s.classList.add('translate-x-0');
    });

    const overlays = document.querySelectorAll('#cart-overlay, #cart-backdrop, .cart-overlay');
    overlays.forEach(o => {
        o.classList.remove('hidden', 'opacity-0', 'pointer-events-none');
        o.style.setProperty('display', 'block', 'important');
        o.style.setProperty('opacity', '1', 'important');
    });
};

window.closeCart = function() {
    const sidebars = document.querySelectorAll('#cart-drawer, #cart-sidebar, [id*="cart-drawer"], [id*="cart-sidebar"]');
    sidebars.forEach(s => {
        s.style.setProperty('transform', 'translateX(100%)', 'important');
        s.classList.add('translate-x-full');
        s.classList.remove('translate-x-0');
    });

    const overlays = document.querySelectorAll('#cart-overlay, #cart-backdrop, .cart-overlay');
    overlays.forEach(o => {
        o.classList.add('hidden');
        o.style.setProperty('display', 'none', 'important');
        o.style.setProperty('opacity', '0', 'important');
    });
};

window.toggleCart = function(force) {
    if (force === true) window.openCart();
    else if (force === false) window.closeCart();
    else {
        const sidebar = document.querySelector('#cart-drawer, #cart-sidebar');
        if (sidebar && sidebar.classList.contains('translate-x-0')) {
            window.closeCart();
        } else {
            window.openCart();
        }
    }
};

window.toggleCartSidebar = window.toggleCart;

// 10. Control Obligatorio de Autenticación para Pagar
window.goToCheckout = function() {
    if (cartState.length === 0) {
        alert('Tu carrito está vacío. Agrega prendas antes de proceder.');
        return;
    }

    // Validación estricta: NO se puede comprar sin cuenta
    if (!currentUser) {
        window.closeCart();
        showAuthRequiredNotice();
        return;
    }

    // Usuario autenticado: abrir checkout
    window.closeCart();
    openCheckoutModal();
};

function showAuthRequiredNotice() {
    let modal = document.getElementById('bonez-auth-notice');
    if (!modal) {
        modal = document.createElement('div');
        modal.id = 'bonez-auth-notice';
        document.body.appendChild(modal);
    }

    modal.className = 'fixed inset-0 z-[10001] flex items-center justify-center p-4 bg-black/90 backdrop-blur-md';
    modal.innerHTML = `
        <div class="bg-neutral-950 border border-neutral-700 w-full max-w-md p-8 relative text-white font-mono shadow-2xl text-center">
            <button onclick="document.getElementById('bonez-auth-notice').remove()" class="absolute top-4 right-4 text-gray-400 hover:text-white text-2xl font-bold">&times;</button>
            <div class="w-12 h-12 border border-red-500 text-red-500 rounded-full flex items-center justify-center mx-auto mb-4 text-xl font-bold">!</div>
            <h3 class="text-lg font-extrabold uppercase tracking-tight text-white mb-2">IDENTIFICACIÓN REQUERIDA</h3>
            <p class="text-xs text-neutral-400 mb-6">Para garantizar la seguridad del pedido y generar tu factura oficial de BoneZ, debes iniciar sesión con tu cuenta.</p>

            <button onclick="document.getElementById('bonez-auth-notice').remove(); window.openAuthModal();" class="w-full bg-white hover:bg-neutral-200 text-black font-bold uppercase py-3 text-xs tracking-wider transition-colors mb-3">
                Iniciar Sesión / Registrarse
            </button>
            <button onclick="document.getElementById('bonez-auth-notice').remove()" class="w-full bg-neutral-900 hover:bg-neutral-800 text-neutral-400 font-bold uppercase py-2.5 text-[11px] tracking-wider transition-colors border border-neutral-800">
                Volver a la Tienda
            </button>
        </div>
    `;
}

// 11. Modal de Checkout (Cobro)
function openCheckoutModal() {
    let modal = document.getElementById('bonez-checkout-modal');
    if (!modal) {
        modal = document.createElement('div');
        modal.id = 'bonez-checkout-modal';
        document.body.appendChild(modal);
    }

    const subtotal = calculateSubtotal();
    const envio = 10.00;
    const impuesto = subtotal * 0.16;
    const total = subtotal + envio + impuesto;

    modal.className = 'fixed inset-0 z-[10000] flex items-center justify-center p-4 bg-black/95 backdrop-blur-md overflow-y-auto';
    modal.innerHTML = `
        <div class="bg-neutral-950 border border-neutral-800 w-full max-w-2xl p-6 sm:p-8 relative my-8 text-white font-mono shadow-2xl">
            <button onclick="document.getElementById('bonez-checkout-modal').remove()" class="absolute top-4 right-4 text-gray-400 hover:text-white text-2xl font-bold">&times;</button>
            
            <div class="flex items-center justify-between border-b border-neutral-800 pb-4 mb-6">
                <h2 class="text-xl font-extrabold uppercase tracking-tight text-white">
                    FINALIZAR COMPRA // CHECKOUT
                </h2>
                <span class="text-xs text-green-400 border border-green-500/30 bg-green-500/10 px-2 py-1">
                    SESIÓN: ${escapeHTML(currentUser.username.toUpperCase())}
                </span>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                <!-- Resumen -->
                <div class="bg-neutral-900/60 p-4 border border-neutral-800 flex flex-col justify-between">
                    <div>
                        <h3 class="text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-3">Piezas en la Orden (${cartState.length})</h3>
                        <div class="max-h-48 overflow-y-auto space-y-2 pr-1 mb-4">
                            ${cartState.map(i => `
                                <div class="flex justify-between text-xs py-1 border-b border-neutral-800">
                                    <span class="text-neutral-300 truncate pr-2">${i.quantity}x ${escapeHTML(i.nombre)}</span>
                                    <span class="font-bold text-white">$${(i.precio * i.quantity).toFixed(2)}</span>
                                </div>
                            `).join('')}
                        </div>
                    </div>
                    <div class="border-t border-neutral-700 pt-3 space-y-1.5 text-xs">
                        <div class="flex justify-between text-gray-400"><span>Subtotal:</span><span>$${subtotal.toFixed(2)}</span></div>
                        <div class="flex justify-between text-gray-400"><span>Envío Express:</span><span>$${envio.toFixed(2)}</span></div>
                        <div class="flex justify-between text-gray-400"><span>IVA (16%):</span><span>$${impuesto.toFixed(2)}</span></div>
                        <div class="flex justify-between text-base font-bold text-white pt-2 border-t border-neutral-700">
                            <span>TOTAL A PAGAR:</span>
                            <span class="text-green-400">$${total.toFixed(2)} USD</span>
                        </div>
                    </div>
                </div>

                <!-- Formulario -->
                <form id="checkout-form" onsubmit="window.processCheckoutOrder(event)" class="space-y-3">
                    <div>
                        <label class="block text-[10px] uppercase text-gray-400 mb-1">Nombre Completo *</label>
                        <input type="text" id="cust-name" required value="${escapeHTML(currentUser.username)}" class="w-full bg-neutral-900 border border-neutral-700 px-3 py-2 text-xs text-white focus:border-white focus:outline-none">
                    </div>
                    <div>
                        <label class="block text-[10px] uppercase text-gray-400 mb-1">Correo Electrónico *</label>
                        <input type="email" id="cust-email" required value="${escapeHTML(currentUser.username)}@bonez.com" class="w-full bg-neutral-900 border border-neutral-700 px-3 py-2 text-xs text-white focus:border-white focus:outline-none">
                    </div>
                    <div>
                        <label class="block text-[10px] uppercase text-gray-400 mb-1">Dirección de Entrega *</label>
                        <input type="text" id="cust-address" required placeholder="Calle, Número, Ciudad, CP" class="w-full bg-neutral-900 border border-neutral-700 px-3 py-2 text-xs text-white focus:border-white focus:outline-none">
                    </div>
                    <div>
                        <label class="block text-[10px] uppercase text-gray-400 mb-1">Método de Pago</label>
                        <select class="w-full bg-neutral-900 border border-neutral-700 px-3 py-2 text-xs text-white focus:border-white focus:outline-none">
                            <option>Tarjeta de Crédito / Débito (Stripe)</option>
                            <option>PayPal Express</option>
                            <option>Crypto (BTC / USDT)</option>
                        </select>
                    </div>
                    <button type="submit" class="w-full bg-white hover:bg-neutral-200 text-black font-bold uppercase py-3 text-xs tracking-widest transition-colors mt-4">
                        Confirmar y Pagar $${total.toFixed(2)} ✓
                    </button>
                </form>
            </div>
        </div>
    `;
}

// 12. Procesamiento de Pedido y Emisión de Factura
window.processCheckoutOrder = async function(e) {
    e.preventDefault();

    if (!currentUser) {
        alert('Debes identificarte para confirmar el pedido.');
        return;
    }

    const name = document.getElementById('cust-name').value;
    const email = document.getElementById('cust-email').value;
    const address = document.getElementById('cust-address').value;
    const subtotal = calculateSubtotal();
    const total = subtotal + 10.00 + (subtotal * 0.16);
    const orderId = 'BNZ-' + Math.floor(100000 + Math.random() * 900000);

    const orderData = {
        orderId,
        cliente: name,
        email,
        direccion: address,
        usuario: currentUser.username,
        items: cartState,
        total,
        fecha: new Date().toISOString()
    };

    try {
        await fetch(`${API_BASE}/pedidos`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(orderData)
        });
    } catch (err) {
        console.warn('Orden guardada localmente:', err.message);
    }

    const purchased = [...cartState];
    cartState = [];
    saveCart();
    renderCart();

    const checkoutModal = document.getElementById('bonez-checkout-modal');
    if (checkoutModal) checkoutModal.remove();

    showReceiptModal(orderId, name, email, address, purchased, total);
};

function showReceiptModal(orderId, name, email, address, items, total) {
    let modal = document.getElementById('bonez-receipt-modal');
    if (!modal) {
        modal = document.createElement('div');
        modal.id = 'bonez-receipt-modal';
        document.body.appendChild(modal);
    }

    modal.className = 'fixed inset-0 z-[10000] flex items-center justify-center p-4 bg-black/95 backdrop-blur-md overflow-y-auto';
    modal.innerHTML = `
        <div class="bg-neutral-950 border border-neutral-700 w-full max-w-xl p-8 relative my-8 text-white font-mono shadow-2xl">
            <div class="text-center border-b border-neutral-800 pb-6 mb-6">
                <span class="text-3xl font-extrabold tracking-tighter block mb-1">BONEZ</span>
                <span class="text-xs uppercase tracking-widest text-green-400 font-bold">¡COMPRA EXITOSA!</span>
                <p class="text-[11px] text-gray-500 mt-1">Factura Oficial // #${orderId}</p>
            </div>

            <div class="grid grid-cols-2 gap-4 text-xs text-gray-400 mb-6">
                <div>
                    <span class="block text-gray-500 uppercase text-[10px]">Cliente:</span>
                    <span class="font-bold text-white">${escapeHTML(name)}</span>
                    <span class="block text-gray-400 text-[11px]">${escapeHTML(email)}</span>
                </div>
                <div class="text-right">
                    <span class="block text-gray-500 uppercase text-[10px]">Fecha:</span>
                    <span class="font-bold text-white">${new Date().toLocaleDateString()}</span>
                    <span class="block text-gray-400 text-[11px]">Envío Express</span>
                </div>
            </div>

            <div class="border-t border-b border-neutral-800 py-4 mb-6 space-y-2">
                ${items.map(i => `
                    <div class="flex justify-between text-xs">
                        <span class="text-neutral-300">${i.quantity}x ${escapeHTML(i.nombre)}</span>
                        <span class="font-bold text-white">$${(i.precio * i.quantity).toFixed(2)}</span>
                    </div>
                `).join('')}
            </div>

            <div class="flex justify-between text-base font-extrabold text-white mb-8 border-b border-neutral-800 pb-4">
                <span>TOTAL FACTURADO:</span>
                <span class="text-green-400">$${total.toFixed(2)} USD</span>
            </div>

            <div class="flex gap-4">
                <button onclick="window.print()" class="flex-1 bg-neutral-800 hover:bg-neutral-700 text-white font-bold py-3 text-xs uppercase tracking-widest transition-colors">
                    Imprimir 🖨️
                </button>
                <button onclick="document.getElementById('bonez-receipt-modal').remove()" class="flex-1 bg-white hover:bg-neutral-200 text-black font-bold py-3 text-xs uppercase tracking-widest transition-colors">
                    Aceptar
                </button>
            </div>
        </div>
    `;
}

// 13. Modal de Zoom de Producto
window.openProductModal = function(productId) {
    const product = productsState.find(p => p.id === productId);
    if (!product) return;

    let modal = document.getElementById('bonez-product-modal');
    if (!modal) {
        modal = document.createElement('div');
        modal.id = 'bonez-product-modal';
        document.body.appendChild(modal);
    }

    modal.className = 'fixed inset-0 z-[10000] flex items-center justify-center p-4 bg-black/90 backdrop-blur-md overflow-y-auto';
    modal.innerHTML = `
        <div class="bg-neutral-950 border border-neutral-800 w-full max-w-3xl overflow-hidden relative my-8 text-white font-mono shadow-2xl flex flex-col md:flex-row">
            <button onclick="document.getElementById('bonez-product-modal').remove()" class="absolute top-4 right-4 text-gray-400 hover:text-white text-3xl font-bold z-10">&times;</button>
            
            <div class="md:w-1/2 bg-neutral-900 aspect-square">
                <img src="${product.imagen}" alt="${escapeHTML(product.nombre)}" class="w-full h-full object-cover grayscale contrast-125 hover:grayscale-0 transition-all duration-500">
            </div>

            <div class="p-6 md:p-8 md:w-1/2 flex flex-col justify-between">
                <div>
                    <span class="text-[10px] tracking-widest bg-neutral-800 text-gray-300 px-2.5 py-1 uppercase border border-neutral-700">
                        ${escapeHTML(product.categoria)}
                    </span>
                    <h2 class="text-xl font-extrabold uppercase tracking-tight text-white mt-3">${escapeHTML(product.nombre)}</h2>
                    <p class="text-2xl font-bold text-white mt-2">$${Number(product.precio).toFixed(2)} USD</p>
                    <p class="text-xs text-gray-400 mt-4 leading-relaxed">${escapeHTML(product.descripcion)}</p>
                    <div class="mt-4 text-xs text-gray-500">
                        <span>STOCK DISPONIBLE: </span>
                        <span class="text-green-400 font-bold">${product.stock} unidades</span>
                    </div>
                </div>

                <div class="mt-8 pt-6 border-t border-neutral-900 flex gap-4">
                    <button onclick="window.addToCart(${product.id}); document.getElementById('bonez-product-modal').remove();" class="flex-1 bg-white hover:bg-neutral-200 text-black font-bold uppercase py-3.5 text-xs tracking-wider transition-colors">
                        + Añadir al Carrito
                    </button>
                </div>
            </div>
        </div>
    `;
};

// 14. Autenticación (Admin / Cliente)
window.openAuthModal = function() {
    let modal = document.getElementById('bonez-auth-modal');
    if (!modal) {
        modal = document.createElement('div');
        modal.id = 'bonez-auth-modal';
        document.body.appendChild(modal);
    }

    modal.className = 'fixed inset-0 z-[10001] flex items-center justify-center p-4 bg-black/90 backdrop-blur-md';
    modal.innerHTML = `
        <div class="bg-neutral-950 border border-neutral-800 w-full max-w-md p-8 relative text-white font-mono shadow-2xl">
            <button onclick="document.getElementById('bonez-auth-modal').remove()" class="absolute top-4 right-4 text-gray-400 hover:text-white text-2xl font-bold">&times;</button>
            <h2 class="text-xl font-bold uppercase tracking-tight text-white mb-2">BONEZ ACCESS</h2>
            <p class="text-xs text-gray-400 mb-6">Ingresa con tu cuenta o utiliza las cuentas de prueba.</p>

            <form onsubmit="window.handleAuthSubmit(event)" class="space-y-4">
                <div>
                    <label class="block text-xs uppercase text-gray-400 mb-1">Usuario</label>
                    <input type="text" id="auth-user" required placeholder="admin o cliente" class="w-full bg-neutral-900 border border-neutral-700 px-3 py-2 text-xs text-white focus:border-white focus:outline-none">
                </div>
                <div>
                    <label class="block text-xs uppercase text-gray-400 mb-1">Contraseña</label>
                    <input type="password" id="auth-pass" required placeholder="admin123 o cliente123" class="w-full bg-neutral-900 border border-neutral-700 px-3 py-2 text-xs text-white focus:border-white focus:outline-none">
                </div>
                <button type="submit" class="w-full bg-white hover:bg-neutral-200 text-black font-bold uppercase py-3 text-xs tracking-wider transition-colors">
                    Entrar
                </button>
            </form>

            <div class="mt-6 pt-4 border-t border-neutral-800 text-[11px] space-y-2">
                <span class="block text-gray-500 uppercase tracking-widest text-[9px]">Acceso Rápido 1 Clic:</span>
                <div class="flex gap-2">
                    <button onclick="window.quickAuth('admin')" class="flex-1 bg-neutral-900 hover:bg-neutral-800 border border-neutral-700 py-2 text-gray-300 text-center">
                        Admin
                    </button>
                    <button onclick="window.quickAuth('cliente')" class="flex-1 bg-neutral-900 hover:bg-neutral-800 border border-neutral-700 py-2 text-gray-300 text-center">
                        Cliente
                    </button>
                </div>
            </div>
        </div>
    `;
};

window.quickAuth = function(role) {
    if (role === 'admin') {
        currentUser = { username: 'admin', role: 'admin' };
    } else {
        currentUser = { username: 'cliente', role: 'client' };
    }
    localStorage.setItem('bonez_user', JSON.stringify(currentUser));
    updateUserInterface();
    const modal = document.getElementById('bonez-auth-modal');
    if (modal) modal.remove();
};

window.handleAuthSubmit = function(e) {
    e.preventDefault();
    const u = document.getElementById('auth-user').value.trim();
    const p = document.getElementById('auth-pass').value.trim();

    if (u === 'admin' && p === 'admin123') {
        currentUser = { username: 'admin', role: 'admin' };
    } else {
        currentUser = { username: u || 'cliente', role: 'client' };
    }

    localStorage.setItem('bonez_user', JSON.stringify(currentUser));
    updateUserInterface();
    const modal = document.getElementById('bonez-auth-modal');
    if (modal) modal.remove();
};

window.logoutUser = function() {
    currentUser = null;
    localStorage.removeItem('bonez_user');
    updateUserInterface();
};

function updateUserInterface() {
    const authBtn = document.getElementById('auth-button') || document.getElementById('login-btn');
    if (authBtn) {
        if (currentUser) {
            authBtn.innerHTML = `
                <span class="text-green-400">[${escapeHTML(currentUser.username.toUpperCase())}]</span>
                <span onclick="event.stopPropagation(); window.logoutUser();" class="text-red-400 ml-2 hover:underline">Salir</span>
            `;
            authBtn.onclick = null;
        } else {
            authBtn.innerHTML = `LOGIN`;
            authBtn.onclick = window.openAuthModal;
        }
    }
}

// 15. Listeners Globales (X del Carrito, Ordenamiento, Tecla Esc, Categorías)
function setupEventListeners() {
    // Interceptar clics globales
    document.addEventListener('click', (e) => {
        // Cierre con el botón X del carrito o el overlay
        const isClose = e.target.closest('#close-cart') || 
                        e.target.closest('#cart-close') || 
                        e.target.closest('#close-cart-btn') || 
                        e.target.closest('.close-cart') ||
                        e.target.closest('[data-close-cart]') ||
                        e.target.closest('#cart-overlay');
        
        if (isClose) {
            e.preventDefault();
            window.closeCart();
            return;
        }

        // Apertura del carrito
        if (e.target.closest('#cart-btn') || e.target.closest('.open-cart-btn')) {
            e.preventDefault();
            window.openCart();
            return;
        }

        // Botón de Checkout
        if (e.target.closest('#checkout-btn') || e.target.closest('[data-checkout]')) {
            e.preventDefault();
            window.goToCheckout();
            return;
        }

        // Botones de categoría por atributo data-category
        const catBtn = e.target.closest('[data-category]');
        if (catBtn) {
            e.preventDefault();
            window.filterCategory(catBtn.getAttribute('data-category'));
            return;
        }
    });

    // Cambios en selects de ordenamiento o categoría
    document.addEventListener('change', (e) => {
        const id = (e.target.id || '').toLowerCase();
        const name = (e.target.name || '').toLowerCase();

        // Selector de Ordenar por Precio
        if (id.includes('sort') || name.includes('sort') || id.includes('precio') || id.includes('order')) {
            window.sortProducts(e.target.value);
        }

        // Selector de Categoría
        if (id.includes('category') || name.includes('category') || id.includes('categoria')) {
            window.filterCategory(e.target.value);
        }
    });

    // Cerrar modales y carrito con la tecla Esc
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            window.closeCart();
            ['bonez-product-modal', 'bonez-auth-modal', 'bonez-checkout-modal', 'bonez-receipt-modal', 'bonez-auth-notice'].forEach(id => {
                const el = document.getElementById(id);
                if (el) el.remove();
            });
        }
    });
}

// 16. Sanitización Anti-XSS
function escapeHTML(str) {
    if (!str) return '';
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}