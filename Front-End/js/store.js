const API_BASE = (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')
    ? 'http://localhost:3000/api'
    : 'https://bonez-streetwear.onrender.com/api';

// State
let allProducts = [];
let filteredProducts = [];
let currentUser = JSON.parse(localStorage.getItem('bonez_user')) || null;

// SAFE CART LOADER: Cleans any corrupted or NaN items from localStorage
let cart = [];
try {
    const rawCart = JSON.parse(localStorage.getItem('bonez_cart')) || [];
    cart = rawCart.map(i => ({
        id_producto: i.id_producto,
        nombre: i.nombre,
        precio: parseFloat(i.precio) || 0,
        quantity: parseInt(i.quantity || i.cantidad || 1, 10),
        stock: parseInt(i.stock || 99, 10)
    })).filter(i => i.id_producto && !isNaN(i.quantity) && i.quantity > 0);
} catch (e) {
    cart = [];
}
// ================= SECURITY =================
function escapeHTML(str) {
    if (!str) return '';
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}

// ================= IMAGES =================
function getImageUrl(name) {
    const n = (name || '').toLowerCase();
    
    // --- HOODIES ---
    // Skull Heavyweight Hoodie
    if (n.includes('heavyweight')) {
        return 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=800&q=80';
    }
    // Death Valley Acid Wash Hoodie
    if (n.includes('acid wash')) {
        return 'https://images.unsplash.com/photo-1578932750294-f5075e85f44a?auto=format&fit=crop&w=800&q=80';
    }
    // Cyber Skeleton Zip-Up Hoodie
    if (n.includes('cyber') || n.includes('zip-up')) {
        return 'https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?auto=format&fit=crop&w=800&q=80';
    }

    // --- TEES / SHIRTS ---
    // Ribcage Anatomical Tee
    if (n.includes('ribcage')) {
        return 'https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?auto=format&fit=crop&w=800&q=80';
    }
    // Skeleton Peace Sign Tee
    if (n.includes('peace sign')) {
        return 'https://images.unsplash.com/photo-1576566588028-4147f3842f27?auto=format&fit=crop&w=800&q=80';
    }
    // Grim Reaper Vintage Tee
    if (n.includes('reaper') || n.includes('vintage tee')) {
        return 'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?auto=format&fit=crop&w=800&q=80';
    }
    // Eternal Spine Oversized Tee
    if (n.includes('spine')) {
        return 'https://images.unsplash.com/photo-1618354691373-d851c5c3a990?auto=format&fit=crop&w=800&q=80';
    }

    // --- HATS (REPLACED NIKE WITH SKULL/STREET THEMES) ---
    // Crossbones Distressed Trucker Hat
    if (n.includes('trucker')) {
        return 'https://images.unsplash.com/photo-1556306535-0f09a537f0a3?auto=format&fit=crop&w=800&q=80';
    }
    // Undead Skeleton Embroidered Beanie
    if (n.includes('beanie')) {
        return 'https://images.unsplash.com/photo-1521369909029-2af58827b3d9?auto=format&fit=crop&w=800&q=80';
    }
    // Goth Skull Flat-Brim Cap
    if (n.includes('flat-brim') || n.includes('cap')) {
        return 'https://images.unsplash.com/photo-1575425186775-b8de9a427e67?auto=format&fit=crop&w=800&q=80';
    }

    // --- OUTERWEAR & PANTS ---
    // Bones Varsity Bomber Jacket
    if (n.includes('bomber') || n.includes('varsity')) {
        return 'https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=800&q=80';
    }
    // Skeleton Cargo Tactical Pants / Jeans
    if (n.includes('cargo') || n.includes('pants') || n.includes('jeans')) {
        return 'https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?auto=format&fit=crop&w=800&q=80';
    }

    // --- GENERIC CATEGORY FALLBACKS (If name doesn't match above) ---
    if (n.includes('hoodie')) return 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=800&q=80';
    if (n.includes('shirt') || n.includes('tee')) return 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=800&q=80';

    // DEFAULT BONEZ AESTHETIC (Skull Neon)
    return 'https://images.unsplash.com/photo-1578632292335-df3bbeb5981f?auto=format&fit=crop&w=800&q=80';
}

// ================= SPA VIEWS =================
const views = [
    'view-catalog',
    'view-detail',
    'view-checkout',
    'view-receipt',
    'view-login',
    'view-form',
    'view-orders',
    'view-profile'
];

function showView(viewId) {
    views.forEach(id => {
        const el = document.getElementById(id);
        if (el) el.classList.add('hidden');
    });

    const target = document.getElementById(viewId);
    if (target) {
        target.classList.remove('hidden');
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    if (typeof applyTranslations === 'function') {
        applyTranslations();
    }
}

// ================= CATALOG =================
async function fetchProducts() {
    const loading = document.getElementById('catalog-loading');
    const grid = document.getElementById('catalog-grid');
    if (loading) loading.classList.remove('hidden');
    if (grid) grid.innerHTML = '';

    try {
        const res = await fetch(`${API_URL}/productos`);
        if (!res.ok) throw new Error();
        allProducts = await res.json();
        filteredProducts = [...allProducts];
        renderCatalog();
    } catch (err) {
        if (grid) grid.innerHTML = `<div class="col-span-full text-center py-12 text-red-400">Error al conectar con MySQL en http://localhost:3000.</div>`;
    } finally {
        if (loading) loading.classList.add('hidden');
    }
}

function renderCatalog() {
    const grid = document.getElementById('catalog-grid');
    if (!grid) return;

    if (!filteredProducts.length) {
        grid.innerHTML = `<div class="col-span-full text-center py-12 text-zinc-500">No se encontraron prendas.</div>`;
        return;
    }

    grid.innerHTML = filteredProducts.map(p => {
        const inStock = p.stock > 0;
        return `
            <div class="group bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden flex flex-col hover:border-zinc-600 transition">
                <div class="relative aspect-[3/4] bg-zinc-950 overflow-hidden cursor-pointer" onclick="viewProductDetail(${p.id_producto})">
                    <img src="${getImageUrl(p.nombre)}" alt="${escapeHTML(p.nombre)}" class="w-full h-full object-cover group-hover:scale-105 transition duration-500">
                    <span class="absolute top-2 left-2 text-[10px] font-black uppercase tracking-wider px-2 py-1 rounded ${inStock ? 'bg-black/80 text-white border border-zinc-700' : 'bg-red-900/80 text-red-200'}">
                        ${inStock ? `${p.stock} ${t('stock_left')}` : t('stock_out')}
                    </span>
                </div>
                <div class="p-4 flex-1 flex flex-col justify-between space-y-3">
                    <div>
                        <h3 onclick="viewProductDetail(${p.id_producto})" class="text-sm font-bold uppercase tracking-tight text-white hover:underline cursor-pointer truncate">
                            ${escapeHTML(p.nombre)}
                        </h3>
                        <p class="text-xs text-zinc-400 line-clamp-2 mt-1">
                            ${escapeHTML(p.descripcion)}
                        </p>
                    </div>
                    <div class="pt-2 border-t border-zinc-800 flex items-center justify-between">
                        <span class="text-base font-black text-white">$${parseFloat(p.precio).toFixed(2)}</span>
                        <div class="flex items-center gap-1.5">
                            <button onclick="viewProductDetail(${p.id_producto})" class="text-xs bg-zinc-800 hover:bg-zinc-700 text-zinc-200 px-2.5 py-1.5 rounded transition">
                                ${t('btn_view_detail')}
                            </button>
                            <button 
                                onclick="addToCart(${p.id_producto})" 
                                ${!inStock ? 'disabled' : ''} 
                                class="text-xs ${inStock ? 'bg-white hover:bg-zinc-200 text-black font-bold' : 'bg-zinc-800 text-zinc-500 cursor-not-allowed'} px-3 py-1.5 rounded transition">
                                + 🛒
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }).join('');

    if (typeof applyTranslations === 'function') applyTranslations();
}

function handleSearch(term) {
    const q = term.toLowerCase().trim();
    filteredProducts = allProducts.filter(p => 
        p.nombre.toLowerCase().includes(q) || p.descripcion.toLowerCase().includes(q)
    );
    renderCatalog();
}

function handleCategoryFilter(cat) {
    if (cat === 'all') {
        filteredProducts = [...allProducts];
    } else {
        filteredProducts = allProducts.filter(p => p.nombre.toLowerCase().includes(cat));
    }
    renderCatalog();
}

function handleSort(crit) {
    if (crit === 'price-asc') filteredProducts.sort((a, b) => a.precio - b.precio);
    else if (crit === 'price-desc') filteredProducts.sort((a, b) => b.precio - a.precio);
    else filteredProducts = [...allProducts];
    renderCatalog();
}

// ================= PRODUCT DETAIL =================
async function viewProductDetail(id) {
    try {
        const res = await fetch(`${API_URL}/productos/${id}`);
        if (!res.ok) throw new Error();
        const p = await res.json();

        const card = document.getElementById('detail-card');
        const inStock = p.stock > 0;
        const isAdmin = currentUser && currentUser.rol === 'admin';

        card.innerHTML = `
            <div class="aspect-square bg-zinc-950 overflow-hidden">
                <img src="${getImageUrl(p.nombre)}" alt="${escapeHTML(p.nombre)}" class="w-full h-full object-cover">
            </div>
            <div class="p-6 sm:p-8 flex flex-col justify-between space-y-6">
                <div class="space-y-3">
                    <span class="text-xs font-bold uppercase tracking-widest text-zinc-400">BoneZ Exclusive</span>
                    <h1 class="text-2xl sm:text-3xl font-black uppercase text-white">${escapeHTML(p.nombre)}</h1>
                    <p class="text-2xl font-black text-white">$${parseFloat(p.precio).toFixed(2)} USD</p>
                    <p class="text-sm text-zinc-300 leading-relaxed">${escapeHTML(p.descripcion)}</p>
                    
                    <div class="pt-4 border-t border-zinc-800 text-xs text-zinc-400 space-y-1">
                        <p>• Stock: <strong class="text-white">${p.stock}</strong> ${t('stock_left')}</p>
                        <p>• Fit: <span class="text-white font-semibold">Oversized / Heavyweight Cotton</span></p>
                    </div>
                </div>

                <div class="space-y-3 pt-4 border-t border-zinc-800">
                    <button 
                        onclick="addToCart(${p.id_producto}); toggleCart();" 
                        ${!inStock ? 'disabled' : ''} 
                        class="w-full ${inStock ? 'bg-white hover:bg-zinc-200 text-black' : 'bg-zinc-800 text-zinc-600 cursor-not-allowed'} font-black uppercase tracking-wider py-3.5 rounded transition">
                        ${inStock ? t('btn_add_cart') : t('stock_out')}
                    </button>

                    ${isAdmin ? `
                        <div class="grid grid-cols-2 gap-2 pt-2">
                            <button onclick="editProduct(${p.id_producto})" class="bg-amber-400 hover:bg-amber-300 text-black text-xs font-black uppercase py-2 rounded transition">
                                ✏️ Editar
                            </button>
                            <button onclick="deleteProduct(${p.id_producto})" class="bg-red-500 hover:bg-red-400 text-white text-xs font-black uppercase py-2 rounded transition">
                                🗑️ Eliminar
                            </button>
                        </div>
                    ` : ''}
                </div>
            </div>
        `;

        showView('view-detail');
    } catch (e) {
        alert('No se pudo cargar el producto.');
    }
}

// ================= CART DRAWER =================
function toggleCart() {
    const drawer = document.getElementById('cart-drawer');
    const overlay = document.getElementById('cart-drawer-overlay');
    const isClosed = drawer.classList.contains('translate-x-full');

    if (isClosed) {
        drawer.classList.remove('translate-x-full');
        overlay.classList.remove('hidden');
        renderCart();
    } else {
        drawer.classList.add('translate-x-full');
        overlay.classList.add('hidden');
    }
}

function addToCart(productId) {
    const prod = allProducts.find(p => p.id_producto === productId);
    if (!prod || prod.stock <= 0) return;

    const item = cart.find(i => i.id_producto === productId);
    if (item) {
        if (item.quantity < prod.stock) item.quantity++;
        else return alert(`Solo hay ${prod.stock} disponibles.`);
    } else {
        cart.push({
            id_producto: prod.id_producto,
            nombre: prod.nombre,
            precio: parseFloat(prod.precio),
            quantity: 1,
            stock: prod.stock
        });
    }

    saveCart();
    updateCartCounter();
    renderCart();
}

function updateCartQuantity(id, delta) {
    const item = cart.find(i => i.id_producto === id);
    if (!item) return;

    item.quantity += delta;
    if (item.quantity <= 0) cart = cart.filter(i => i.id_producto !== id);
    else if (item.quantity > item.stock) {
        item.quantity = item.stock;
        alert(`Solo hay ${item.stock} piezas.`);
    }

    saveCart();
    updateCartCounter();
    renderCart();
}

function removeFromCart(id) {
    cart = cart.filter(i => i.id_producto !== id);
    saveCart();
    updateCartCounter();
    renderCart();
}

function saveCart() {
    localStorage.setItem('bonez_cart', JSON.stringify(cart));
}

function updateCartCounter() {
    const count = cart.reduce((sum, item) => sum + (parseInt(item.quantity, 10) || 0), 0);
    const badge = document.getElementById('cart-counter');
    if (badge) badge.innerText = isNaN(count) ? 0 : count;
}
function renderCart() {
    const container = document.getElementById('cart-items-container');
    const totalEl = document.getElementById('cart-total-price');
    if (!container) return;

    if (!cart.length) {
        container.innerHTML = `<div class="text-center py-16 text-zinc-500 text-sm">${t('cart_empty')}</div>`;
        if (totalEl) totalEl.innerText = '$0.00';
        return;
    }

    let total = 0;
    container.innerHTML = cart.map(item => {
        const sub = item.precio * item.quantity;
        total += sub;
        return `
            <div class="flex items-center gap-3 bg-zinc-950 p-3 rounded-lg border border-zinc-800">
                <img src="${getImageUrl(item.nombre)}" alt="${escapeHTML(item.nombre)}" class="w-12 h-14 object-cover rounded bg-zinc-900">
                <div class="flex-1 min-w-0">
                    <h4 class="text-xs font-bold text-white uppercase truncate">${escapeHTML(item.nombre)}</h4>
                    <p class="text-xs text-zinc-400">$${item.precio.toFixed(2)}</p>
                    <div class="flex items-center gap-2 mt-1">
                        <button onclick="updateCartQuantity(${item.id_producto}, -1)" class="w-5 h-5 bg-zinc-800 text-zinc-200 text-xs rounded hover:bg-zinc-700">-</button>
                        <span class="text-xs font-bold text-white">${item.quantity}</span>
                        <button onclick="updateCartQuantity(${item.id_producto}, 1)" class="w-5 h-5 bg-zinc-800 text-zinc-200 text-xs rounded hover:bg-zinc-700">+</button>
                    </div>
                </div>
                <div class="text-right">
                    <p class="text-xs font-bold text-white">$${sub.toFixed(2)}</p>
                    <button onclick="removeFromCart(${item.id_producto})" class="text-[10px] text-red-400 hover:text-red-300 mt-2 underline">✕</button>
                </div>
            </div>
        `;
    }).join('');

    if (totalEl) totalEl.innerText = `$${total.toFixed(2)}`;
    if (typeof applyTranslations === 'function') applyTranslations();
}

// ================= TWO-STEP CHECKOUT =================
function goToCheckout() {
    if (!cart.length) return alert(t('alert_cart_empty'));

    if (!currentUser) {
        alert(t('alert_login_first'));
        toggleCart();
        showView('view-login');
        return;
    }

    toggleCart();

    const list = document.getElementById('checkout-items-list');
    let subtotal = 0;

    list.innerHTML = cart.map(item => {
        const itemTotal = item.precio * item.quantity;
        subtotal += itemTotal;
        return `
            <div class="flex items-center justify-between py-3">
                <div class="flex items-center gap-3">
                    <img src="${getImageUrl(item.nombre)}" alt="${escapeHTML(item.nombre)}" class="w-12 h-14 object-cover rounded bg-zinc-950">
                    <div>
                        <h4 class="font-bold text-sm text-white uppercase">${escapeHTML(item.nombre)}</h4>
                        <p class="text-xs text-zinc-400">${item.quantity} × $${item.precio.toFixed(2)}</p>
                    </div>
                </div>
                <span class="font-bold text-sm text-white">$${itemTotal.toFixed(2)}</span>
            </div>
        `;
    }).join('');

    document.getElementById('checkout-subtotal').innerText = `$${subtotal.toFixed(2)}`;
    document.getElementById('checkout-total').innerText = `$${subtotal.toFixed(2)}`;

    showView('view-checkout');
}

async function confirmPurchase() {
    const btn = document.getElementById('btn-confirm-purchase');
    const methodRadio = document.querySelector('input[name="checkout-payment"]:checked');
    const method = methodRadio ? methodRadio.value : 'card';

    const payload = {
        id_usuario: currentUser.id_usuario,
        items: cart.map(i => ({ id_producto: i.id_producto, cantidad: i.quantity })),
        metodo_pago: method
    };

    try {
        btn.disabled = true;
        btn.innerText = "Procesando...";

        const res = await fetch(`${API_URL}/pedidos/checkout`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        const data = await res.json();

        if (res.ok) {
            const finalOrder = {
                id_pedido: data.id_pedido,
                items: [...cart],
                paymentMethod: method,
                customerName: currentUser.nombre,
                customerEmail: currentUser.correo
            };

            cart = [];
            saveCart();
            updateCartCounter();
            renderCart();
            fetchProducts();

            showReceipt(finalOrder);
        } else {
            alert(data.error || 'Error al procesar compra.');
        }
    } catch (err) {
        alert('Error de conexión con el servidor.');
    } finally {
        btn.disabled = false;
        btn.innerText = t('btn_confirm_purchase');
    }
}

// ================= RECEIPT VIEW =================
function showReceipt(order) {
    document.getElementById('receipt-id').innerText = `#B-${order.id_pedido || Math.floor(Math.random() * 9000 + 1000)}`;
    document.getElementById('receipt-date').innerText = new Date().toLocaleDateString();
    document.getElementById('receipt-client').innerText = order.customerName;
    document.getElementById('receipt-payment').innerText = order.paymentMethod.toUpperCase();

    const delivery = new Date();
    delivery.setDate(delivery.getDate() + 4);
    document.getElementById('receipt-delivery').innerText = delivery.toLocaleDateString();

    const list = document.getElementById('receipt-items-container');
    list.innerHTML = order.items.map(item => `
        <div class="flex justify-between py-1.5 text-xs">
            <span class="font-medium text-zinc-800">${escapeHTML(item.nombre)} × ${item.quantity}</span>
            <span class="font-bold text-zinc-900">$${(item.precio * item.quantity).toFixed(2)}</span>
        </div>
    `).join('');

    const total = order.items.reduce((s, i) => s + (i.precio * i.quantity), 0);
    document.getElementById('receipt-total').innerText = `$${total.toFixed(2)}`;

    showView('view-receipt');
}

// ================= AUTHENTICATION =================
function switchAuthTab(tab) {
    const isLogin = tab === 'login';
    document.getElementById('form-login').classList.toggle('hidden', !isLogin);
    document.getElementById('form-register').classList.toggle('hidden', isLogin);

    document.getElementById('tab-login').className = isLogin 
        ? 'flex-1 pb-3 text-sm font-bold uppercase tracking-wider text-white border-b-2 border-white'
        : 'flex-1 pb-3 text-sm font-bold uppercase tracking-wider text-zinc-500 border-b-2 border-transparent';

    document.getElementById('tab-register').className = !isLogin
        ? 'flex-1 pb-3 text-sm font-bold uppercase tracking-wider text-white border-b-2 border-white'
        : 'flex-1 pb-3 text-sm font-bold uppercase tracking-wider text-zinc-500 border-b-2 border-transparent';
}

async function handleLogin(e) {
    e.preventDefault();
    const correo = document.getElementById('login-email').value.trim();
    const password = document.getElementById('login-password').value;

    try {
        const res = await fetch(`${API_URL}/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ correo, password })
        });
        const data = await res.json();
        if (res.ok) {
            currentUser = data.usuario;
            localStorage.setItem('bonez_user', JSON.stringify(currentUser));
            updateAuthUI();
            showView('view-catalog');
        } else {
            alert(data.error || 'Credenciales inválidas.');
        }
    } catch (err) {
        alert('Error de conexión.');
    }
}

async function handleRegister(e) {
    e.preventDefault();
    const nombre = document.getElementById('register-nombre').value.trim();
    const correo = document.getElementById('register-email').value.trim();
    const password = document.getElementById('register-password').value;

    try {
        const res = await fetch(`${API_URL}/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ nombre, correo, password })
        });
        const data = await res.json();
        if (res.ok) {
            alert('Cuenta registrada. Ahora puedes iniciar sesión.');
            switchAuthTab('login');
            document.getElementById('login-email').value = correo;
        } else {
            alert(data.error || 'Error al registrar.');
        }
    } catch (err) {
        alert('Error de conexión.');
    }
}

function autoFillLogin(email, pass) {
    document.getElementById('login-email').value = email;
    document.getElementById('login-password').value = pass;
}

function logout() {
    currentUser = null;
    localStorage.removeItem('bonez_user');
    updateAuthUI();
    showView('view-catalog');
}

function updateAuthUI() {
    const guestBox = document.getElementById('auth-guest');
    const userBox = document.getElementById('auth-user');
    const adminBtn = document.getElementById('nav-btn-admin');
    const ordersBtn = document.getElementById('nav-btn-orders');

    if (currentUser) {
        if (guestBox) guestBox.classList.add('hidden');
        if (userBox) {
            userBox.classList.remove('hidden');
            userBox.classList.add('flex');
            document.getElementById('user-display-name').innerText = currentUser.nombre;
            document.getElementById('user-role-badge').innerText = currentUser.rol.toUpperCase();
        }
        if (ordersBtn) ordersBtn.classList.remove('hidden');
        if (adminBtn) adminBtn.classList.toggle('hidden', currentUser.rol !== 'admin');
    } else {
        if (guestBox) guestBox.classList.remove('hidden');
        if (userBox) userBox.classList.add('hidden');
        if (adminBtn) adminBtn.classList.add('hidden');
        if (ordersBtn) ordersBtn.classList.add('hidden');
    }
}

// ================= ADMIN PRODUCT CRUD =================
function openProductForm() {
    if (!currentUser || currentUser.rol !== 'admin') return alert('Solo administradores.');
    document.getElementById('product-form').reset();
    document.getElementById('prod-id').value = '';
    showView('view-form');
}

async function editProduct(id) {
    const p = allProducts.find(item => item.id_producto === id);
    if (!p) return;

    document.getElementById('prod-id').value = p.id_producto;
    document.getElementById('prod-nombre').value = p.nombre;
    document.getElementById('prod-descripcion').value = p.descripcion;
    document.getElementById('prod-precio').value = p.precio;
    document.getElementById('prod-stock').value = p.stock;

    showView('view-form');
}

async function handleProductFormSubmit(e) {
    e.preventDefault();
    const id = document.getElementById('prod-id').value;
    const payload = {
        nombre: document.getElementById('prod-nombre').value.trim(),
        descripcion: document.getElementById('prod-descripcion').value.trim(),
        precio: parseFloat(document.getElementById('prod-precio').value),
        stock: parseInt(document.getElementById('prod-stock').value, 10)
    };

    const isEdit = Boolean(id);
    const url = isEdit ? `${API_URL}/productos/${id}` : `${API_URL}/productos`;
    const method = isEdit ? 'PUT' : 'POST';

    try {
        const res = await fetch(url, {
            method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        if (res.ok) {
            alert('Prenda guardada con éxito.');
            await fetchProducts();
            showView('view-catalog');
        } else {
            alert('Error al guardar la prenda.');
        }
    } catch (err) {
        alert('Error con el servidor.');
    }
}

async function deleteProduct(id) {
    if (!confirm('¿Eliminar esta prenda permanentemente?')) return;
    try {
        const res = await fetch(`${API_URL}/productos/${id}`, { method: 'DELETE' });
        if (res.ok) {
            alert('Prenda eliminada.');
            await fetchProducts();
            showView('view-catalog');
        }
    } catch (err) {
        alert('Error.');
    }
}

// ================= PROFILE & ORDERS =================
async function showOrdersView() {
    if (!currentUser) return;
    const container = document.getElementById('orders-container');
    container.innerHTML = `<p class="text-zinc-500 text-sm">Cargando pedidos...</p>`;
    showView('view-orders');

    try {
        const res = await fetch(`${API_URL}/pedidos/usuario/${currentUser.id_usuario}`);
        const orders = await res.json();
        if (!orders.length) {
            container.innerHTML = `<div class="bg-zinc-900 border border-zinc-800 p-8 rounded-xl text-center text-zinc-500 text-sm">Sin pedidos aún.</div>`;
            return;
        }

        container.innerHTML = orders.map(o => `
            <div class="bg-zinc-900 border border-zinc-800 p-5 rounded-xl flex items-center justify-between">
                <div>
                    <span class="text-xs font-mono font-bold text-zinc-400">#ORD-${o.id_pedido}</span>
                    <p class="text-xs text-zinc-500">${new Date(o.fecha).toLocaleString()}</p>
                </div>
                <div class="text-right">
                    <span class="text-base font-black text-white">$${parseFloat(o.total).toFixed(2)}</span>
                    <span class="block text-[10px] text-emerald-400 font-bold uppercase">Completado ✓</span>
                </div>
            </div>
        `).join('');
    } catch (err) {
        container.innerHTML = `<p class="text-red-400 text-sm">Error al cargar historial.</p>`;
    }
}

async function showProfileView() {
    if (!currentUser) return;
    document.getElementById('prof-nombre').innerText = currentUser.nombre;
    document.getElementById('prof-email').innerText = currentUser.correo;
    document.getElementById('prof-rol').innerText = currentUser.rol.toUpperCase();

    try {
        const res = await fetch(`${API_URL}/pedidos/usuario/${currentUser.id_usuario}`);
        const orders = await res.json();
        const total = orders.reduce((s, o) => s + parseFloat(o.total || 0), 0);
        document.getElementById('prof-count').innerText = orders.length;
        document.getElementById('prof-spent').innerText = `$${total.toFixed(2)}`;
    } catch (e) {
        document.getElementById('prof-count').innerText = '0';
        document.getElementById('prof-spent').innerText = '$0.00';
    }
    showView('view-profile');
}

// Initializer
window.addEventListener('DOMContentLoaded', () => {
    updateAuthUI();
    updateCartCounter();
    renderCart();
    fetchProducts();
});