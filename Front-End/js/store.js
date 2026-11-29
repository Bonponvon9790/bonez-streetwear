/**
 * ==============================================================================
 * BONEZ STREETWEAR - STORE ENGINE (V3.0 DEFINITIVA)
 * Arquitectura SPA: Catálogo, Zoom Modal, Carrito Reactivo, Checkout 2 Pasos y Facturación
 * ==============================================================================
 */

// 1. Configuración de API
const API_BASE = (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')
    ? 'http://localhost:3000/api'
    : 'https://bonez-streetwear.onrender.com/api';

// 2. Catálogo Oficial BoneZ (Fallback instantáneo ante Cold Starts)
const FALLBACK_PRODUCTS = [
    { id: 1, nombre: "BoneZ Heavyweight Hoodie 'Anatomy'", categoria: "Hoodies", precio: 120.00, stock: 15, imagen: "https://images.unsplash.com/photo-1556905055-8f358a7a47b2?auto=format&fit=crop&w=800&q=80", descripcion: "Hoodie de 500 GSM con estampado de caja torácica en serigrafía de alta densidad y acabado vintage lavado." },
    { id: 2, nombre: "Oversized Acid Wash Tee 'Spine'", categoria: "T-Shirts", precio: 55.00, stock: 25, imagen: "https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?auto=format&fit=crop&w=800&q=80", descripcion: "Camiseta de corte oversized con estampado dorsal de columna vertebral anatómica y algodón premium." },
    { id: 3, nombre: "Ribcage Tactical Cargo Pants", categoria: "Pants", precio: 140.00, stock: 10, imagen: "https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?auto=format&fit=crop&w=800&q=80", descripcion: "Pantalón cargo técnico repelente al agua con 8 bolsillos funcionales y tirantes tácticos ajustables." },
    { id: 4, nombre: "Skull Embroidered Beanie", categoria: "Accessories", precio: 35.00, stock: 40, imagen: "https://images.unsplash.com/photo-1576871337632-b9aef4c17ab9?auto=format&fit=crop&w=800&q=80", descripcion: "Gorro tejido en punto grueso con bordado frontal de cráneo 3D monocromático." },
    { id: 5, nombre: "Skeleton Hands Zip-Up Jacket", categoria: "Jackets", precio: 165.00, stock: 8, imagen: "https://images.unsplash.com/photo-1544441893-675973e31985?auto=format&fit=crop&w=800&q=80", descripcion: "Chaqueta rompevientos con cremallera termosellada e ilustración de manos esqueléticas en el pecho." },
    { id: 6, nombre: "Dark Metal Bones Graphic Tee", categoria: "T-Shirts", precio: 50.00, stock: 30, imagen: "https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=800&q=80", descripcion: "Gráfico frontal estilo death metal y tipografía gótica con efecto desgastado." },
    { id: 7, nombre: "Distressed Raw Denim 'Ossuary'", categoria: "Pants", precio: 130.00, stock: 12, imagen: "https://images.unsplash.com/photo-1541099649105-f69ad21f3246?auto=format&fit=crop&w=800&q=80", descripcion: "Jeans de mezclilla pesada japonesa con roturas artesanales y forro interior con patrón óseo." },
    { id: 8, nombre: "Cyber Skeleton Balaclava", categoria: "Accessories", precio: 45.00, stock: 20, imagen: "https://images.unsplash.com/photo-1509198397868-475647b2a1e5?auto=format&fit=crop&w=800&q=80", descripcion: "Pasamontañas técnico respirable con mandíbula reflectante a la luz ultravioleta." },
    { id: 9, nombre: "Gothic Vertebrae Trench Coat", categoria: "Jackets", precio: 220.00, stock: 5, imagen: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=800&q=80", descripcion: "Abrigo largo impermeable con corte asimétrico y estructura ósea texturizada en la espalda." },
    { id: 10, nombre: "Pelvis Crossbody Tactical Bag", categoria: "Accessories", precio: 65.00, stock: 18, imagen: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=800&q=80", descripcion: "Riñonera cruzada con hebilla Cobra metálica y compartimento acolchado para dispositivos." },
    { id: 11, nombre: "Bone Dust Pigment Dye Hoodie", categoria: "Hoodies", precio: 115.00, stock: 14, imagen: "https://images.unsplash.com/photo-1509967419530-da38b4704bc6?auto=format&fit=crop&w=800&q=80", descripcion: "Hoodie teñido en pigmento gris ceniza con bolsillo canguro doble y capucha reforzada." },
    { id: 12, nombre: "Femur Bone Industrial Belt", categoria: "Accessories", precio: 40.00, stock: 35, imagen: "https://images.unsplash.com/photo-1512436991641-6745cdb1723f?auto=format&fit=crop&w=800&q=80", descripcion: "Cinturón de nylon militar de 150 cm con grabado láser continuo de medidas anatómicas." }
];

// 3. Estado de la Aplicación
let productsState = [];
let cartState = JSON.parse(localStorage.getItem('bonez_cart')) || [];
let currentUser = JSON.parse(localStorage.getItem('bonez_user')) || null;
let currentCategory = 'all';

// 4. Inicialización
document.addEventListener('DOMContentLoaded', () => {
    initApp();
    setupGlobalEventListeners();
});

async function initApp() {
    renderCart();
    updateUserInterface();
    await fetchProducts();
}

// 5. Carga de Productos
async function fetchProducts() {
    renderCatalog(FALLBACK_PRODUCTS);
    productsState = FALLBACK_PRODUCTS;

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
                renderCatalog(productsState);
            }
        }
    } catch (e) {
        console.warn('[BoneZ] Conectado en modo resiliente (Fallback activo):', e.message);
    }
}

