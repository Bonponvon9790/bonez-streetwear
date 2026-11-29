/**
 * ==============================================================================
 * BONEZ STREETWEAR - STORE ENGINE (NATIVO & CORREGIDO)
 * ==============================================================================
 */

// 1. Catálogo Oficial BoneZ
const ORIGINAL_PRODUCTS = [
    { 
        id: 1, 
        nombre: "JEANS SLIM FIT", 
        categoria: "Pantalones", 
        precio: 39.99, 
        stock: 22, 
        imagen: "https://images.unsplash.com/photo-1541099649105-f69ad21f3246?auto=format&fit=crop&w=800&q=80", 
        subtitulo: "Azul oscuro", 
        descripcion: "Jeans slim fit de mezclilla pesada japonesa con corte ajustado moderno y detalles anatómicos discretos." 
    },
    { 
        id: 2, 
        nombre: "BONEZ SKULL HEAVYWEIGHT HOODIE", 
        categoria: "Sudaderas", 
        precio: 64.99, 
        stock: 17, 
        imagen: "https://images.unsplash.com/photo-1556905055-8f358a7a47b2?auto=format&fit=crop&w=800&q=80", 
        subtitulo: "Sudadera negra oversize 450GSM con serigrafía de calavera en espalda.", 
        descripcion: "Sudadera pesada de 450 GSM con serigrafía de alta densidad y calce oversize." 
    },
    { 
        id: 3, 
        nombre: "DEATH VALLEY ACID WASH HOODIE", 
        categoria: "Sudaderas", 
        precio: 69.99, 
        stock: 11, 
        imagen: "https://images.unsplash.com/photo-1509967419530-da38b4704bc6?auto=format&fit=crop&w=800&q=80", 
        subtitulo: "Hoodie corte skate desgastado con lavado ácido y bordado en pecho.", 
        descripcion: "Lavado ácido artesanal con textura suave y capucha doble forrada." 
    },
    { 
        id: 4, 
        nombre: "CYBER SKELETON ZIP-UP HOODIE", 
        categoria: "Sudaderas", 
        precio: 74.99, 
        stock: 10, 
        imagen: "https://images.unsplash.com/photo-1544441893-675973e31985?auto=format&fit=crop&w=800&q=80", 
        subtitulo: "Sudadera con cremallera completa, estampados reflectantes en mangas.", 
        descripcion: "Cremallera metálica reforzada y detalles reflectantes nocturnos." 
    },
    { 
        id: 5, 
        nombre: "RIBCAGE ANATOMICAL TEE", 
        categoria: "Camisetas", 
        precio: 34.99, 
        stock: 25, 
        imagen: "https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?auto=format&fit=crop&w=800&q=80", 
        subtitulo: "Camiseta negra 100% algodón peinado con radiografía torácica serigrafiada.", 
        descripcion: "Algodón peinado 240 GSM de máxima durabilidad y corte boxy." 
    },
    { 
        id: 6, 
        nombre: "SKELETON PEACE SIGN TEE", 
        categoria: "Camisetas", 
        precio: 32.50, 
        stock: 30, 
        imagen: "https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=800&q=80", 
        subtitulo: "Camiseta streetwear boxy fit con mano esquelética haciendo señal de paz.", 
        descripcion: "Estampado monocromático suave al tacto y cuello redondo ribeteado." 
    },
    { 
        id: 7, 
        nombre: "GRIM REAPER VINTAGE TEE", 
        categoria: "Camisetas", 
        precio: 36.00, 
        stock: 20, 
        imagen: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=800&q=80", 
        subtitulo: "Tee vintage con diseño gótico gastado y cuello acanalado reforzado.", 
        descripcion: "Tratamiento envejecido vintage y costuras reforzadas en hombros." 
    },
    { 
        id: 8, 
        nombre: "ETERNAL SPINE OVERSIZED TEE", 
        categoria: "Camisetas", 
        precio: 34.00, 
        stock: 15, 
        imagen: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=800&q=80", 
        subtitulo: "Playera con columna vertebral en la espalda y costuras reforzadas.", 
        descripcion: "Gráfico anatómico dorsal con tinta indeleble resistente a lavados." 
    },
    { 
        id: 9, 
        nombre: "RIBCAGE TACTICAL CARGO PANTS", 
        categoria: "Pantalones", 
        precio: 140.00, 
        stock: 22, 
        imagen: "https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?auto=format&fit=crop&w=800&q=80", 
        subtitulo: "Pantalón cargo técnico repelente al agua con 8 bolsillos funcionales.", 
        descripcion: "Tela ripstop impermeable con bolsillos tácticos y tiradores metálicos." 
    },
    { 
        id: 10, 
        nombre: "SKULL EMBROIDERED BEANIE", 
        categoria: "Accesorios", 
        precio: 35.00, 
        stock: 14, 
        imagen: "https://images.unsplash.com/photo-1576871337632-b9aef4c17ab9?auto=format&fit=crop&w=800&q=80", 
        subtitulo: "Gorro tejido en punto grueso con bordado de calavera 3D.", 
        descripcion: "Tejido acrílico térmico ultra suave de elasticidad adaptable." 
    },
    { 
        id: 11, 
        nombre: "CYBER SKELETON BALACLAVA", 
        categoria: "Accesorios", 
        precio: 45.00, 
        stock: 8, 
        imagen: "https://images.unsplash.com/photo-1509198397868-475647b2a1e5?auto=format&fit=crop&w=800&q=80", 
        subtitulo: "Pasamontañas técnico respirable con mandíbula reflectante a la luz.", 
        descripcion: "Material elástico transpirable con estampado reflectante en mandíbula." 
    },
    { 
        id: 12, 
        nombre: "FEMUR BONE INDUSTRIAL BELT", 
        categoria: "Accesorios", 
        precio: 40.00, 
        stock: 11, 
        imagen: "https://images.unsplash.com/photo-1512436991641-6745cdb1723f?auto=format&fit=crop&w=800&q=80", 
        subtitulo: "Cinturón de nylon militar de 150 cm con grabado láser de medidas.", 
        descripcion: "Hebilla de aleación de zinc de liberación rápida y nylon balístico." 
    }
];

