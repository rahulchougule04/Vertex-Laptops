/**
 * Vertex Laptops - LocalStorage Dynamic Auth, Store Catalog, SPA Hash Router & Admin System (Booked Orders Edition)
 */

(function () {
    const USERS_KEY = 'vertex_users';
    const SESSION_KEY = 'vertex_current_user';
    const PRODUCTS_KEY = 'vertex_products';
    const CONFIG_KEY = 'vertex_config';
    const ORDERS_KEY = 'vertex_orders';

    // Initial default system configuration (Indian Rupees ₹)
    const DEFAULT_CONFIG = {
        autoLoginOnSignup: true,
        minPasswordLength: 6,
        currencySymbol: '₹',
        allowRegistration: true,
        theme: 'light',
        version: '1.0.0-auto',
        lastAutoConfigured: new Date().toISOString()
    };

    // Helper for formatting Indian Rupees
    function formatINR(amount) {
        if (typeof amount !== 'number' || isNaN(amount)) return '₹0';
        return '₹' + amount.toLocaleString('en-IN');
    }

    // Initial default users
    const DEFAULT_USERS = [
        {
            id: 'usr_admin_001',
            name: 'System Admin',
            email: 'admin@vertex.com',
            password: 'Admin123!',
            role: 'admin',
            joined: '2026-01-01',
            avatarColor: '#1d1d1b'
        },
        {
            id: 'usr_demo_101',
            name: 'Alex Johnson',
            email: 'demo@vertex.com',
            password: 'Password123!',
            role: 'user',
            joined: '2026-01-15',
            avatarColor: '#4a90e2'
        }
    ];

    // Initial default product catalog in Indian Rupees (₹)
    const DEFAULT_PRODUCTS = [
        {
            id: 'prod_101',
            name: 'Vertex ProBook X1',
            category: 'Ultrabooks',
            price: '₹89,990',
            numericPrice: 89990,
            specs: 'Intel i7 13th Gen, 16GB RAM, 512GB SSD, 14" OLED',
            image: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=600&q=80'
        },
        {
            id: 'prod_102',
            name: 'Vertex Titan Gaming G7',
            category: 'Gaming',
            price: '₹1,69,990',
            numericPrice: 169990,
            specs: 'Intel i9, RTX 4080 16GB, 32GB RAM, 1TB SSD, 240Hz',
            image: 'https://images.unsplash.com/photo-1603302576837-37561b2e2302?auto=format&fit=crop&w=600&q=80'
        },
        {
            id: 'prod_103',
            name: 'Vertex Air Slim 14',
            category: 'Business',
            price: '₹64,990',
            numericPrice: 64990,
            specs: 'AMD Ryzen 7 7840U, 16GB RAM, 512GB SSD, 1.1kg',
            image: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=600&q=80'
        },
        {
            id: 'prod_104',
            name: 'Vertex Studio Pro 16',
            category: 'Workstations',
            price: '₹2,19,990',
            numericPrice: 219990,
            specs: 'Intel i9-14900HX, RTX 4090, 64GB RAM, 2TB NVMe',
            image: 'https://images.unsplash.com/photo-1525547719571-a2d4ac8945e2?auto=format&fit=crop&w=600&q=80'
        },
        {
            id: 'prod_105',
            name: 'Vertex Edge Convertible 360',
            category: 'Ultrabooks',
            price: '₹79,990',
            numericPrice: 79990,
            specs: 'Touchscreen 4K, Intel i7, 16GB RAM, Stylus Pen Included',
            image: 'https://images.unsplash.com/photo-1541807084-5c52b6b3adef?auto=format&fit=crop&w=600&q=80'
        }
    ];

    // Initial default orders
    const DEFAULT_ORDERS = [
        {
            id: 'ORD-9001',
            userId: 'usr_demo_101',
            userEmail: 'demo@vertex.com',
            userName: 'Alex Johnson',
            productName: 'Vertex ProBook X1',
            price: '₹89,990',
            date: '2026-02-01',
            status: 'Delivered',
            address: '123 Tech Park Blvd, Suite 400, Mumbai'
        },
        {
            id: 'ORD-9002',
            userId: 'usr_demo_101',
            userEmail: 'demo@vertex.com',
            userName: 'Alex Johnson',
            productName: 'Vertex Titan Gaming G7',
            price: '₹1,69,990',
            date: '2026-02-05',
            status: 'Shipped',
            address: '456 Tech Park, Bengaluru, India'
        }
    ];

    // AUTO CONFIGURATION & SELF HEALING SYSTEM (INR Migration)
    function autoConfigureSystem() {
        try {
            if (!localStorage.getItem(CONFIG_KEY)) {
                localStorage.setItem(CONFIG_KEY, JSON.stringify(DEFAULT_CONFIG));
            }
            if (!localStorage.getItem(USERS_KEY)) {
                localStorage.setItem(USERS_KEY, JSON.stringify(DEFAULT_USERS));
            }

            // Auto-heal products if missing or containing old '$' currency
            const rawProds = localStorage.getItem(PRODUCTS_KEY);
            if (!rawProds || rawProds.includes('$')) {
                localStorage.setItem(PRODUCTS_KEY, JSON.stringify(DEFAULT_PRODUCTS));
            }

            // Auto-heal orders if missing or containing old '$' currency
            const rawOrders = localStorage.getItem(ORDERS_KEY);
            if (!rawOrders || rawOrders.includes('$')) {
                localStorage.setItem(ORDERS_KEY, JSON.stringify(DEFAULT_ORDERS));
            }
        } catch (e) {
            console.error('Auto configuration error:', e);
        }
    }

    function getConfig() {
        try {
            const data = localStorage.getItem(CONFIG_KEY);
            return data ? JSON.parse(data) : DEFAULT_CONFIG;
        } catch (e) {
            return DEFAULT_CONFIG;
        }
    }

    function saveConfig(cfg) {
        localStorage.setItem(CONFIG_KEY, JSON.stringify(cfg));
    }

    function getUsers() {
        try {
            const data = localStorage.getItem(USERS_KEY);
            return data ? JSON.parse(data) : DEFAULT_USERS;
        } catch (e) {
            return DEFAULT_USERS;
        }
    }

    function saveUsers(users) {
        localStorage.setItem(USERS_KEY, JSON.stringify(users));
    }

    function getProducts() {
        try {
            const data = localStorage.getItem(PRODUCTS_KEY);
            if (!data || data.includes('$')) {
                saveProducts(DEFAULT_PRODUCTS);
                return DEFAULT_PRODUCTS;
            }
            return JSON.parse(data);
        } catch (e) {
            return DEFAULT_PRODUCTS;
        }
    }

    function saveProducts(products) {
        localStorage.setItem(PRODUCTS_KEY, JSON.stringify(products));
    }

    function getOrders() {
        try {
            const data = localStorage.getItem(ORDERS_KEY);
            if (!data || data.includes('$')) {
                saveOrders(DEFAULT_ORDERS);
                return DEFAULT_ORDERS;
            }
            return JSON.parse(data);
        } catch (e) {
            return DEFAULT_ORDERS;
        }
    }

    function saveOrders(orders) {
        localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));
    }

    function getCurrentUser() {
        try {
            const data = localStorage.getItem(SESSION_KEY);
            return data ? JSON.parse(data) : null;
        } catch (e) {
            return null;
        }
    }

    function setCurrentUser(user) {
        if (user) {
            localStorage.setItem(SESSION_KEY, JSON.stringify({
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role || 'user',
                joined: user.joined || new Date().toISOString().split('T')[0],
                avatarColor: user.avatarColor || '#1d1d1b'
            }));
        } else {
            localStorage.removeItem(SESSION_KEY);
        }
    }

    function logoutUser() {
        setCurrentUser(null);
        showToast('Logged out successfully', 'info');
        setTimeout(() => {
            if (window.location.hash === '#profile' || window.location.hash === '#admin' || window.location.hash === '#checkout') {
                window.location.hash = '#auth';
            } else if (window.location.pathname.endsWith('profile.html') || window.location.pathname.endsWith('admin.html')) {
                window.location.href = 'auth.html';
            } else {
                window.location.reload();
            }
        }, 800);
    }

    // Toast notification utility
    function showToast(message, type = 'info') {
        let container = document.getElementById('toast-container');
        if (!container) {
            container = document.createElement('div');
            container.id = 'toast-container';
            container.className = 'toast-container';
            document.body.appendChild(container);
        }

        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        
        let icon = 'ℹ️';
        if (type === 'success') icon = '✓';
        if (type === 'error') icon = '✕';
        if (type === 'warning') icon = '⚠️';

        toast.innerHTML = `<span class="toast-icon">${icon}</span> <span class="toast-message">${message}</span>`;
        container.appendChild(toast);

        setTimeout(() => {
            toast.classList.add('toast-show');
        }, 10);

        setTimeout(() => {
            toast.classList.remove('toast-show');
            setTimeout(() => {
                toast.remove();
            }, 300);
        }, 3500);
    }

    // UNIFIED SINGLE URL SPA HASH ROUTER
    function initSpaRouter() {
        const spaViews = document.querySelectorAll('.spa-view');
        if (spaViews.length === 0) return;

        function handleRoute() {
            let hash = window.location.hash.replace('#', '') || 'home';
            
            let routeName = hash;
            let queryParams = {};
            if (hash.includes('?')) {
                const parts = hash.split('?');
                routeName = parts[0];
                const searchParams = new URLSearchParams(parts[1]);
                searchParams.forEach((val, key) => queryParams[key] = val);
            }

            const targetView = document.getElementById(`view-${routeName}`) || document.getElementById('view-home');

            spaViews.forEach(v => v.classList.remove('active'));
            if (targetView) {
                targetView.classList.add('active');
            }

            document.querySelectorAll('.nav-hash-link').forEach(link => {
                const linkHash = link.getAttribute('href').replace('#', '');
                if (linkHash === routeName) {
                    link.classList.add('active');
                } else {
                    link.classList.remove('active');
                }
            });

            if (routeName === 'catalog') {
                renderWelcomeBanner();
                renderDynamicCatalog();
            } else if (routeName === 'checkout') {
                const currentUser = getCurrentUser();
                if (!currentUser) {
                    const targetProdId = queryParams.id || '';
                    if (targetProdId) {
                        sessionStorage.setItem('pending_checkout_id', targetProdId);
                    }
                    showToast('Please sign in or create an account to complete your purchase.', 'warning');
                    window.location.hash = '#auth?mode=login';
                    return;
                }
                initCheckoutPage(queryParams.id);
            } else if (routeName === 'profile') {
                initProfilePage();
            } else if (routeName === 'admin') {
                initAdminPage();
            }

            window.scrollTo({ top: 0, behavior: 'smooth' });
        }

        window.addEventListener('hashchange', handleRoute);
        handleRoute();
    }

    // Update Header Navigation across all pages dynamically
    function renderNavAuth() {
        const navLinks = document.querySelector('.nav-links');
        if (!navLinks) return;

        let authItem = document.getElementById('nav-auth-item');
        if (!authItem) {
            authItem = document.createElement('div');
            authItem.id = 'nav-auth-item';
            authItem.className = 'nav-auth-item';
            navLinks.appendChild(authItem);
        }

        const currentUser = getCurrentUser();

        if (currentUser) {
            const initials = currentUser.name
                ? currentUser.name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2)
                : 'U';

            const isAdmin = currentUser.role === 'admin';
            const adminBadgeHtml = isAdmin
                ? `<span class="admin-nav-badge">ADMIN</span>`
                : '';

            const adminLinkHtml = isAdmin
                ? `<a href="#admin" class="dropdown-item dropdown-admin-link">🛠️ Admin Dashboard</a>`
                : '';

            authItem.innerHTML = `
                <div class="user-dropdown-wrapper">
                    <button type="button" class="user-avatar-btn ${isAdmin ? 'admin-avatar-border' : ''}" id="user-menu-btn" aria-label="User Account Menu">
                        <span class="avatar-circle">${initials}</span>
                        <span class="user-name-label">${currentUser.name.split(' ')[0]}</span>
                        ${adminBadgeHtml}
                        <span class="dropdown-arrow">▾</span>
                    </button>
                    <div class="user-dropdown-menu" id="user-dropdown-menu">
                        <div class="dropdown-user-info">
                            <strong>${currentUser.name} ${isAdmin ? '👑' : ''}</strong>
                            <small>${currentUser.email}</small>
                        </div>
                        <hr class="dropdown-divider">
                        ${adminLinkHtml}
                        <a href="#profile" class="dropdown-item">👤 Account Profile</a>
                        <a href="#catalog" class="dropdown-item">💻 Browse Catalog</a>
                        <hr class="dropdown-divider">
                        <button type="button" class="dropdown-item dropdown-logout-btn" id="header-logout-btn">
                            🚪 Sign Out
                        </button>
                    </div>
                </div>
            `;

            const menuBtn = authItem.querySelector('#user-menu-btn');
            const dropdown = authItem.querySelector('#user-dropdown-menu');
            const logoutBtn = authItem.querySelector('#header-logout-btn');

            if (menuBtn && dropdown) {
                menuBtn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    dropdown.classList.toggle('active');
                });

                document.addEventListener('click', (e) => {
                    if (!authItem.contains(e.target)) {
                        dropdown.classList.remove('active');
                    }
                });
            }

            if (logoutBtn) {
                logoutBtn.addEventListener('click', () => {
                    logoutUser();
                });
            }
        } else {
            authItem.innerHTML = `
                <a href="#auth" class="btn btn-small btn-primary auth-header-btn">
                    Login / Signup
                </a>
            `;
        }
    }

    // Dynamic Welcome Banner for Logged-In Users
    function renderWelcomeBanner() {
        const welcomeContainer = document.getElementById('member-welcome-banner');
        if (!welcomeContainer) return;

        const currentUser = getCurrentUser();

        if (currentUser) {
            const initials = currentUser.name
                ? currentUser.name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2)
                : 'U';

            welcomeContainer.innerHTML = `
                <div class="member-welcome-card">
                    <div class="welcome-left">
                        <div class="welcome-avatar">${initials}</div>
                        <div>
                            <h3>Welcome back, ${currentUser.name}! 🎉</h3>
                            <p>You are signed in as <strong>${currentUser.email}</strong>. Enjoy full store access & express 1-click checkout in Indian Rupees (₹).</p>
                        </div>
                    </div>
                    <div class="welcome-actions">
                        <a href="#profile" class="btn btn-small btn-primary">My Dashboard</a>
                        ${currentUser.role === 'admin' ? '<a href="#admin" class="btn btn-small btn-dark">Admin Panel</a>' : ''}
                    </div>
                </div>
            `;
            welcomeContainer.style.display = 'block';
        } else {
            welcomeContainer.innerHTML = `
                <div class="guest-welcome-card">
                    <div>
                        <h3>Explore Premium Laptops</h3>
                        <p>Sign in or create an account for exclusive member discounts and 1-click checkout in Indian Rupees (₹).</p>
                    </div>
                    <a href="#auth" class="btn btn-small btn-primary">Sign In / Register</a>
                </div>
            `;
            welcomeContainer.style.display = 'block';
        }
    }

    // Dynamic Catalog Renderer (Populates products from localStorage with ₹ currency)
    function renderDynamicCatalog(activeCategory = 'All') {
        const grid = document.getElementById('dynamic-catalog-grid');
        if (!grid) return;

        const products = getProducts();
        let filtered = products;

        if (activeCategory && activeCategory !== 'All') {
            filtered = products.filter(p => p.category.toLowerCase() === activeCategory.toLowerCase());
        }

        grid.innerHTML = '';

        if (filtered.length === 0) {
            grid.innerHTML = `<div class="no-products-msg"><p>No laptops found in category "${activeCategory}".</p></div>`;
            return;
        }

        filtered.forEach(prod => {
            const card = document.createElement('article');
            card.className = 'service-card catalog-product-card';

            card.innerHTML = `
                <div class="product-img-wrapper">
                    <img src="${prod.image}" alt="${prod.name}" class="catalog-card-img" loading="lazy">
                    <span class="category-badge">${prod.category}</span>
                </div>
                <div class="product-card-body">
                    <h3>${prod.name}</h3>
                    <p class="product-specs">${prod.specs}</p>
                    <div class="service-price">${prod.price}</div>
                    <a href="#checkout?id=${prod.id}" class="btn btn-small btn-primary buy-now-btn">
                        ⚡ Buy Now
                    </a>
                </div>
            `;

            grid.appendChild(card);
        });
    }

    // DEDICATED CHECKOUT PAGE INITIALIZATION (Indian Rupees ₹)
    function initCheckoutPage(overrideProdId) {
        const checkoutContainer = document.getElementById('checkout-page-container');
        if (!checkoutContainer) return;

        const urlParams = new URLSearchParams(window.location.search);
        const prodId = overrideProdId || urlParams.get('id');

        const products = getProducts();
        let product = products.find(p => p.id === prodId);

        if (!product) {
            product = products[0];
        }

        let basePrice = 89990;
        if (product.numericPrice) {
            basePrice = product.numericPrice;
        } else {
            const parsed = parseFloat(product.price.replace(/[^0-9.]/g, ''));
            if (!isNaN(parsed)) basePrice = parsed;
        }

        let discountAmount = 0;

        const imgEl = document.getElementById('chk-prod-img');
        const nameEl = document.getElementById('chk-prod-name');
        const catEl = document.getElementById('chk-prod-cat');
        const specsEl = document.getElementById('chk-prod-specs');
        const subtotalEl = document.getElementById('chk-subtotal-price');
        const discountEl = document.getElementById('chk-discount-price');
        const finalPriceEl = document.getElementById('chk-final-price');

        if (imgEl) imgEl.src = product.image;
        if (nameEl) nameEl.textContent = product.name;
        if (catEl) catEl.textContent = product.category;
        if (specsEl) specsEl.textContent = product.specs;

        function updatePriceDisplay() {
            const finalTotal = Math.max(0, basePrice - discountAmount);
            if (subtotalEl) subtotalEl.textContent = formatINR(basePrice);
            if (discountEl) discountEl.textContent = `-${formatINR(discountAmount)}`;
            if (finalPriceEl) finalPriceEl.textContent = formatINR(finalTotal);
        }

        updatePriceDisplay();

        const currentUser = getCurrentUser();
        const nameInput = document.getElementById('chk-name');
        const emailInput = document.getElementById('chk-email');

        if (currentUser) {
            if (nameInput) nameInput.value = currentUser.name;
            if (emailInput) emailInput.value = currentUser.email;
        }

        const paymentCards = document.querySelectorAll('.payment-method-card');
        paymentCards.forEach(card => {
            card.addEventListener('click', () => {
                paymentCards.forEach(c => c.classList.remove('active'));
                card.classList.add('active');
                const radio = card.querySelector('input[type="radio"]');
                if (radio) radio.checked = true;
            });
        });

        const promoBtn = document.getElementById('chk-apply-promo-btn');
        const promoInput = document.getElementById('chk-promo-input');
        const promoMsg = document.getElementById('promo-msg');

        if (promoBtn && promoInput) {
            promoBtn.addEventListener('click', () => {
                const code = promoInput.value.trim().toUpperCase();
                if (code === 'VERTEX10' || code === 'INDIA10') {
                    discountAmount = basePrice * 0.10;
                    updatePriceDisplay();
                    if (promoMsg) {
                        promoMsg.textContent = `✓ Promo Code ${code} applied (10% OFF)!`;
                        promoMsg.style.color = '#27ae60';
                    }
                    showToast('10% discount applied!', 'success');
                } else if (code === '') {
                    showToast('Please enter a promo code.', 'warning');
                } else {
                    if (promoMsg) {
                        promoMsg.textContent = '✕ Invalid promo code. Try VERTEX10 or INDIA10';
                        promoMsg.style.color = '#e74c3c';
                    }
                    showToast('Invalid promo code.', 'error');
                }
            });
        }

        const checkoutForm = document.getElementById('checkout-order-form');
        if (checkoutForm) {
            checkoutForm.addEventListener('submit', (e) => {
                e.preventDefault();

                const name = nameInput ? nameInput.value.trim() : 'Guest Customer';
                const email = emailInput ? emailInput.value.trim() : 'guest@example.com';
                const address = document.getElementById('chk-address').value.trim();
                const city = document.getElementById('chk-city').value.trim();
                const zip = document.getElementById('chk-zip').value.trim();

                if (!name || !email || !address || !city) {
                    showToast('Please complete all shipping details.', 'warning');
                    return;
                }

                const fullAddress = `${address}, ${city} ${zip}`;
                const finalTotalStr = formatINR(basePrice - discountAmount);
                const orderId = 'ORD-' + Math.floor(1000 + Math.random() * 9000);

                const orders = getOrders();
                const newOrder = {
                    id: orderId,
                    userId: currentUser ? currentUser.id : 'usr_guest',
                    userEmail: email,
                    userName: name,
                    productName: product.name,
                    price: finalTotalStr,
                    date: new Date().toISOString().split('T')[0],
                    status: 'Confirmed',
                    address: fullAddress
                };

                orders.unshift(newOrder);
                saveOrders(orders);

                const mainView = document.getElementById('checkout-main-view');
                const successView = document.getElementById('checkout-success-view');

                const receiptId = document.getElementById('receipt-order-id');
                const receiptProd = document.getElementById('receipt-product-name');
                const receiptTotal = document.getElementById('receipt-total-price');
                const receiptAddr = document.getElementById('receipt-address');

                if (receiptId) receiptId.textContent = `#${orderId}`;
                if (receiptProd) receiptProd.textContent = product.name;
                if (receiptTotal) receiptTotal.textContent = finalTotalStr;
                if (receiptAddr) receiptAddr.textContent = fullAddress;

                if (mainView) mainView.style.display = 'none';
                if (successView) successView.style.display = 'block';

                showToast(`Order #${orderId} confirmed successfully!`, 'success');
            });
        }
    }

    // Category Filter Listeners
    function initCategoryFilters() {
        const filterBtns = document.querySelectorAll('.cat-filter-btn');
        if (filterBtns.length === 0) return;

        filterBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                filterBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                renderDynamicCatalog(btn.dataset.category);
            });
        });
    }

    // Auth Page Form Handlers
    function initAuthPage() {
        const authContainer = document.getElementById('auth-page-container');
        if (!authContainer) return;

        const tabBtns = document.querySelectorAll('.auth-tab-btn');
        const loginForm = document.getElementById('login-form');
        const signupForm = document.getElementById('signup-form');
        const formTitle = document.getElementById('auth-form-title');
        const formSubtitle = document.getElementById('auth-form-subtitle');

        const urlParams = new URLSearchParams(window.location.search);
        let mode = urlParams.get('mode') || 'login';

        function switchTab(targetMode) {
            tabBtns.forEach(btn => {
                if (btn.dataset.tab === targetMode) {
                    btn.classList.add('active');
                } else {
                    btn.classList.remove('active');
                }
            });

            if (targetMode === 'login') {
                loginForm.style.display = 'grid';
                signupForm.style.display = 'none';
                if (formTitle) formTitle.textContent = 'Welcome Back';
                if (formSubtitle) formSubtitle.textContent = 'Sign in to access your Vertex account';
            } else {
                loginForm.style.display = 'none';
                signupForm.style.display = 'grid';
                if (formTitle) formTitle.textContent = 'Create an Account';
                if (formSubtitle) formSubtitle.textContent = 'Join Vertex Laptops for exclusive laptop deals & support';
            }
        }

        tabBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                switchTab(btn.dataset.tab);
            });
        });

        switchTab(mode);

        document.querySelectorAll('.password-toggle-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const targetId = btn.dataset.target;
                const input = document.getElementById(targetId);
                if (input) {
                    if (input.type === 'password') {
                        input.type = 'text';
                        btn.textContent = '👁️';
                    } else {
                        input.type = 'password';
                        btn.textContent = '🔒';
                    }
                }
            });
        });

        const adminLoginBtn = document.getElementById('admin-login-btn');

        if (adminLoginBtn) {
            adminLoginBtn.addEventListener('click', () => {
                switchTab('login');
                const emailInput = document.getElementById('login-email');
                const passInput = document.getElementById('login-password');
                if (emailInput && passInput) {
                    emailInput.value = 'admin@vertex.com';
                    passInput.value = 'Admin123!';
                    showToast('Admin credentials auto-filled. Click Sign In!', 'info');
                }
            });
        }

        if (loginForm) {
            loginForm.addEventListener('submit', async (e) => {
                e.preventDefault();

                const email = document.getElementById('login-email').value.trim();
                const password = document.getElementById('login-password').value;

                if (!email || !password) {
                    showToast('Please enter both email and password', 'warning');
                    return;
                }

                // If Firebase is active & configured, attempt Firebase login
                if (window.VertexFirebase && window.VertexFirebase.isConfigured()) {
                    try {
                        const userCred = await window.VertexFirebase.signIn(email, password);
                        const fbUser = userCred.user;
                        const userObj = {
                            id: fbUser.uid,
                            name: fbUser.displayName || email.split('@')[0],
                            email: fbUser.email,
                            role: 'user',
                            joined: new Date().toISOString().split('T')[0],
                            avatarColor: '#1d1d1b'
                        };
                        setCurrentUser(userObj);
                        showToast(`Welcome back, ${userObj.name}! (Firebase Auth)`, 'success');
                        setTimeout(() => {
                            const pendingProdId = sessionStorage.getItem('pending_checkout_id');
                            if (pendingProdId) {
                                sessionStorage.removeItem('pending_checkout_id');
                                if (document.querySelector('.spa-view')) {
                                    window.location.hash = `#checkout?id=${pendingProdId}`;
                                } else {
                                    window.location.href = `checkout.html?id=${pendingProdId}`;
                                }
                            } else {
                                if (document.querySelector('.spa-view')) {
                                    window.location.hash = '#catalog';
                                } else {
                                    window.location.href = 'catalog.html?welcome=true';
                                }
                            }
                        }, 900);
                        return;
                    } catch (fbErr) {
                        console.warn("Firebase Auth sign-in failed, checking local users fallback...", fbErr);
                    }
                }

                const users = getUsers();
                const user = users.find(u => u.email.toLowerCase() === email.toLowerCase());

                if (!user || user.password !== password) {
                    showToast('Invalid email or password.', 'error');
                    return;
                }

                setCurrentUser(user);
                showToast(`Welcome back, ${user.name}! Redirecting...`, 'success');
                setTimeout(() => {
                    const pendingProdId = sessionStorage.getItem('pending_checkout_id');
                    if (pendingProdId) {
                        sessionStorage.removeItem('pending_checkout_id');
                        if (document.querySelector('.spa-view')) {
                            window.location.hash = `#checkout?id=${pendingProdId}`;
                        } else {
                            window.location.href = `checkout.html?id=${pendingProdId}`;
                        }
                    } else if (user.role === 'admin') {
                        if (document.querySelector('.spa-view')) {
                            window.location.hash = '#admin';
                        } else {
                            window.location.href = 'admin.html';
                        }
                    } else {
                        if (document.querySelector('.spa-view')) {
                            window.location.hash = '#catalog';
                        } else {
                            window.location.href = 'catalog.html?welcome=true';
                        }
                    }
                }, 900);
            });
        }

        if (signupForm) {
            signupForm.addEventListener('submit', async (e) => {
                e.preventDefault();

                const name = document.getElementById('signup-name').value.trim();
                const email = document.getElementById('signup-email').value.trim();
                const password = document.getElementById('signup-password').value;
                const confirmPassword = document.getElementById('signup-confirm-password').value;
                const terms = document.getElementById('signup-terms');

                if (!name || !email || !password || !confirmPassword) {
                    showToast('Please fill out all required fields.', 'warning');
                    return;
                }

                if (!terms || !terms.checked) {
                    showToast('You must agree to the Terms of Service.', 'warning');
                    return;
                }

                if (password !== confirmPassword) {
                    showToast('Passwords do not match.', 'error');
                    return;
                }

                // If Firebase is active & configured, attempt Firebase signup
                if (window.VertexFirebase && window.VertexFirebase.isConfigured()) {
                    try {
                        const userCred = await window.VertexFirebase.signUp(email, password, name);
                        const fbUser = userCred.user;
                        const newUser = {
                            id: fbUser.uid,
                            name: name,
                            email: email,
                            role: 'user',
                            joined: new Date().toISOString().split('T')[0],
                            avatarColor: '#1d1d1b'
                        };
                        const users = getUsers();
                        users.push(newUser);
                        saveUsers(users);
                        setCurrentUser(newUser);

                        showToast('Account created with Firebase Auth! Redirecting...', 'success');
                        setTimeout(() => {
                            const pendingProdId = sessionStorage.getItem('pending_checkout_id');
                            if (pendingProdId) {
                                sessionStorage.removeItem('pending_checkout_id');
                                if (document.querySelector('.spa-view')) {
                                    window.location.hash = `#checkout?id=${pendingProdId}`;
                                } else {
                                    window.location.href = `checkout.html?id=${pendingProdId}`;
                                }
                            } else {
                                if (document.querySelector('.spa-view')) {
                                    window.location.hash = '#catalog';
                                } else {
                                    window.location.href = 'catalog.html?welcome=true';
                                }
                            }
                        }, 900);
                        return;
                    } catch (fbErr) {
                        console.warn("Firebase Auth sign-up failed, using local registration...", fbErr);
                    }
                }

                const users = getUsers();
                if (users.some(u => u.email.toLowerCase() === email.toLowerCase())) {
                    showToast('An account with this email already exists.', 'warning');
                    return;
                }

                const newUser = {
                    id: 'usr_' + Date.now(),
                    name: name,
                    email: email,
                    password: password,
                    role: 'user',
                    joined: new Date().toISOString().split('T')[0],
                    avatarColor: '#1d1d1b'
                };

                users.push(newUser);
                saveUsers(users);
                setCurrentUser(newUser);

                showToast('Account created successfully! Redirecting...', 'success');
                setTimeout(() => {
                    const pendingProdId = sessionStorage.getItem('pending_checkout_id');
                    if (pendingProdId) {
                        sessionStorage.removeItem('pending_checkout_id');
                        if (document.querySelector('.spa-view')) {
                            window.location.hash = `#checkout?id=${pendingProdId}`;
                        } else {
                            window.location.href = `checkout.html?id=${pendingProdId}`;
                        }
                    } else {
                        if (document.querySelector('.spa-view')) {
                            window.location.hash = '#catalog';
                        } else {
                            window.location.href = 'catalog.html?welcome=true';
                        }
                    }
                }, 900);
            });
        }
    }

    // User Profile Dashboard Initialization
    function initProfilePage() {
        const profileContainer = document.getElementById('profile-page-container');
        if (!profileContainer) return;

        const currentUser = getCurrentUser();

        if (!currentUser) {
            showToast('Please log in to view your profile.', 'warning');
            setTimeout(() => {
                if (document.querySelector('.spa-view')) {
                    window.location.hash = '#auth';
                } else {
                    window.location.href = 'auth.html?mode=login';
                }
            }, 800);
            return;
        }

        const initials = currentUser.name
            ? currentUser.name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2)
            : 'U';

        const profileBadge = document.getElementById('profile-avatar-badge');
        const profileName = document.getElementById('profile-user-name');
        const profileEmail = document.getElementById('profile-user-email');
        const profileJoined = document.getElementById('profile-user-joined');

        if (profileBadge) profileBadge.textContent = initials;
        if (profileName) profileName.textContent = currentUser.name + (currentUser.role === 'admin' ? ' (Admin)' : '');
        if (profileEmail) profileEmail.textContent = currentUser.email;
        if (profileJoined) profileJoined.textContent = `Role: ${(currentUser.role || 'user').toUpperCase()} • Joined ${currentUser.joined || '2026'}`;

        const editNameInput = document.getElementById('edit-name');
        const editEmailInput = document.getElementById('edit-email');

        if (editNameInput) editNameInput.value = currentUser.name;
        if (editEmailInput) editEmailInput.value = currentUser.email;

        const ordersTbody = document.getElementById('profile-orders-tbody');
        if (ordersTbody) {
            const allOrders = getOrders();
            const userOrders = allOrders.filter(o => o.userId === currentUser.id || o.userEmail.toLowerCase() === currentUser.email.toLowerCase());

            ordersTbody.innerHTML = '';
            if (userOrders.length === 0) {
                ordersTbody.innerHTML = `<tr><td colspan="4" style="text-align: center; color: #777;">No orders placed yet. <a href="#catalog">Browse Catalog</a></td></tr>`;
            } else {
                userOrders.forEach(ord => {
                    const tr = document.createElement('tr');
                    tr.innerHTML = `
                        <td><strong>${ord.productName}</strong></td>
                        <td>${ord.price}</td>
                        <td>${ord.date}</td>
                        <td><span class="order-badge-confirmed">${ord.status || 'Confirmed'}</span></td>
                    `;
                    ordersTbody.appendChild(tr);
                });
            }
        }

        const editForm = document.getElementById('profile-edit-form');
        if (editForm) {
            editForm.addEventListener('submit', (e) => {
                e.preventDefault();

                const newName = editNameInput.value.trim();
                const newPassword = document.getElementById('edit-password').value;

                if (!newName) {
                    showToast('Name cannot be empty.', 'warning');
                    return;
                }

                const users = getUsers();
                const userIdx = users.findIndex(u => u.id === currentUser.id || u.email === currentUser.email);

                if (userIdx !== -1) {
                    users[userIdx].name = newName;
                    if (newPassword && newPassword.length >= 6) {
                        users[userIdx].password = newPassword;
                    }

                    saveUsers(users);
                    setCurrentUser(users[userIdx]);

                    if (profileName) profileName.textContent = newName;
                    if (profileBadge) {
                        profileBadge.textContent = newName.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2);
                    }

                    renderNavAuth();
                    showToast('Profile updated successfully!', 'success');
                    document.getElementById('edit-password').value = '';
                }
            });
        }

        const profileLogoutBtn = document.getElementById('profile-logout-btn');
        if (profileLogoutBtn) {
            profileLogoutBtn.addEventListener('click', () => {
                logoutUser();
            });
        }
    }

    // EXPORT & IMPORT CONFIGURATION SYSTEM
    function exportSystemConfig() {
        const fullBackup = {
            exportDate: new Date().toISOString(),
            config: getConfig(),
            users: getUsers(),
            products: getProducts(),
            orders: getOrders()
        };

        const jsonStr = JSON.stringify(fullBackup, null, 2);
        const blob = new Blob([jsonStr], { type: 'application/json' });
        const url = URL.createObjectURL(blob);

        const a = document.createElement('a');
        a.href = url;
        a.download = `vertex_system_config_${Date.now()}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);

        showToast('System configuration exported successfully!', 'success');
    }

    function importSystemConfig(jsonString) {
        try {
            const data = JSON.parse(jsonString);
            if (data.users && Array.isArray(data.users)) saveUsers(data.users);
            if (data.products && Array.isArray(data.products)) saveProducts(data.products);
            if (data.orders && Array.isArray(data.orders)) saveOrders(data.orders);
            if (data.config) saveConfig(data.config);

            showToast('System configuration imported successfully! Reloading...', 'success');
            setTimeout(() => {
                window.location.reload();
            }, 1000);
        } catch (e) {
            showToast('Invalid JSON Configuration format.', 'error');
        }
    }

    function factoryResetSystem() {
        localStorage.clear();
        autoConfigureSystem();
        showToast('Factory Reset Complete! Restored Indian Rupee defaults.', 'info');
        setTimeout(() => {
            window.location.href = 'index.html';
        }, 1000);
    }

    function seedDemoData() {
        saveProducts([
            ...DEFAULT_PRODUCTS,
            {
                id: 'prod_106',
                name: 'Vertex Creator Pro OLED',
                category: 'Workstations',
                price: '₹1,89,990',
                numericPrice: 189990,
                specs: 'Intel i9 14th Gen, RTX 4080 12GB, 32GB RAM, 2TB SSD',
                image: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=600&q=80'
            }
        ]);
        showToast('Auto-seeded catalog with extended laptop models in Indian Rupees (₹)!', 'success');
    }

    // ADMIN DASHBOARD PAGE LOGIC & BOOKED ORDERS MANAGEMENT
    function initAdminPage() {
        const adminContainer = document.getElementById('admin-page-container');
        if (!adminContainer) return;

        const currentUser = getCurrentUser();

        if (!currentUser || currentUser.role !== 'admin') {
            showToast('Access denied. Administrator privileges required.', 'error');
            setTimeout(() => {
                if (document.querySelector('.spa-view')) {
                    window.location.hash = '#auth';
                } else {
                    window.location.href = 'auth.html?mode=login';
                }
            }, 800);
            return;
        }

        const tabBtns = document.querySelectorAll('.admin-tab-btn');
        const tabContents = document.querySelectorAll('.admin-tab-content');

        tabBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                const target = btn.dataset.admintab;
                tabBtns.forEach(b => b.classList.remove('active'));
                tabContents.forEach(c => c.style.display = 'none');

                btn.classList.add('active');
                const contentEl = document.getElementById(`admin-tab-${target}`);
                if (contentEl) contentEl.style.display = 'block';
            });
        });

        function renderKpis() {
            const users = getUsers();
            const products = getProducts();
            const orders = getOrders();
            const adminCount = users.filter(u => u.role === 'admin').length;

            const totalUsersEl = document.getElementById('kpi-total-users');
            const totalProdsEl = document.getElementById('kpi-total-products');
            const totalOrdersEl = document.getElementById('kpi-total-orders');
            const totalAdminsEl = document.getElementById('kpi-total-admins');

            if (totalUsersEl) totalUsersEl.textContent = users.length;
            if (totalProdsEl) totalProdsEl.textContent = products.length;
            if (totalOrdersEl) totalOrdersEl.textContent = orders.length;
            if (totalAdminsEl) totalAdminsEl.textContent = adminCount;
        }

        function renderUsersTable() {
            const tbody = document.getElementById('admin-users-tbody');
            if (!tbody) return;

            const users = getUsers();
            tbody.innerHTML = '';

            users.forEach(u => {
                const tr = document.createElement('tr');
                const isCurrent = u.id === currentUser.id;
                const roleBadgeClass = u.role === 'admin' ? 'role-badge-admin' : 'role-badge-user';

                tr.innerHTML = `
                    <td>
                        <strong>${u.name}</strong>
                        ${isCurrent ? ' <small>(You)</small>' : ''}
                    </td>
                    <td>${u.email}</td>
                    <td><span class="role-badge ${roleBadgeClass}">${(u.role || 'user').toUpperCase()}</span></td>
                    <td>${u.joined || 'N/A'}</td>
                    <td>
                        <div class="table-actions">
                            <button type="button" class="btn-table btn-table-role" data-id="${u.id}" ${isCurrent ? 'disabled' : ''}>
                                ${u.role === 'admin' ? 'Demote to User' : 'Make Admin'}
                            </button>
                            <button type="button" class="btn-table btn-table-danger" data-id="${u.id}" ${isCurrent ? 'disabled' : ''}>
                                Delete
                            </button>
                        </div>
                    </td>
                `;
                tbody.appendChild(tr);
            });

            tbody.querySelectorAll('.btn-table-role').forEach(btn => {
                btn.addEventListener('click', () => {
                    const uid = btn.dataset.id;
                    const uList = getUsers();
                    const targetU = uList.find(x => x.id === uid);

                    if (targetU) {
                        targetU.role = targetU.role === 'admin' ? 'user' : 'admin';
                        saveUsers(uList);
                        showToast(`Updated ${targetU.name}'s role to ${targetU.role.toUpperCase()}`, 'success');
                        renderUsersTable();
                        renderKpis();
                    }
                });
            });

            tbody.querySelectorAll('.btn-table-danger').forEach(btn => {
                btn.addEventListener('click', () => {
                    const uid = btn.dataset.id;
                    let uList = getUsers();
                    const targetU = uList.find(x => x.id === uid);

                    if (targetU && confirm(`Are you sure you want to delete user "${targetU.name}"?`)) {
                        uList = uList.filter(x => x.id !== uid);
                        saveUsers(uList);
                        showToast(`Deleted user ${targetU.name}`, 'info');
                        renderUsersTable();
                        renderKpis();
                    }
                });
            });
        }

        // RENDER BOOKED ORDERS TABLE IN ADMIN DASHBOARD
        function renderOrdersTable() {
            const tbody = document.getElementById('admin-orders-tbody');
            if (!tbody) return;

            const orders = getOrders();
            tbody.innerHTML = '';

            if (orders.length === 0) {
                tbody.innerHTML = `<tr><td colspan="7" style="text-align: center; color: #777;">No customer orders booked yet.</td></tr>`;
                return;
            }

            orders.forEach(ord => {
                const tr = document.createElement('tr');

                let statusBadgeClass = 'order-badge-confirmed';
                if (ord.status === 'Shipped') statusBadgeClass = 'role-badge-user';
                if (ord.status === 'Processing') statusBadgeClass = 'role-badge-admin';

                tr.innerHTML = `
                    <td><strong>#${ord.id}</strong></td>
                    <td>
                        <strong>${ord.userName || 'Customer'}</strong><br>
                        <small style="color: #666;">${ord.userEmail || ''}</small>
                    </td>
                    <td><strong>${ord.productName}</strong></td>
                    <td><strong style="color: #1d1d1b;">${ord.price}</strong></td>
                    <td><small>${ord.address || 'N/A'}</small></td>
                    <td>${ord.date || 'N/A'}</td>
                    <td><span class="${statusBadgeClass}">${ord.status || 'Confirmed'}</span></td>
                    <td>
                        <div class="table-actions">
                            <button type="button" class="btn-table btn-table-role toggle-order-status-btn" data-id="${ord.id}">
                                Update Status
                            </button>
                            <button type="button" class="btn-table btn-table-danger delete-order-btn" data-id="${ord.id}">
                                Delete Order
                            </button>
                        </div>
                    </td>
                `;
                tbody.appendChild(tr);
            });

            tbody.querySelectorAll('.toggle-order-status-btn').forEach(btn => {
                btn.addEventListener('click', () => {
                    const oid = btn.dataset.id;
                    const oList = getOrders();
                    const targetO = oList.find(x => x.id === oid);

                    if (targetO) {
                        if (!targetO.status || targetO.status === 'Confirmed') targetO.status = 'Shipped';
                        else if (targetO.status === 'Shipped') targetO.status = 'Delivered';
                        else targetO.status = 'Confirmed';

                        saveOrders(oList);
                        showToast(`Updated Order #${targetO.id} status to ${targetO.status}`, 'success');
                        renderOrdersTable();
                        renderKpis();
                    }
                });
            });

            tbody.querySelectorAll('.delete-order-btn').forEach(btn => {
                btn.addEventListener('click', () => {
                    const oid = btn.dataset.id;
                    let oList = getOrders();
                    const targetO = oList.find(x => x.id === oid);

                    if (targetO && confirm(`Are you sure you want to delete order #${targetO.id}?`)) {
                        oList = oList.filter(x => x.id !== oid);
                        saveOrders(oList);
                        showToast(`Order #${oid} deleted.`, 'info');
                        renderOrdersTable();
                        renderKpis();
                    }
                });
            });
        }

        function renderProductsTable() {
            const tbody = document.getElementById('admin-products-tbody');
            if (!tbody) return;

            const products = getProducts();
            tbody.innerHTML = '';

            products.forEach(p => {
                const tr = document.createElement('tr');
                tr.innerHTML = `
                    <td>
                        <div class="product-cell-info">
                            <img src="${p.image}" alt="${p.name}" class="table-prod-img">
                            <div>
                                <strong>${p.name}</strong>
                                <small>${p.specs}</small>
                            </div>
                        </div>
                    </td>
                    <td><span class="category-tag">${p.category}</span></td>
                    <td><strong>${p.price}</strong></td>
                    <td>
                        <button type="button" class="btn-table btn-table-danger delete-prod-btn" data-id="${p.id}">
                            Delete Product
                        </button>
                    </td>
                `;
                tbody.appendChild(tr);
            });

            tbody.querySelectorAll('.delete-prod-btn').forEach(btn => {
                btn.addEventListener('click', () => {
                    const pid = btn.dataset.id;
                    let pList = getProducts();
                    const targetP = pList.find(x => x.id === pid);

                    if (targetP && confirm(`Are you sure you want to delete "${targetP.name}"?`)) {
                        pList = pList.filter(x => x.id !== pid);
                        saveProducts(pList);
                        showToast(`Product "${targetP.name}" deleted.`, 'info');
                        renderProductsTable();
                        renderKpis();
                    }
                });
            });
        }

        const exportConfigBtn = document.getElementById('btn-export-config');
        const importConfigBtn = document.getElementById('btn-import-config');
        const importFileInput = document.getElementById('import-file-input');
        const seedDataBtn = document.getElementById('btn-seed-data');
        const factoryResetBtn = document.getElementById('btn-factory-reset');

        if (exportConfigBtn) {
            exportConfigBtn.addEventListener('click', () => {
                exportSystemConfig();
            });
        }

        if (importConfigBtn && importFileInput) {
            importConfigBtn.addEventListener('click', () => {
                importFileInput.click();
            });

            importFileInput.addEventListener('change', (e) => {
                const file = e.target.files[0];
                if (!file) return;

                const reader = new FileReader();
                reader.onload = (evt) => {
                    importSystemConfig(evt.target.result);
                };
                reader.readAsText(file);
            });
        }

        if (seedDataBtn) {
            seedDataBtn.addEventListener('click', () => {
                seedDemoData();
                renderProductsTable();
                renderOrdersTable();
                renderKpis();
            });
        }

        if (factoryResetBtn) {
            factoryResetBtn.addEventListener('click', () => {
                if (confirm('WARNING: This will clear all custom users, products, and restore factory defaults! Continue?')) {
                    factoryResetSystem();
                }
            });
        }

        const addProductForm = document.getElementById('admin-add-product-form');
        if (addProductForm) {
            addProductForm.addEventListener('submit', (e) => {
                e.preventDefault();

                const name = document.getElementById('prod-name').value.trim();
                const category = document.getElementById('prod-category').value;
                const price = document.getElementById('prod-price').value.trim();
                const specs = document.getElementById('prod-specs').value.trim();
                let image = document.getElementById('prod-image').value.trim();

                if (!name || !price || !specs) {
                    showToast('Please fill out all required product fields.', 'warning');
                    return;
                }

                if (!image) {
                    image = 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=600&q=80';
                }

                const products = getProducts();
                const cfg = getConfig();
                const curr = cfg.currencySymbol || '₹';

                const newProduct = {
                    id: 'prod_' + Date.now(),
                    name: name,
                    category: category,
                    price: price.startsWith(curr) ? price : `${curr}${price}`,
                    specs: specs,
                    image: image
                };

                products.unshift(newProduct);
                saveProducts(products);

                showToast(`New laptop "${name}" added to catalog!`, 'success');
                addProductForm.reset();

                renderProductsTable();
                renderKpis();
            });
        }

        const addUserForm = document.getElementById('admin-add-user-form');
        if (addUserForm) {
            addUserForm.addEventListener('submit', (e) => {
                e.preventDefault();

                const name = document.getElementById('new-usr-name').value.trim();
                const email = document.getElementById('new-usr-email').value.trim();
                const password = document.getElementById('new-usr-password').value;
                const role = document.getElementById('new-usr-role').value;

                if (!name || !email || !password) {
                    showToast('Please complete all new user fields.', 'warning');
                    return;
                }

                const users = getUsers();
                if (users.some(u => u.email.toLowerCase() === email.toLowerCase())) {
                    showToast('A user with this email already exists.', 'warning');
                    return;
                }

                const newUser = {
                    id: 'usr_' + Date.now(),
                    name: name,
                    email: email,
                    password: password,
                    role: role,
                    joined: new Date().toISOString().split('T')[0],
                    avatarColor: '#1d1d1b'
                };

                users.push(newUser);
                saveUsers(users);

                showToast(`User "${name}" created with role ${role.toUpperCase()}!`, 'success');
                addUserForm.reset();

                renderUsersTable();
                renderKpis();
            });
        }

        renderKpis();
        renderUsersTable();
        renderOrdersTable();
        renderProductsTable();
    }

    function initContactForm() {
        const contactForm = document.getElementById('contact-form');
        if (!contactForm) return;

        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const name = document.getElementById('contact-name').value.trim();
            const email = document.getElementById('contact-email').value.trim();
            const msg = document.getElementById('contact-message').value.trim();

            if (!name || !email || !msg) {
                showToast('Please fill out all contact fields.', 'warning');
                return;
            }

            showToast(`Thank you, ${name}! Your message has been sent to rahulchougule407@gmail.com`, 'success');
            contactForm.reset();
        });
    }

    // DOM Ready execution
    document.addEventListener('DOMContentLoaded', () => {
        autoConfigureSystem();
        renderNavAuth();
        renderWelcomeBanner();
        renderDynamicCatalog();
        initCategoryFilters();
        initAuthPage();
        initProfilePage();
        initAdminPage();
        initCheckoutPage();
        initContactForm();
        initSpaRouter();
    });

    // Expose helpers globally
    window.VertexAuth = {
        autoConfigureSystem,
        getUsers,
        getProducts,
        getOrders,
        getCurrentUser,
        setCurrentUser,
        logoutUser,
        exportSystemConfig,
        importSystemConfig,
        factoryResetSystem,
        seedDemoData,
        showToast
    };
})();
