/**
 * ==============================================================================
 * BONEZ STREETWEAR - STORE ENGINE (NATIVO & RESILIENTE)
 * Vistas: Catálogo, Modal Zoom, Carrito Reactivo, Checkout Nativo, Factura y Mis Pedidos
 * ==============================================================================
 */

// 1. Endpoint API
const API_BASE = (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')
    ? 'http://localhost:3000/api'
    : 'https://bonez-streetwear.onrender.com/api';

// 2. Catálogo Oficial BoneZ
const CATALOG_PRODUCTS = [
    { id: 1, nombre: "BoneZ Heavyweight Hoodie 'Anatomy'", categoria: "Hoodies", precio: 120.00, stock: 15, imagen: "https://images.unsplash.com/photo-1556905055-8f358a7a47b2?auto=format&fit=crop&w=800&q=80", descripcion: "Hoodie de 500 GSM con serigrafía anatómica de alta densidad y acabado vintage lavado." },
    { id: 2, nombre: "Oversized Acid Wash Tee 'Spine'", categoria: "T-Shirts", precio: 55.00, stock: 25, imagen: "https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?auto=format&fit=crop&w=800&q=80", descripcion: "Camiseta oversized con estampado dorsal de columna vertebral anatómica y algodón pesado." },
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

// 3. Estado
let productsState = [...CATALOG_PRODUCTS];
let cartState = JSON.parse(localStorage.getItem('bonez_cart')) || [];
let currentUser = JSON.parse(localStorage.getItem('bonez_user')) || null;
let currentCategory = 'all';
let currentSort = 'default';

// 4. Inicialización
document.addEventListener('DOMContentLoaded', () => {
    init();
    setupListeners();
});

async function init() {
    updateCartUI();
    renderUserUI();
    applyFilters();
    await loadProductsFromAPI();
}

// 5. Carga de productos desde backend
async function loadProductsFromAPI() {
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
                applyFilters();
            }
        }
    } catch (e) {
        console.warn('[BoneZ] Conectado en modo resiliente con catálogo local.');
    }
}