// 6. Renderizado del Catálogo
function renderCatalog(items) {
    const grid = document.getElementById('products-grid') || 
                 document.getElementById('products-container') || 
                 document.getElementById('product-grid') || 
                 document.querySelector('main .grid');

    if (!grid) return;

    const filtered = currentCategory === 'all' 
        ? items 
        : items.filter(p => (p.categoria || '').toLowerCase() === currentCategory.toLowerCase());

    if (filtered.length === 0) {
        grid.innerHTML = `
            <div class="col-span-full text-center py-20 text-gray-500">
                <p class="text-2xl font-bold uppercase tracking-wider">No hay piezas en esta categoría</p>
            </div>
        `;
        return;
    }

    grid.innerHTML = filtered.map(p => `
        <div class="group bg-neutral-950 border border-neutral-800 hover:border-white transition-all duration-300 flex flex-col justify-between overflow-hidden">
            <div class="relative overflow-hidden cursor-pointer aspect-square bg-neutral-900" onclick="window.openProductModal(${p.id})">
                <img src="${p.imagen}" alt="${escapeHTML(p.nombre)}" class="w-full h-full object-cover grayscale contrast-125 group-hover:scale-105 group-hover:grayscale-0 transition-all duration-500" loading="lazy">
                <span class="absolute top-3 left-3 bg-black/80 backdrop-blur-md text-[10px] font-mono tracking-widest px-2.5 py-1 text-white uppercase border border-neutral-700">
                    ${escapeHTML(p.categoria)}
                </span>
                <span class="absolute bottom-3 right-3 bg-white text-black font-mono text-xs font-bold px-2 py-1 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    ZOOM DETALLE +
                </span>
            </div>
            <div class="p-5 flex flex-col justify-between flex-1">
                <div>
                    <h3 class="text-lg font-bold text-white uppercase tracking-tight group-hover:text-neutral-300 cursor-pointer" onclick="window.openProductModal(${p.id})">
                        ${escapeHTML(p.nombre)}
                    </h3>
                    <p class="text-xs text-gray-400 mt-1 line-clamp-2 font-mono">${escapeHTML(p.descripcion)}</p>
                </div>
                <div class="mt-4 pt-4 border-t border-neutral-900 flex items-center justify-between">
                    <div>
                        <span class="text-xs text-gray-500 font-mono block">PRECIO</span>
                        <span class="text-xl font-bold text-white font-mono">$${Number(p.precio).toFixed(2)}</span>
                    </div>
                    <button onclick="window.addToCart(${p.id})" class="bg-white hover:bg-neutral-200 text-black font-mono font-bold text-xs uppercase px-4 py-2.5 tracking-wider transition-colors">
                        + Agregar
                    </button>
                </div>
            </div>
        </div>
    `).join('');
}