// 2. Estado
let productsState = [...ORIGINAL_PRODUCTS];
let cartState = JSON.parse(localStorage.getItem('bonez_cart')) || [];
let currentUser = JSON.parse(localStorage.getItem('bonez_user')) || null;
let currentSearch = '';
let currentCategory = 'all';
let currentSort = 'default';

// 3. Inicialización
document.addEventListener('DOMContentLoaded', () => {
    updateCartUI();
    renderUserUI();
    applyFiltersAndRender();
    setupEventListeners();
});

// 4. Catálogo, Filtros y Búsqueda
window.filterCategory = function(cat) {
    currentCategory = cat || 'all';
    applyFiltersAndRender();
};

window.sortProducts = function(order) {
    currentSort = order || 'default';
    applyFiltersAndRender();
};

function applyFiltersAndRender() {
    let items = [...productsState];

    // Búsqueda
    if (currentSearch) {
        const q = currentSearch.toLowerCase();
        items = items.filter(p => 
            p.nombre.toLowerCase().includes(q) || 
            (p.subtitulo && p.subtitulo.toLowerCase().includes(q))
        );
    }

    // Categoría
    if (currentCategory && currentCategory !== 'all' && currentCategory !== 'todas las categorías' && currentCategory !== 'todas') {
        items = items.filter(p => p.categoria.toLowerCase() === currentCategory.toLowerCase());
    }

    // Ordenar por precio
    if (currentSort === 'asc' || currentSort === 'price-asc') {
        items.sort((a, b) => a.precio - b.precio);
    } else if (currentSort === 'desc' || currentSort === 'price-desc') {
        items.sort((a, b) => b.precio - a.precio);
    }

    renderCatalogGrid(items);
}