// 6. Navegación entre Vistas Nativas SPA
window.showView = function(viewName) {
    const views = {
        'catalog': document.getElementById('view-catalog') || document.getElementById('view-store') || document.getElementById('catalog-view'),
        'checkout': document.getElementById('view-checkout') || document.getElementById('checkout-view'),
        'receipt': document.getElementById('view-receipt') || document.getElementById('receipt-view'),
        'orders': document.getElementById('view-orders') || document.getElementById('orders-view') || document.getElementById('view-mis-pedidos')
    };

    // Ocultar vistas
    Object.keys(views).forEach(k => {
        if (views[k]) {
            views[k].classList.add('hidden');
            views[k].style.display = 'none';
        }
    });

    // Mostrar vista destino
    const target = views[viewName];
    if (target) {
        target.classList.remove('hidden');
        target.style.display = 'block';
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    if (viewName === 'checkout') renderCheckoutView();
    if (viewName === 'orders') renderOrdersView();
};

window.navigate = window.showView;

// 7. Filtros de Categoría y Ordenamiento por Precio
window.filterCategory = function(cat) {
    currentCategory = cat || 'all';

    // Resaltar botón activo
    document.querySelectorAll('[data-category], .category-btn, button[onclick*="filterCategory"]').forEach(btn => {
        const bCat = btn.getAttribute('data-category') || btn.innerText.trim();
        const active = (bCat.toLowerCase() === currentCategory.toLowerCase()) || 
                       (currentCategory === 'all' && (bCat.toLowerCase() === 'todos' || bCat.toLowerCase() === 'all'));
        if (active) {
            btn.classList.add('bg-white', 'text-black');
            btn.classList.remove('text-neutral-400');
        } else {
            btn.classList.remove('bg-white', 'text-black');
            btn.classList.add('text-neutral-400');
        }
    });

    applyFilters();
};

window.sortProducts = function(order) {
    currentSort = order || 'default';
    applyFilters();
};

function applyFilters() {
    let items = [...productsState];

    // Filtro por categoría
    if (currentCategory && currentCategory.toLowerCase() !== 'all' && currentCategory.toLowerCase() !== 'todos') {
        const target = currentCategory.toLowerCase().trim();
        items = items.filter(p => {
            const c = (p.categoria || '').toLowerCase().trim();
            return c === target || c.includes(target) || target.includes(c);
        });
    }

    // Ordenamiento por precio
    const sortVal = (currentSort || '').toLowerCase();
    if (sortVal.includes('asc') || sortVal.includes('low') || sortVal.includes('menor')) {
        items.sort((a, b) => parseFloat(a.precio) - parseFloat(b.precio));
    } else if (sortVal.includes('desc') || sortVal.includes('high') || sortVal.includes('mayor')) {
        items.sort((a, b) => parseFloat(b.precio) - parseFloat(a.precio));
    }

    renderCatalogGrid(items);
}

// 8. Render del Catálogo
function renderCatalogGrid(items) {
    const grid = document.getElementById('products-grid') || 
                 document.getElementById('products-container') || 
                 document.getElementById('product-grid') || 
                 document.querySelector('main .grid');

    if (!grid) return;

    if (items.length === 0) {
        grid.innerHTML = `
            <div class="col-span-full text-center py-24 text-neutral-500 font-mono">
                <p class="text-xl font-bold uppercase text-white">No hay prendas disponibles en esta categoría</p>
                <button onclick="window.filterCategory('all')" class="mt-4 px-4 py-2 border border-neutral-700 text-xs text-white uppercase hover:bg-white hover:text-black transition-colors">
                    Ver Todas las Prendas
                </button>
            </div>
        `;
        return;
    }

    grid.innerHTML = items.map(p => `
        <div class="group bg-neutral-950 border border-neutral-800 hover:border-white transition-all duration-300 flex flex-col justify-between overflow-hidden">
            <div class="relative overflow-hidden cursor-pointer aspect-square bg-neutral-900" onclick="window.openZoomModal(${p.id})">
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
                    <h3 class="text-base font-bold text-white uppercase tracking-tight group-hover:text-neutral-300 cursor-pointer line-clamp-1" onclick="window.openZoomModal(${p.id})">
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

// 9. Lógica del Carrito y Actualización de Contadores (Badge del Header)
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
            precio: parseFloat(product.precio),
            imagen: product.imagen,
            categoria: product.categoria,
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

function calculateSubtotal() {
    return cartState.reduce((sum, item) => sum + (parseFloat(item.precio || 0) * parseInt(item.quantity || 1, 10)), 0);
}

function updateCartUI() {
    const totalCount = cartState.reduce((sum, item) => sum + (parseInt(item.quantity, 10) || 1), 0);
    const subtotal = calculateSubtotal();

    // Actualizar el número del carrito en el navbar (Badge)
    const badgeSelectors = [
        '#cart-count', '#cart-badge', '#cart-counter', '#cart-qty', '#cart-total-badge',
        '.cart-count', '.cart-badge', '[data-cart-count]'
    ];
    document.querySelectorAll(badgeSelectors.join(', ')).forEach(badge => {
        badge.textContent = totalCount;
    });

    // Detectar badge span dentro del botón del carrito en el header
    document.querySelectorAll('header button, header a').forEach(btn => {
        if (btn.querySelector('svg') || btn.id.includes('cart') || (btn.getAttribute('onclick') || '').includes('Cart')) {
            const spanBadge = btn.querySelector('span');
            if (spanBadge) spanBadge.textContent = totalCount;
        }
    });

    // Subtotal en el Drawer
    document.querySelectorAll('#cart-subtotal, #cart-total, #drawer-subtotal, #cart-total-price, [data-cart-total]').forEach(el => {
        el.textContent = `$${subtotal.toFixed(2)}`;
    });

    // Items en el Drawer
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

// 10. Apertura y Cierre Inmediato del Carrito (X, Overlay, Tecla Esc)
function getDrawer() {
    return document.getElementById('cart-drawer') || 
           document.getElementById('cart-sidebar') || 
           document.querySelector('aside[id*="cart"]') ||
           document.querySelector('div[id*="cart"]');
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
        drawer.classList.remove('translate-x-full');
        drawer.classList.add('translate-x-0');
        drawer.style.setProperty('transform', 'translateX(0%)', 'important');
    }
    if (overlay) {
        overlay.classList.remove('hidden', 'opacity-0');
        overlay.classList.add('opacity-100');
        overlay.style.setProperty('display', 'block', 'important');
    }
};

window.closeCart = function() {
    const drawer = getDrawer();
    const overlay = getOverlay();

    if (drawer) {
        drawer.classList.add('translate-x-full');
        drawer.classList.remove('translate-x-0');
        drawer.style.setProperty('transform', 'translateX(100%)', 'important');
    }
    if (overlay) {
        overlay.classList.add('hidden', 'opacity-0');
        overlay.classList.remove('opacity-100');
        overlay.style.setProperty('display', 'none', 'important');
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

window.toggleCartSidebar = window.toggleCart;
window.toggleCartDrawer = window.toggleCart;

// 11. Validación de Autenticación para Pagar
window.goToCheckout = function() {
    if (cartState.length === 0) {
        alert('Tu carrito está vacío. Agrega prendas antes de proceder.');
        return;
    }

    // Validación estricta: NO dejar comprar sin cuenta
    if (!currentUser) {
        window.closeCart();
        alert('Debes identificarte con tu cuenta de cliente o administrador para finalizar la compra.');
        window.openAuthModal();
        return;
    }

    // Redirigir a vista nativa de CONFIRMAR COMPRA
    window.closeCart();
    window.showView('checkout');
};

// 12. Renderizado de tu Vista Nativa de Checkout (CONFIRMAR COMPRA)
function renderCheckoutView() {
    const subtotal = calculateSubtotal();
    const finalTotal = subtotal;

    // 1. Contenedor de Artículos en "1. RESUMEN DE ARTÍCULOS"
    const headings = Array.from(document.querySelectorAll('#view-checkout h1, #view-checkout h2, #view-checkout h3, #view-checkout h4, #view-checkout div'));
    const artHeading = headings.find(h => h.textContent.includes('RESUMEN DE ARTÍCULOS'));
    
    let articlesContainer = document.getElementById('checkout-items') || 
                            document.getElementById('checkout-cart-items') ||
                            document.getElementById('checkout-items-list');

    if (!articlesContainer && artHeading) {
        const card = artHeading.closest('div');
        if (card) {
            articlesContainer = card.querySelector('.space-y-4, .space-y-3, .space-y-2') || card.querySelector('div:last-child');
        }
    }

    if (articlesContainer) {
        if (cartState.length === 0) {
            articlesContainer.innerHTML = `
                <div class="py-6 text-center text-neutral-500 font-mono text-xs">
                    No hay prendas seleccionadas.
                </div>
            `;
        } else {
            articlesContainer.innerHTML = cartState.map(i => `
                <div class="flex items-center justify-between p-3 bg-neutral-900/80 border border-neutral-800 rounded mb-2">
                    <div class="flex items-center gap-3">
                        <img src="${i.imagen}" alt="${escapeHTML(i.nombre)}" class="w-12 h-12 object-cover rounded bg-neutral-950 border border-neutral-800">
                        <div>
                            <h4 class="text-xs font-bold text-white uppercase tracking-tight font-mono">${escapeHTML(i.nombre)}</h4>
                            <span class="text-[11px] text-neutral-400 font-mono">${i.quantity} × $${Number(i.precio).toFixed(2)}</span>
                        </div>
                    </div>
                    <span class="text-sm font-bold text-white font-mono">$${(i.precio * i.quantity).toFixed(2)}</span>
                </div>
            `).join('');
        }
    }

    // 2. Resumen Financiero: Subtotal y Total Final
    const elements = Array.from(document.querySelectorAll('#view-checkout span, #view-checkout div'));
    elements.forEach(el => {
        const txt = el.textContent.trim();
        if (txt === 'Subtotal') {
            const next = el.nextElementSibling || el.parentElement.querySelector('span:last-child');
            if (next && next !== el) next.textContent = `$${subtotal.toFixed(2)}`;
        }
        if (txt === 'Total Final') {
            const next = el.nextElementSibling || el.parentElement.querySelector('span:last-child');
            if (next && next !== el) next.textContent = `$${finalTotal.toFixed(2)}`;
        }
    });

    const explicitSub = document.getElementById('checkout-subtotal');
    if (explicitSub) explicitSub.textContent = `$${subtotal.toFixed(2)}`;
    const explicitTot = document.getElementById('checkout-total') || document.getElementById('checkout-final-total');
    if (explicitTot) explicitTot.textContent = `$${finalTotal.toFixed(2)}`;
}

// 13. Confirmar Pedido y Pasar a Factura Oficial (#view-receipt)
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

    // Guardar en pedidos
    let orders = JSON.parse(localStorage.getItem('bonez_orders')) || getSeedOrders();
    orders.unshift(newOrder);
    localStorage.setItem('bonez_orders', JSON.stringify(orders));

    // Renderizar datos en la vista de Recibo
    renderReceiptView(newOrder);

    // Vaciar Carrito
    cartState = [];
    saveCart();
    updateCartUI();

    // Mostrar Comprobante Oficial
    window.showView('receipt');
};

function renderReceiptView(order) {
    // Número de Pedido
    document.querySelectorAll('#receipt-order-id, #view-receipt h3, #view-receipt span').forEach(el => {
        if (el.textContent.includes('#B-') || el.id === 'receipt-order-id') {
            el.textContent = order.orderNum;
        }
    });

    // Datos: Fecha | Cliente | Tarjeta | Entrega
    const infoContainer = document.querySelector('#view-receipt .grid-cols-4') || document.querySelector('#view-receipt .flex.justify-between');
    if (infoContainer) {
        infoContainer.innerHTML = `
            <div class="text-xs text-neutral-400 font-mono">${order.fecha}</div>
            <div class="text-xs text-white font-bold font-mono">${escapeHTML(order.cliente)}</div>
            <div class="text-xs text-neutral-400 font-mono">${order.metodo}</div>
            <div class="text-xs text-cyan-400 font-mono">${order.entrega}</div>
        `;
    }

    // Items
    const itemsContainer = document.querySelector('#receipt-items') || document.querySelector('#view-receipt .border-t.border-b');
    if (itemsContainer) {
        itemsContainer.innerHTML = order.items.map(i => `
            <div class="flex justify-between text-xs py-2 text-neutral-300 font-mono">
                <span>${escapeHTML(i.nombre)} × ${i.quantity}</span>
                <span class="text-white font-bold">$${(i.precio * i.quantity).toFixed(2)}</span>
            </div>
        `).join('');
    }

    // Total Pagado
    document.querySelectorAll('#receipt-total, #view-receipt span').forEach(el => {
        if (el.previousElementSibling && el.previousElementSibling.textContent.includes('TOTAL PAGADO')) {
            el.textContent = `$${order.total.toFixed(2)}`;
        }
    });
}

// 14. Renderizado de "Mis Pedidos"
function renderOrdersView() {
    const container = document.getElementById('orders-list') || 
                      document.getElementById('mis-pedidos-list') || 
                      document.querySelector('#view-orders .space-y-3') ||
                      document.querySelector('#view-orders .space-y-4');

    if (!container) return;

    let orders = JSON.parse(localStorage.getItem('bonez_orders')) || getSeedOrders();

    container.innerHTML = orders.map(ord => `
        <div class="flex items-center justify-between p-5 bg-neutral-900/60 border border-neutral-800 rounded-lg hover:border-neutral-700 transition-colors">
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

function getSeedOrders() {
    return [
        { id: "#ORD-10", fechaCompleta: "11/28/2026, 6:20:53 PM", total: 39.99 },
        { id: "#ORD-9",  fechaCompleta: "11/17/2026, 5:28:38 PM", total: 69.99 },
        { id: "#ORD-8",  fechaCompleta: "11/17/2026, 4:20:38 PM", total: 64.99 },
        { id: "#ORD-7",  fechaCompleta: "11/16/2026, 8:26:00 PM", total: 39.99 },
        { id: "#ORD-6",  fechaCompleta: "11/16/2026, 8:18:10 PM", total: 89.98 },
        { id: "#ORD-5",  fechaCompleta: "11/16/2026, 8:06:17 PM", total: 79.98 }
    ];
}

// 15. Modal de Zoom de Producto
window.openZoomModal = function(productId) {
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
                    <p class="text-xs text-neutral-400 mt-4 leading-relaxed">${escapeHTML(product.descripcion)}</p>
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

// 16. Sistema de Autenticación (Botón INGRESAR, Admin y Cliente)
function renderUserUI() {
    const authBtn = Array.from(document.querySelectorAll('header button, header a')).find(b => {
        const t = b.textContent.trim().toUpperCase();
        return t === 'INGRESAR' || t.includes('CLIENTE') || t.includes('ADMIN');
    }) || document.getElementById('login-btn') || document.getElementById('auth-button');

    const ordersNav = Array.from(document.querySelectorAll('nav a, header a')).find(a => 
        a.textContent.trim().toLowerCase() === 'mis pedidos'
    );

    if (currentUser) {
        // Mostrar Mis Pedidos
        if (ordersNav) {
            ordersNav.classList.remove('hidden');
            ordersNav.style.display = 'inline-block';
        }

        // Mostrar Badge de Usuario (Goth Skater [CLIENTE])
        if (authBtn) {
            authBtn.outerHTML = `
                <div id="user-profile-badge" class="flex items-center gap-2 bg-neutral-900 border border-neutral-800 px-3 py-1.5 rounded cursor-pointer" onclick="window.logoutUser()">
                    <span class="text-xs font-bold text-white uppercase font-mono">${escapeHTML(currentUser.username)}</span>
                    <span class="text-[9px] bg-neutral-800 text-neutral-300 px-1.5 py-0.5 rounded uppercase font-mono font-bold">${currentUser.role.toUpperCase()}</span>
                    <span class="w-1.5 h-3 bg-yellow-500 rounded-sm ml-1" title="Clic para salir"></span>
                </div>
            `;
        }
    } else {
        // Ocultar Mis Pedidos
        if (ordersNav) {
            ordersNav.classList.add('hidden');
            ordersNav.style.display = 'none';
        }

        // Restaurar botón INGRESAR si existía un profile badge
        const badge = document.getElementById('user-profile-badge');
        if (badge) {
            badge.outerHTML = `
                <button onclick="window.openAuthModal()" class="bg-white hover:bg-neutral-200 text-black font-mono font-bold text-xs uppercase px-4 py-2 rounded transition-colors">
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

    modal.className = 'fixed inset-0 z-[10001] flex items-center justify-center p-4 bg-black/90 backdrop-blur-md';
    modal.innerHTML = `
        <div class="bg-neutral-950 border border-neutral-800 w-full max-w-md p-8 relative text-white font-mono shadow-2xl">
            <button onclick="document.getElementById('bonez-auth-modal').remove()" class="absolute top-4 right-4 text-gray-400 hover:text-white text-2xl font-bold">&times;</button>
            <h2 class="text-xl font-bold uppercase tracking-tight text-white mb-2">BONEZ ACCESS</h2>
            <p class="text-xs text-neutral-400 mb-6">Selecciona una cuenta para identificarte y procesar tus compras:</p>

            <div class="space-y-3">
                <button onclick="window.loginAs('Goth Skater', 'client')" class="w-full bg-white hover:bg-neutral-200 text-black font-bold uppercase py-3 text-xs tracking-wider transition-colors">
                    Ingresar como Goth Skater (Cliente)
                </button>
                <button onclick="window.loginAs('admin', 'admin')" class="w-full bg-neutral-900 hover:bg-neutral-800 border border-neutral-700 text-white font-bold uppercase py-3 text-xs tracking-wider transition-colors">
                    Ingresar como Administrador
                </button>
            </div>
        </div>
    `;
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

// 17. Listeners Globales (Cierre X, Links, Checkout)
function setupListeners() {
    document.addEventListener('click', (e) => {
        const drawer = getDrawer();

        // 1. Clic en botón X del carrito o fondo oscuro
        const isClose = e.target.closest('#close-cart, #close-cart-btn, #cart-close, .close-cart, [data-close-cart], #cart-overlay, #cart-backdrop');
        if (isClose) {
            e.preventDefault();
            window.closeCart();
            return;
        }

        // Clic en cualquier botón que contenga X o SVG en la cabecera del carrito
        if (drawer && drawer.contains(e.target)) {
            const btn = e.target.closest('button');
            if (btn) {
                const txt = btn.innerText.trim();
                if (txt === '×' || txt === '✕' || txt.toLowerCase() === 'x' || (!txt && btn.querySelector('svg'))) {
                    if (!btn.textContent.includes('Pagar') && !btn.textContent.includes('+') && !btn.textContent.includes('-') && !btn.textContent.includes('Eliminar')) {
                        e.preventDefault();
                        window.closeCart();
                        return;
                    }
                }
            }
        }

        // 2. Botón INGRESAR
        const btnLogin = e.target.closest('button, a');
        if (btnLogin && btnLogin.textContent.trim().toUpperCase() === 'INGRESAR') {
            e.preventDefault();
            window.openAuthModal();
            return;
        }

        // 3. Abrir Carrito
        if (e.target.closest('#cart-btn, #cart-toggle-btn, .open-cart-btn, [onclick*="toggleCart"]')) {
            e.preventDefault();
            window.toggleCart();
            return;
        }

        // 4. Botón Pagar en el Carrito
        if (e.target.closest('#checkout-btn, #cart-checkout-btn, [onclick*="goToCheckout"]')) {
            e.preventDefault();
            window.goToCheckout();
            return;
        }

        // 5. Botón Confirmar Compra
        if (e.target.closest('#btn-confirm-order, [onclick*="confirmOrder"]') || (e.target.tagName === 'BUTTON' && e.target.innerText.includes('CONFIRMAR COMPRA'))) {
            e.preventDefault();
            window.confirmOrder();
            return;
        }

        // 6. Enlaces de Navegación
        const link = e.target.closest('a, button');
        if (link) {
            const txt = (link.textContent || '').trim().toLowerCase();
            if (txt === 'tienda' || txt === 'volver a la tienda' || txt.includes('volver a la tienda')) {
                e.preventDefault();
                window.showView('catalog');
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

        // 7. Filtros de Categoría
        const catBtn = e.target.closest('[data-category], button[onclick*="filterCategory"]');
        if (catBtn) {
            e.preventDefault();
            const cat = catBtn.getAttribute('data-category') || catBtn.innerText.trim();
            window.filterCategory(cat);
            return;
        }
    });

    // Cambios en selects (Ordenar por Precio o Categoría)
    document.addEventListener('change', (e) => {
        const id = (e.target.id || '').toLowerCase();
        const name = (e.target.name || '').toLowerCase();
        if (id.includes('sort') || name.includes('sort') || id.includes('precio') || id.includes('order')) {
            window.sortProducts(e.target.value);
        }
        if (id.includes('category') || name.includes('category') || id.includes('categoria')) {
            window.filterCategory(e.target.value);
        }
    });

    // Tecla Escape para cerrar modales y carrito
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            window.closeCart();
            const zModal = document.getElementById('bonez-product-modal');
            if (zModal) zModal.remove();
            const aModal = document.getElementById('bonez-auth-modal');
            if (aModal) aModal.remove();
        }
    });
}

// 18. Helper Anti-XSS
function escapeHTML(str) {
    if (!str) return '';
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}