// 7. Gestión del Carrito (Subtotal, Agregar, Disminuir, Eliminar)
window.addToCart = function(productId) {
    const product = productsState.find(p => p.id === productId);
    if (!product) return;

    const existingIndex = cartState.findIndex(item => item.id === productId);
    if (existingIndex > -1) {
        cartState[existingIndex].quantity += 1;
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
    window.toggleCart(true); // Abre el carrito automáticamente
};

window.changeCartQuantity = function(productId, delta) {
    const index = cartState.findIndex(item => item.id === productId);
    if (index === -1) return;

    cartState[index].quantity += delta;
    if (cartState[index].quantity <= 0) {
        cartState.splice(index, 1);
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

function calculateSubtotal() {
    return cartState.reduce((sum, item) => sum + (parseFloat(item.precio) * parseInt(item.quantity, 10)), 0);
}

// 8. Renderizado del Carrito y Actualización de Subtotales
function renderCart() {
    // Contador en navbar
    const totalItems = cartState.reduce((acc, item) => acc + item.quantity, 0);
    const badgeElements = document.querySelectorAll('#cart-count, .cart-count-badge, [data-cart-count]');
    badgeElements.forEach(badge => {
        badge.textContent = totalItems;
        badge.classList.toggle('hidden', totalItems === 0);
    });

    const subtotal = calculateSubtotal();

    // Actualizar todos los elementos de subtotal en el DOM
    const subtotalElements = document.querySelectorAll('#cart-subtotal, #cart-total, #drawer-subtotal, #cart-total-price, [data-cart-total]');
    subtotalElements.forEach(el => {
        el.textContent = `$${subtotal.toFixed(2)} USD`;
    });

    // Contenedor de items en el Drawer
    const cartItemsContainer = document.getElementById('cart-items') || 
                               document.getElementById('cart-drawer-items') || 
                               document.querySelector('#cart-sidebar .overflow-y-auto') ||
                               document.querySelector('#cart-drawer .overflow-y-auto');

    if (!cartItemsContainer) return;

    if (cartState.length === 0) {
        cartItemsContainer.innerHTML = `
            <div class="h-64 flex flex-col items-center justify-center text-neutral-500 font-mono text-center p-6">
                <svg class="w-12 h-12 mb-3 text-neutral-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"></path>
                </svg>
                <p class="text-sm font-bold uppercase tracking-wider text-white">Tu carrito está vacío</p>
                <p class="text-xs mt-1 text-gray-500">Agrega prendas exclusivas del catálogo.</p>
            </div>
        `;
        return;
    }

    cartItemsContainer.innerHTML = cartState.map(item => `
        <div class="flex gap-4 p-4 bg-neutral-950 border border-neutral-900 mb-3 items-center">
            <img src="${item.imagen}" alt="${escapeHTML(item.nombre)}" class="w-16 h-16 object-cover border border-neutral-800 grayscale">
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

// 9. Abrir y Cerrar Carrito (Garantizado con cualquier selector y tecla Esc)
window.toggleCart = function(forceOpen) {
    const sidebar = document.getElementById('cart-sidebar') || 
                    document.getElementById('cart-drawer') || 
                    document.querySelector('[id*="cart-sidebar"]');
    
    const overlay = document.getElementById('cart-overlay') || 
                    document.getElementById('cart-backdrop') || 
                    document.querySelector('.cart-overlay');

    const isOpen = forceOpen !== undefined 
        ? forceOpen 
        : (sidebar && sidebar.style.transform === 'translateX(0px)');

    if (sidebar) {
        if (isOpen) {
            sidebar.style.transform = 'translateX(0)';
            sidebar.classList.remove('translate-x-full');
            sidebar.classList.add('translate-x-0');
        } else {
            sidebar.style.transform = 'translateX(100%)';
            sidebar.classList.add('translate-x-full');
            sidebar.classList.remove('translate-x-0');
        }
    }

    if (overlay) {
        if (isOpen) {
            overlay.classList.remove('hidden', 'opacity-0', 'pointer-events-none');
            overlay.classList.add('opacity-100', 'pointer-events-auto');
        } else {
            overlay.classList.add('hidden', 'opacity-0', 'pointer-events-none');
            overlay.classList.remove('opacity-100', 'pointer-events-auto');
        }
    }
};

window.closeCart = function() {
    window.toggleCart(false);
};

// 10. Flujo de Pago / Checkout
window.goToCheckout = function() {
    if (cartState.length === 0) {
        alert('Tu carrito está vacío. Agrega productos antes de pagar.');
        return;
    }

    // Cerrar carrito
    window.toggleCart(false);

    // Abrir Modal de Checkout
    openCheckoutModal();
};

function openCheckoutModal() {
    let checkoutModal = document.getElementById('bonez-checkout-modal');
    if (!checkoutModal) {
        checkoutModal = document.createElement('div');
        checkoutModal.id = 'bonez-checkout-modal';
        document.body.appendChild(checkoutModal);
    }

    const subtotal = calculateSubtotal();
    const envio = 10.00;
    const impuesto = subtotal * 0.16;
    const total = subtotal + envio + impuesto;

    checkoutModal.className = 'fixed inset-0 z-[10000] flex items-center justify-center p-4 bg-black/90 backdrop-blur-md overflow-y-auto';
    checkoutModal.innerHTML = `
        <div class="bg-neutral-950 border border-neutral-800 w-full max-w-2xl p-6 sm:p-8 relative my-8 text-white font-mono shadow-2xl">
            <button onclick="document.getElementById('bonez-checkout-modal').remove()" class="absolute top-4 right-4 text-gray-400 hover:text-white text-2xl font-bold">&times;</button>
            
            <h2 class="text-2xl font-extrabold uppercase tracking-tight text-white border-b border-neutral-800 pb-4 mb-6">
                FINALIZAR COMPRA // BONEZ CHECKOUT
            </h2>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                <!-- Resumen de Orden -->
                <div class="bg-neutral-900/60 p-4 border border-neutral-800">
                    <h3 class="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">Resumen de Piezas (${cartState.length})</h3>
                    <div class="max-h-48 overflow-y-auto space-y-2 pr-1 mb-4">
                        ${cartState.map(i => `
                            <div class="flex justify-between text-xs py-1 border-b border-neutral-800">
                                <span class="text-neutral-300 truncate pr-2">${i.quantity}x ${escapeHTML(i.nombre)}</span>
                                <span class="font-bold text-white">$${(i.precio * i.quantity).toFixed(2)}</span>
                            </div>
                        `).join('')}
                    </div>
                    <div class="border-t border-neutral-700 pt-3 space-y-1.5 text-xs">
                        <div class="flex justify-between text-gray-400"><span>Subtotal:</span><span>$${subtotal.toFixed(2)}</span></div>
                        <div class="flex justify-between text-gray-400"><span>Envío Express:</span><span>$${envio.toFixed(2)}</span></div>
                        <div class="flex justify-between text-gray-400"><span>IVA (16%):</span><span>$${impuesto.toFixed(2)}</span></div>
                        <div class="flex justify-between text-base font-bold text-white pt-2 border-t border-neutral-700">
                            <span>TOTAL:</span>
                            <span class="text-green-400">$${total.toFixed(2)} USD</span>
                        </div>
                    </div>
                </div>

                <!-- Formulario de Entrega -->
                <form id="checkout-form" onsubmit="window.processCheckoutOrder(event)" class="space-y-3">
                    <div>
                        <label class="block text-[10px] uppercase tracking-wider text-gray-400 mb-1">Nombre Completo *</label>
                        <input type="text" id="cust-name" required value="${currentUser ? currentUser.username : ''}" placeholder="Ej. Alex Bone" class="w-full bg-neutral-900 border border-neutral-700 px-3 py-2 text-xs text-white focus:border-white focus:outline-none">
                    </div>
                    <div>
                        <label class="block text-[10px] uppercase tracking-wider text-gray-400 mb-1">Correo Electrónico *</label>
                        <input type="email" id="cust-email" required value="${currentUser ? currentUser.username + '@bonez.com' : ''}" placeholder="alex@bonez.com" class="w-full bg-neutral-900 border border-neutral-700 px-3 py-2 text-xs text-white focus:border-white focus:outline-none">
                    </div>
                    <div>
                        <label class="block text-[10px] uppercase tracking-wider text-gray-400 mb-1">Dirección de Entrega *</label>
                        <input type="text" id="cust-address" required placeholder="Calle, Número, Ciudad, Código Postal" class="w-full bg-neutral-900 border border-neutral-700 px-3 py-2 text-xs text-white focus:border-white focus:outline-none">
                    </div>
                    <div>
                        <label class="block text-[10px] uppercase tracking-wider text-gray-400 mb-1">Método de Pago</label>
                        <select id="cust-payment" class="w-full bg-neutral-900 border border-neutral-700 px-3 py-2 text-xs text-white focus:border-white focus:outline-none">
                            <option value="card">Tarjeta de Crédito / Débito (Stripe)</option>
                            <option value="paypal">PayPal Express</option>
                            <option value="crypto">Crypto (BTC / USDT)</option>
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

// 11. Procesamiento de la Orden y Generación de Factura
window.processCheckoutOrder = async function(e) {
    e.preventDefault();

    const name = document.getElementById('cust-name').value;
    const email = document.getElementById('cust-email').value;
    const address = document.getElementById('cust-address').value;
    const subtotal = calculateSubtotal();
    const total = subtotal + 10.00 + (subtotal * 0.16);
    const orderId = 'BNZ-' + Math.floor(100000 + Math.random() * 900000);

    const orderPayload = {
        orderId: orderId,
        cliente: name,
        email: email,
        direccion: address,
        items: cartState,
        total: total,
        fecha: new Date().toISOString()
    };

    // Intentar registrar en API
    try {
        await fetch(`${API_BASE}/pedidos`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(orderPayload)
        });
    } catch (err) {
        console.warn('Pedido procesado localmente:', err.message);
    }

    // Vaciar Carrito
    const purchasedItems = [...cartState];
    cartState = [];
    saveCart();
    renderCart();

    // Remover modal de checkout
    const checkoutModal = document.getElementById('bonez-checkout-modal');
    if (checkoutModal) checkoutModal.remove();

    // Mostrar Factura Imprimible
    showReceiptModal(orderId, name, email, address, purchasedItems, total);
};

function showReceiptModal(orderId, name, email, address, items, total) {
    let receiptModal = document.getElementById('bonez-receipt-modal');
    if (!receiptModal) {
        receiptModal = document.createElement('div');
        receiptModal.id = 'bonez-receipt-modal';
        document.body.appendChild(receiptModal);
    }

    receiptModal.className = 'fixed inset-0 z-[10000] flex items-center justify-center p-4 bg-black/95 backdrop-blur-md overflow-y-auto';
    receiptModal.innerHTML = `
        <div class="bg-neutral-950 border border-neutral-700 w-full max-w-xl p-8 relative my-8 text-white font-mono shadow-2xl">
            <div class="text-center border-b border-neutral-800 pb-6 mb-6">
                <span class="text-4xl font-extrabold tracking-tighter block mb-1">BONEZ</span>
                <span class="text-xs uppercase tracking-widest text-green-400 font-bold">¡COMPRA CONFIRMADA EXITOSAMENTE!</span>
                <p class="text-[11px] text-gray-500 mt-1">Factura Oficial de Compra // #${orderId}</p>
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
                    <span class="block text-gray-400 text-[11px]">Entrega: 3-5 días</span>
                </div>
            </div>

            <div class="border-t border-b border-neutral-800 py-4 mb-6 space-y-2">
                ${items.map(i => `
                    <div class="flex justify-between text-xs">
                        <span class="text-neutral-300">${i.quantity}x ${escapeHTML(i.nombre)}</span>
                        <span class="font-bold text-white font-mono">$${(i.precio * i.quantity).toFixed(2)}</span>
                    </div>
                `).join('')}
            </div>

            <div class="flex justify-between text-base font-extrabold text-white mb-8 border-b border-neutral-800 pb-4">
                <span>TOTAL PAGADO:</span>
                <span class="text-green-400">$${total.toFixed(2)} USD</span>
            </div>

            <div class="flex gap-4">
                <button onclick="window.print()" class="flex-1 bg-neutral-800 hover:bg-neutral-700 text-white font-bold py-3 text-xs uppercase tracking-widest transition-colors">
                    Imprimir Factura 🖨️
                </button>
                <button onclick="document.getElementById('bonez-receipt-modal').remove()" class="flex-1 bg-white hover:bg-neutral-200 text-black font-bold py-3 text-xs uppercase tracking-widest transition-colors">
                    Seguir Comprando →
                </button>
            </div>
        </div>
    `;
}

// 12. Modal de Zoom de Producto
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

// 13. Modal de Autenticación (Admin / Cliente)
window.openAuthModal = function() {
    let authModal = document.getElementById('bonez-auth-modal');
    if (!authModal) {
        authModal = document.createElement('div');
        authModal.id = 'bonez-auth-modal';
        document.body.appendChild(authModal);
    }

    authModal.className = 'fixed inset-0 z-[10000] flex items-center justify-center p-4 bg-black/90 backdrop-blur-md';
    authModal.innerHTML = `
        <div class="bg-neutral-950 border border-neutral-800 w-full max-w-md p-8 relative text-white font-mono shadow-2xl">
            <button onclick="document.getElementById('bonez-auth-modal').remove()" class="absolute top-4 right-4 text-gray-400 hover:text-white text-2xl font-bold">&times;</button>
            <h2 class="text-xl font-bold uppercase tracking-tight text-white mb-2">BONEZ ACCESS</h2>
            <p class="text-xs text-gray-400 mb-6">Inicia sesión como Cliente VIP o Administrador.</p>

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
                    Ingresar
                </button>
            </form>

            <div class="mt-6 pt-4 border-t border-neutral-800 text-[11px] space-y-2">
                <span class="block text-gray-500 uppercase tracking-widest text-[9px]">Acceso Rápido de Prueba:</span>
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
                <span class="text-green-400">[${currentUser.username.toUpperCase()}]</span>
                <span onclick="event.stopPropagation(); window.logoutUser();" class="text-red-400 ml-2 hover:underline">Salir</span>
            `;
            authBtn.onclick = null;
        } else {
            authBtn.innerHTML = `LOGIN`;
            authBtn.onclick = window.openAuthModal;
        }
    }
}

// 14. Event Listeners Globales (Cierre de Carrito con 'X', Tecla Esc y Overlay)
function setupGlobalEventListeners() {
    // Interceptar clics en botones de cierre o checkout
    document.addEventListener('click', (e) => {
        // Cierre con botón X o cualquier elemento con clase/id close-cart
        if (e.target.closest('#close-cart') || 
            e.target.closest('#close-cart-btn') || 
            e.target.closest('.close-cart') ||
            e.target.closest('[data-close-cart]') ||
            e.target.closest('#cart-overlay')) {
            window.closeCart();
        }

        // Apertura de carrito
        if (e.target.closest('#cart-btn') || e.target.closest('.open-cart-btn')) {
            window.toggleCart(true);
        }

        // Botón de checkout / pagar
        if (e.target.closest('#checkout-btn') || e.target.closest('[data-checkout]')) {
            window.goToCheckout();
        }
    });

    // Cerrar con tecla Escape
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            window.closeCart();
            const prodModal = document.getElementById('bonez-product-modal');
            if (prodModal) prodModal.remove();
            const authModal = document.getElementById('bonez-auth-modal');
            if (authModal) authModal.remove();
            const checkModal = document.getElementById('bonez-checkout-modal');
            if (checkModal) checkModal.remove();
            const recModal = document.getElementById('bonez-receipt-modal');
            if (recModal) recModal.remove();
        }
    });
}

// 15. Helper de Sanitización Anti-XSS
function escapeHTML(str) {
    if (!str) return '';
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}