function renderCatalogGrid(items) {
    const grid = document.getElementById('products-grid') || 
                 document.getElementById('products-container') || 
                 document.getElementById('product-grid') || 
                 document.querySelector('main .grid');

    if (!grid) return;

    if (items.length === 0) {
        grid.innerHTML = `
            <div class="col-span-full text-center py-24 text-neutral-500 font-mono">
                <p class="text-xl font-bold uppercase text-white">No se encontraron piezas</p>
            </div>
        `;
        return;
    }

    grid.innerHTML = items.map(p => `
        <div class="bg-neutral-900/40 border border-neutral-800 rounded-xl overflow-hidden flex flex-col justify-between hover:border-neutral-700 transition-all duration-300">
            <!-- Imagen con badge superior izquierdo -->
            <div class="relative aspect-square bg-neutral-950 overflow-hidden cursor-pointer" onclick="window.openDetailModal(${p.id})">
                <span class="absolute top-2.5 left-2.5 z-10 bg-black/70 backdrop-blur-md text-white text-[10px] font-mono font-bold px-2 py-0.5 rounded tracking-wider border border-neutral-700/60 uppercase">
                    ${p.stock} PIEZAS DISPONIBLES
                </span>
                <img src="${p.imagen}" alt="${escapeHTML(p.nombre)}" class="w-full h-full object-cover hover:scale-105 transition-transform duration-500" loading="lazy">
            </div>

            <!-- Información -->
            <div class="p-4 flex flex-col justify-between flex-1">
                <div>
                    <h3 class="text-sm font-bold text-white uppercase tracking-tight line-clamp-1">${escapeHTML(p.nombre)}</h3>
                    <p class="text-[11px] text-neutral-400 mt-1 line-clamp-2 leading-relaxed">${escapeHTML(p.subtitulo || p.descripcion)}</p>
                </div>

                <!-- Footer: Precio + Botones 'Ver Detalle' y '+' -->
                <div class="mt-4 pt-3 border-t border-neutral-800/80 flex items-center justify-between">
                    <span class="text-sm font-bold text-white font-mono">$${Number(p.precio).toFixed(2)}</span>
                    <div class="flex items-center gap-1.5">
                        <button onclick="window.openDetailModal(${p.id})" class="text-[11px] font-bold text-neutral-300 hover:text-white bg-neutral-800 hover:bg-neutral-700 px-2.5 py-1.5 rounded transition-colors">
                            Ver Detalle
                        </button>
                        <button onclick="window.addToCart(${p.id})" class="text-sm font-bold text-black bg-white hover:bg-neutral-200 w-7 h-7 flex items-center justify-center rounded transition-colors">
                            +
                        </button>
                    </div>
                </div>
            </div>
        </div>
    `).join('');
}

// 5. Carrito de Compras (Icono SVG + Contador Flotante)
function calculateSubtotal() {
    return cartState.reduce((sum, item) => sum + (item.precio * item.quantity), 0);
}

window.addToCart = function(productId) {
    const product = productsState.find(p => p.id === productId);
    if (!product) return;

    const existing = cartState.find(i => i.id === productId);
    if (existing) {
        existing.quantity += 1;
    } else {
        cartState.push({
            id: product.id,
            nombre: product.nombre,
            precio: product.precio,
            imagen: product.imagen,
            subtitulo: product.subtitulo,
            quantity: 1
        });
    }

    saveCart();
    updateCartUI();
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
    updateCartUI();
};

window.removeFromCart = function(productId) {
    cartState = cartState.filter(i => i.id !== productId);
    saveCart();
    updateCartUI();
};

function saveCart() {
    localStorage.setItem('bonez_cart', JSON.stringify(cartState));
}

// ACTUALIZACIÓN ROBUSTA: Reconstruye el botón del carrito asegurando el icono SVG y el badge
function updateCartUI() {
    const totalCount = cartState.reduce((sum, item) => sum + item.quantity, 0);
    const subtotal = calculateSubtotal();

    // 1. Reconstruir el botón del carrito en el navbar (mantiene el ícono y coloca el badge)
    const cartButton = document.getElementById('cart-btn') || 
                       document.getElementById('open-cart-btn') || 
                       document.querySelector('header button[onclick*="Cart"], header a[onclick*="Cart"]') ||
                       document.querySelector('header button:has(svg)');

    if (cartButton) {
        cartButton.className = "relative p-2 bg-neutral-900 border border-neutral-800 rounded-lg text-white hover:border-neutral-700 transition-colors flex items-center justify-center";
        cartButton.innerHTML = `
            <svg class="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"></path>
            </svg>
            <span class="absolute -top-1.5 -right-1.5 bg-white text-black font-mono font-bold text-[10px] w-4 h-4 rounded-full flex items-center justify-center shadow">
                ${totalCount}
            </span>
        `;
    }

    // 2. Subtotal en el Drawer
    document.querySelectorAll('#cart-subtotal, #cart-total, #drawer-subtotal').forEach(el => {
        el.textContent = `$${subtotal.toFixed(2)}`;
    });

    // 3. Items del Drawer
    const container = document.getElementById('cart-items') || 
                      document.getElementById('cart-drawer-items') || 
                      document.querySelector('#cart-sidebar .overflow-y-auto') ||
                      document.querySelector('#cart-drawer .overflow-y-auto');

    if (!container) return;

    if (cartState.length === 0) {
        container.innerHTML = `
            <div class="h-64 flex flex-col items-center justify-center text-neutral-500 font-mono text-center p-6">
                <p class="text-sm font-bold uppercase text-white">Tu carrito está vacío</p>
                <p class="text-xs mt-1 text-neutral-500">Agrega prendas desde la tienda.</p>
            </div>
        `;
        return;
    }

    container.innerHTML = cartState.map(item => `
        <div class="flex gap-4 p-4 bg-neutral-950 border border-neutral-900 mb-3 items-center rounded-lg">
            <img src="${item.imagen}" alt="${escapeHTML(item.nombre)}" class="w-14 h-14 object-cover rounded bg-neutral-900">
            <div class="flex-1 min-w-0">
                <h4 class="text-xs font-bold text-white uppercase truncate font-mono">${escapeHTML(item.nombre)}</h4>
                <p class="text-xs text-neutral-400 font-mono mt-0.5">$${Number(item.precio).toFixed(2)} c/u</p>
                <div class="flex items-center gap-2 mt-2">
                    <button onclick="window.changeCartQuantity(${item.id}, -1)" class="w-6 h-6 bg-neutral-800 hover:bg-neutral-700 text-white font-mono flex items-center justify-center text-xs rounded">-</button>
                    <span class="font-mono text-xs text-white px-2 font-bold">${item.quantity}</span>
                    <button onclick="window.changeCartQuantity(${item.id}, 1)" class="w-6 h-6 bg-neutral-800 hover:bg-neutral-700 text-white font-mono flex items-center justify-center text-xs rounded">+</button>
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

// 6. Apertura y Cierre Inmediato del Carrito (X, Overlay, Tecla Esc)
function getDrawer() {
    return document.getElementById('cart-drawer') || 
           document.getElementById('cart-sidebar') || 
           document.querySelector('aside[id*="cart"]');
}

function getOverlay() {
    return document.getElementById('cart-overlay') || 
           document.getElementById('cart-backdrop') || 
           document.querySelector('.cart-overlay');
}

window.openCart = function() {
    const drawer = getDrawer();
    const overlay = getOverlay();
    if (drawer) {
        drawer.style.setProperty('transform', 'translateX(0%)', 'important');
        drawer.classList.remove('translate-x-full');
        drawer.classList.add('translate-x-0');
    }
    if (overlay) {
        overlay.style.setProperty('display', 'block', 'important');
        overlay.classList.remove('hidden', 'opacity-0');
    }
};

window.closeCart = function() {
    const drawer = getDrawer();
    const overlay = getOverlay();
    if (drawer) {
        drawer.style.setProperty('transform', 'translateX(100%)', 'important');
        drawer.classList.add('translate-x-full');
        drawer.classList.remove('translate-x-0');
    }
    if (overlay) {
        overlay.style.setProperty('display', 'none', 'important');
        overlay.classList.add('hidden', 'opacity-0');
    }
};

window.toggleCart = function(force) {
    if (force === true) window.openCart();
    else if (force === false) window.closeCart();
    else {
        const drawer = getDrawer();
        if (drawer && (drawer.classList.contains('translate-x-0') || drawer.style.transform === 'translateX(0%)')) {
            window.closeCart();
        } else {
            window.openCart();
        }
    }
};

// 7. Flujo de Pago y Navegación SPA
window.goToCheckout = function() {
    if (cartState.length === 0) {
        alert('Tu carrito está vacío. Agrega prendas antes de proceder.');
        return;
    }

    // Bloqueo estricto: Obligatorio tener sesión iniciada
    if (!currentUser) {
        window.closeCart();
        window.openAuthModal();
        return;
    }

    window.closeCart();
    window.showView('checkout');
};

window.showView = function(viewName) {
    const views = {
        'store': document.getElementById('view-store') || document.getElementById('view-catalog'),
        'checkout': document.getElementById('view-checkout'),
        'receipt': document.getElementById('view-receipt'),
        'orders': document.getElementById('view-orders') || document.getElementById('view-mis-pedidos')
    };

    let target = viewName.toLowerCase().replace('view-', '');
    if (target === 'catalog' || target === 'tienda') target = 'store';

    Object.keys(views).forEach(k => {
        if (views[k]) {
            views[k].classList.add('hidden');
            views[k].style.display = 'none';
        }
    });

    if (views[target]) {
        views[target].classList.remove('hidden');
        views[target].style.display = 'block';
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    if (target === 'checkout') renderCheckoutView();
    if (target === 'orders') renderOrdersView();
};

// 8. Render del Checkout (CONFIRMAR COMPRA)
function renderCheckoutView() {
    const subtotal = calculateSubtotal();
    const checkoutView = document.getElementById('view-checkout');
    if (!checkoutView) return;

    // Resumen de Artículos
    const itemsContainer = document.getElementById('checkout-items') || 
                           checkoutView.querySelector('.space-y-4') ||
                           checkoutView.querySelector('.bg-neutral-900\\/50');

    if (itemsContainer) {
        itemsContainer.innerHTML = cartState.map(i => `
            <div class="flex items-center justify-between p-3 bg-neutral-900/80 border border-neutral-800 rounded mb-2">
                <div class="flex items-center gap-3">
                    <img src="${i.imagen}" alt="${escapeHTML(i.nombre)}" class="w-12 h-12 object-cover rounded bg-neutral-950">
                    <div>
                        <h4 class="text-xs font-bold text-white uppercase tracking-tight">${escapeHTML(i.nombre)}</h4>
                        <span class="text-[11px] text-neutral-400 font-mono">${i.quantity} × $${Number(i.precio).toFixed(2)}</span>
                    </div>
                </div>
                <span class="text-sm font-bold text-white font-mono">$${(i.precio * i.quantity).toFixed(2)}</span>
            </div>
        `).join('');
    }

    // Resumen Financiero
    checkoutView.querySelectorAll('span').forEach(el => {
        if (el.textContent.trim() === 'Subtotal' && el.nextElementSibling) {
            el.nextElementSibling.textContent = `$${subtotal.toFixed(2)}`;
        }
        if (el.textContent.trim() === 'Total Final' && el.nextElementSibling) {
            el.nextElementSibling.textContent = `$${subtotal.toFixed(2)}`;
        }
    });
}

// 9. Confirmar Compra y Factura
window.confirmOrder = function() {
    if (cartState.length === 0) return;

    const subtotal = calculateSubtotal();
    const orderNum = 'B-' + Math.floor(10 + Math.random() * 90);
    const ordId = '#ORD-' + Math.floor(10 + Math.random() * 90);
    const today = new Date();
    const delivery = new Date();
    delivery.setDate(today.getDate() + 4);

    const newOrder = {
        id: ordId,
        orderNum: '#' + orderNum,
        cliente: currentUser ? currentUser.username : 'Goth Skater',
        metodo: 'CARD',
        fecha: today.toLocaleDateString(),
        fechaCompleta: today.toLocaleString(),
        entrega: delivery.toLocaleDateString(),
        items: [...cartState],
        total: subtotal
    };

    let orders = JSON.parse(localStorage.getItem('bonez_orders')) || [
        { id: "#ORD-10", fechaCompleta: "11/28/2026, 6:20:53 PM", total: 39.99 },
        { id: "#ORD-9",  fechaCompleta: "11/17/2026, 5:28:38 PM", total: 69.99 }
    ];
    orders.unshift(newOrder);
    localStorage.setItem('bonez_orders', JSON.stringify(orders));

    // Renderizar Recibo
    const receiptView = document.getElementById('view-receipt');
    if (receiptView) {
        receiptView.querySelectorAll('h3, span, div').forEach(el => {
            if (el.textContent.includes('#B-')) el.textContent = newOrder.orderNum;
            if (el.textContent.trim() === 'TOTAL PAGADO:' && el.nextElementSibling) {
                el.nextElementSibling.textContent = `$${newOrder.total.toFixed(2)}`;
            }
        });
    }

    cartState = [];
    saveCart();
    updateCartUI();

    window.showView('receipt');
};

// 10. Mis Pedidos
function renderOrdersView() {
    const container = document.getElementById('orders-list') || 
                      document.getElementById('mis-pedidos-list') || 
                      document.querySelector('#view-orders .space-y-3') ||
                      document.querySelector('#view-orders .space-y-4');

    if (!container) return;

    let orders = JSON.parse(localStorage.getItem('bonez_orders')) || [
        { id: "#ORD-10", fechaCompleta: "11/28/2026, 6:20:53 PM", total: 39.99 },
        { id: "#ORD-9",  fechaCompleta: "11/17/2026, 5:28:38 PM", total: 69.99 },
        { id: "#ORD-8",  fechaCompleta: "11/17/2026, 4:20:38 PM", total: 64.99 }
    ];

    container.innerHTML = orders.map(ord => `
        <div class="flex items-center justify-between p-5 bg-neutral-900/60 border border-neutral-800 rounded-lg">
            <div>
                <span class="text-xs font-bold text-neutral-400 font-mono block">${ord.id || ord.orderNum}</span>
                <span class="text-xs text-neutral-500 font-mono mt-0.5 block">${ord.fechaCompleta || ord.fecha}</span>
            </div>
            <div class="text-right">
                <span class="text-base font-bold text-white font-mono block">$${Number(ord.total).toFixed(2)}</span>
                <span class="text-[10px] text-green-400 font-bold font-mono tracking-wider uppercase">COMPLETADO ✓</span>
            </div>
        </div>
    `).join('');
}

// 11. Modal de Detalle / Zoom
window.openDetailModal = function(productId) {
    const product = productsState.find(p => p.id === productId);
    if (!product) return;

    let modal = document.getElementById('bonez-product-modal');
    if (!modal) {
        modal = document.createElement('div');
        modal.id = 'bonez-product-modal';
        document.body.appendChild(modal);
    }

    modal.style.cssText = 'position:fixed;inset:0;z-index:999999;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,0.85);backdrop-filter:blur(8px);padding:1rem;';
    modal.innerHTML = `
        <div class="bg-neutral-950 border border-neutral-800 w-full max-w-3xl rounded-xl overflow-hidden relative text-white font-mono shadow-2xl flex flex-col md:flex-row">
            <button onclick="document.getElementById('bonez-product-modal').remove()" class="absolute top-4 right-4 text-gray-400 hover:text-white text-3xl font-bold z-10">&times;</button>
            <div class="md:w-1/2 bg-neutral-900 aspect-square">
                <img src="${product.imagen}" alt="${escapeHTML(product.nombre)}" class="w-full h-full object-cover">
            </div>
            <div class="p-6 md:p-8 md:w-1/2 flex flex-col justify-between">
                <div>
                    <span class="text-[10px] tracking-widest bg-neutral-800 text-neutral-300 px-2.5 py-1 rounded uppercase border border-neutral-700">
                        ${escapeHTML(product.categoria)}
                    </span>
                    <h2 class="text-xl font-extrabold uppercase tracking-tight text-white mt-3">${escapeHTML(product.nombre)}</h2>
                    <p class="text-2xl font-bold text-white mt-2 font-mono">$${Number(product.precio).toFixed(2)}</p>
                    <p class="text-xs text-neutral-400 mt-4 leading-relaxed">${escapeHTML(product.descripcion)}</p>
                    <p class="text-xs text-green-400 mt-2 font-bold">${product.stock} PIEZAS DISPONIBLES</p>
                </div>
                <div class="mt-8 pt-6 border-t border-neutral-900">
                    <button onclick="window.addToCart(${product.id}); document.getElementById('bonez-product-modal').remove();" class="w-full bg-white hover:bg-neutral-200 text-black font-bold uppercase py-3.5 text-xs tracking-wider rounded transition-colors">
                        + Añadir al Carrito
                    </button>
                </div>
            </div>
        </div>
    `;
};

// 12. Autenticación (Botón INGRESAR / Badge Goth Skater)
function renderUserUI() {
    const ordersNav = Array.from(document.querySelectorAll('nav a, header a')).find(a => 
        (a.textContent || '').trim().toLowerCase() === 'mis pedidos'
    );

    // Buscar contenedor o botón de auth en el Header
    let authArea = document.getElementById('user-profile-badge') || 
                   document.getElementById('login-btn') || 
                   document.getElementById('auth-button') ||
                   Array.from(document.querySelectorAll('header button, header a')).find(b => {
                       const t = (b.textContent || '').trim().toUpperCase();
                       return t === 'INGRESAR' || t.includes('CLIENTE') || t.includes('ADMIN');
                   });

    if (currentUser) {
        if (ordersNav) {
            ordersNav.classList.remove('hidden');
            ordersNav.style.display = 'inline-block';
        }
        if (authArea) {
            authArea.outerHTML = `
                <div id="user-profile-badge" class="flex items-center gap-2 bg-neutral-900 border border-neutral-800 px-3 py-1.5 rounded cursor-pointer hover:border-neutral-700 transition-colors" onclick="window.logoutUser()" title="Clic para cerrar sesión">
                    <span class="text-xs font-bold text-white uppercase font-mono">${escapeHTML(currentUser.username)}</span>
                    <span class="text-[9px] bg-neutral-800 text-neutral-300 px-1.5 py-0.5 rounded uppercase font-mono font-bold">${currentUser.role.toUpperCase()}</span>
                    <span class="w-1.5 h-3 bg-yellow-500 rounded-sm ml-0.5"></span>
                </div>
            `;
        }
    } else {
        if (ordersNav) {
            ordersNav.classList.add('hidden');
            ordersNav.style.display = 'none';
        }
        if (authArea && authArea.id === 'user-profile-badge') {
            authArea.outerHTML = `
                <button id="login-btn" onclick="window.openAuthModal()" class="bg-white hover:bg-neutral-200 text-black font-mono font-bold text-xs uppercase px-4 py-2 rounded transition-colors">
                    INGRESAR
                </button>
            `;
        }
    }
}

window.openAuthModal = function() {
    let modal = document.getElementById('bonez-auth-modal');
    if (!modal) {
        modal = document.createElement('div');
        modal.id = 'bonez-auth-modal';
        document.body.appendChild(modal);
    }

    modal.style.cssText = 'position:fixed;inset:0;z-index:999999;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,0.85);backdrop-filter:blur(8px);padding:1rem;';
    modal.innerHTML = `
        <div class="bg-neutral-900 border border-neutral-800 w-full max-w-md p-6 rounded-xl relative text-white font-sans shadow-2xl">
            <button onclick="document.getElementById('bonez-auth-modal').remove()" class="absolute top-4 right-4 text-gray-400 hover:text-white text-2xl font-bold">&times;</button>
            
            <div class="flex border-b border-neutral-800 mb-6">
                <button type="button" class="flex-1 py-2 text-center text-xs font-bold uppercase tracking-wider text-white border-b-2 border-white">INICIAR SESIÓN</button>
                <button type="button" class="flex-1 py-2 text-center text-xs font-bold uppercase tracking-wider text-neutral-500">REGISTRARSE</button>
            </div>

            <form onsubmit="window.handleLoginSubmit(event)" class="space-y-4">
                <div>
                    <label class="block text-[10px] font-bold uppercase tracking-wider text-neutral-400 mb-1">CORREO ELECTRÓNICO</label>
                    <input type="email" id="auth-email-input" value="cliente@bonez.com" required class="w-full bg-neutral-950 border border-neutral-800 rounded px-3 py-2 text-xs text-white focus:outline-none focus:border-neutral-600">
                </div>
                <div>
                    <label class="block text-[10px] font-bold uppercase tracking-wider text-neutral-400 mb-1">CONTRASEÑA</label>
                    <input type="password" id="auth-pass-input" value="••••••••••" required class="w-full bg-neutral-950 border border-neutral-800 rounded px-3 py-2 text-xs text-white focus:outline-none focus:border-neutral-600">
                </div>
                <button type="submit" class="w-full bg-white hover:bg-neutral-200 text-black font-bold uppercase py-2.5 text-xs rounded tracking-wider transition-colors">
                    ENTRAR
                </button>
            </form>

            <div class="mt-6 pt-4 border-t border-neutral-800 text-center">
                <span class="block text-[10px] font-bold uppercase tracking-wider text-neutral-400 mb-3">CUENTAS DE PRUEBA:</span>
                <div class="flex gap-2">
                    <button type="button" onclick="window.loginAs('Admin', 'ADMIN')" class="flex-1 bg-neutral-950 hover:bg-neutral-800 border border-neutral-800 rounded py-2 text-xs text-neutral-300 font-bold transition-colors">
                        🔑 Admin
                    </button>
                    <button type="button" onclick="window.loginAs('Goth Skater', 'CLIENTE')" class="flex-1 bg-neutral-950 hover:bg-neutral-800 border-2 border-yellow-500 rounded py-2 text-xs text-white font-bold transition-colors">
                        👤 Cliente
                    </button>
                </div>
            </div>
        </div>
    `;
};

window.handleLoginSubmit = function(e) {
    e.preventDefault();
    const email = (document.getElementById('auth-email-input').value || '').toLowerCase();
    if (email.includes('admin')) {
        window.loginAs('Admin', 'ADMIN');
    } else {
        window.loginAs('Goth Skater', 'CLIENTE');
    }
};

window.loginAs = function(username, role) {
    currentUser = { username: username, role: role };
    localStorage.setItem('bonez_user', JSON.stringify(currentUser));
    renderUserUI();
    const modal = document.getElementById('bonez-auth-modal');
    if (modal) modal.remove();
};

window.logoutUser = function() {
    currentUser = null;
    localStorage.removeItem('bonez_user');
    window.location.reload();
};

// 13. Event Listeners (Cierre X, Filtros, Selects)
function setupEventListeners() {
    document.addEventListener('click', (e) => {
        const drawer = getDrawer();

        // 1. Cierre del Carrito con botón 'X' o fondo oscuro
        const isClose = e.target.closest('#close-cart, #close-cart-btn, #cart-close, .close-cart, [data-close-cart], #cart-overlay, #cart-backdrop');
        if (isClose) {
            e.preventDefault();
            window.closeCart();
            return;
        }

        // Clic en cualquier botón dentro del drawer que tenga una X o SVG
        if (drawer && drawer.contains(e.target)) {
            const btn = e.target.closest('button');
            if (btn) {
                const txt = (btn.innerText || '').trim();
                if (txt === '×' || txt === '✕' || txt.toLowerCase() === 'x' || (!txt && btn.querySelector('svg'))) {
                    if (!btn.textContent.includes('+') && !btn.textContent.includes('-') && !btn.textContent.includes('Eliminar')) {
                        e.preventDefault();
                        window.closeCart();
                        return;
                    }
                }
            }
        }

        // 2. Abrir Carrito
        if (e.target.closest('#cart-btn, #cart-toggle-btn, .open-cart-btn, [onclick*="toggleCart"]')) {
            e.preventDefault();
            window.toggleCart();
            return;
        }

        // 3. Botón INGRESAR
        const btnLogin = e.target.closest('button, a');
        if (btnLogin && (btnLogin.textContent || '').trim().toUpperCase() === 'INGRESAR') {
            e.preventDefault();
            window.openAuthModal();
            return;
        }

        // 4. Botón Pagar en el Carrito
        if (e.target.closest('#checkout-btn, #cart-checkout-btn, [onclick*="goToCheckout"]')) {
            e.preventDefault();
            window.goToCheckout();
            return;
        }

        // 5. Botón Confirmar Compra
        if (e.target.closest('#btn-confirm-order, [onclick*="confirmOrder"]') || (e.target.tagName === 'BUTTON' && (e.target.innerText || '').includes('CONFIRMAR COMPRA'))) {
            e.preventDefault();
            window.confirmOrder();
            return;
        }

        // 6. Enlaces de Navegación del Header
        const link = e.target.closest('a, button');
        if (link) {
            const txt = (link.textContent || '').trim().toLowerCase();
            if (txt === 'tienda' || txt === 'volver a la tienda' || txt.includes('volver a la tienda')) {
                e.preventDefault();
                window.showView('store');
                return;
            }
            if (txt === 'mis pedidos') {
                e.preventDefault();
                window.showView('orders');
                return;
            }
            if (txt.includes('imprimir recibo')) {
                e.preventDefault();
                window.print();
                return;
            }
        }
    });

    // Barra de Búsqueda
    const searchInput = document.querySelector('input[placeholder*="Buscar"]');
    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            currentSearch = e.target.value.trim();
            applyFiltersAndRender();
        });
    }

    // Selectores de Categoría y Ordenar
    document.querySelectorAll('select').forEach(select => {
        select.addEventListener('change', (e) => {
            const val = e.target.value.toLowerCase();
            if (val.includes('destacados') || val.includes('menor') || val.includes('mayor') || val.includes('precio')) {
                if (val.includes('menor')) currentSort = 'asc';
                else if (val.includes('mayor')) currentSort = 'desc';
                else currentSort = 'default';
                applyFiltersAndRender();
            } else {
                currentCategory = (val === 'todas las categorías' || val === 'todas') ? 'all' : val;
                applyFiltersAndRender();
            }
        });
    });

    // Tecla Esc para cerrar modales y carrito
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            window.closeCart();
            const pMod = document.getElementById('bonez-product-modal');
            if (pMod) pMod.remove();
            const aMod = document.getElementById('bonez-auth-modal');
            if (aMod) aMod.remove();
        }
    });
}

// 14. Helper Anti-XSS
function escapeHTML(str) {
    if (!str) return '';
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}