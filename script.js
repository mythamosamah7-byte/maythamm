/* =========================================
   المنطق البرمجي (JavaScript)
   ========================================= */

// 1. البيانات الأولية
const defaultProducts = [
    { id: 1, name: "سماعة بلوتوث برو", price: 199, cat: "إلكترونيات", img: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400" },
    { id: 2, name: "ساعة ذكية رياضية", price: 250, cat: "إلكترونيات", img: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400" },
    { id: 3, name: "تيشيرت قطني فاخر", price: 85, cat: "ملابس", img: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=400" }
];

// إعدادات المتجر المتقدمة
const defaultSettings = {
    storeName: "ModernShop",
    logoUrl: "",
    bgImage: "",
    socialIcons: [],
    
    // الألوان العامة
    primaryColor: "#4f46e5",
    nameColor: "#4f46e5",
    
    headerColor: "#ffffff",
    headerOpacity: "90",
    
    cardColor: "#ffffff",
    cardOpacity: "90",

    // إعدادات التخصيص الدقيق
    cartBgColor: "#ffffff",
    cartOpacity: "100",
    
    iconBgColor: "#ffffff",
    iconOpacity: "50",

    prodBtnColor: "#f3f4f6",
    prodBtnOpacity: "100",

    // *** إعدادات ألوان عداد السلة (جديد) ***
    cartBadgeBg: "#ef4444",   // أحمر افتراضي
    cartBadgeText: "#ffffff"  // أبيض افتراضي
};

// استرجاع البيانات
let products = JSON.parse(localStorage.getItem('products')) || defaultProducts;
let storeSettings = JSON.parse(localStorage.getItem('storeSettings')) || defaultSettings;
let orders = JSON.parse(localStorage.getItem('orders')) || [];
let cart = [];
let currentUser = JSON.parse(sessionStorage.getItem('user')) || null;
let selectedIds = new Set();

// 2. التهيئة
document.addEventListener('DOMContentLoaded', () => {
    storeSettings = { ...defaultSettings, ...storeSettings };
    applyThemeSettings();
    if(currentUser) initApp();
    else document.getElementById('auth-overlay').style.display = 'flex';
});

function hexToRgba(hex, opacity) {
    if(!hex) hex = "#ffffff";
    let r = parseInt(hex.slice(1, 3), 16),
        g = parseInt(hex.slice(3, 5), 16),
        b = parseInt(hex.slice(5, 7), 16);
    return `rgba(${r}, ${g}, ${b}, ${opacity / 100})`;
}

// 3. تطبيق الثيم والألوان
function applyThemeSettings() {
    const root = document.documentElement;

    root.style.setProperty('--primary', storeSettings.primaryColor);
    root.style.setProperty('--title-color', storeSettings.nameColor);

    if(storeSettings.bgImage && storeSettings.bgImage.trim() !== "") {
        root.style.setProperty('--bg-image', `url('${storeSettings.bgImage}')`);
        document.body.classList.add('has-bg');
    } else {
        root.style.setProperty('--bg-image', 'none');
        document.body.classList.remove('has-bg');
    }

    // تطبيق الألوان والشفافية
    root.style.setProperty('--header-bg-dynamic', hexToRgba(storeSettings.headerColor, storeSettings.headerOpacity));
    root.style.setProperty('--card-bg-dynamic', hexToRgba(storeSettings.cardColor, storeSettings.cardOpacity));
    root.style.setProperty('--cart-bg-dynamic', hexToRgba(storeSettings.cartBgColor, storeSettings.cartOpacity));
    root.style.setProperty('--icon-bg-dynamic', hexToRgba(storeSettings.iconBgColor, storeSettings.iconOpacity));
    root.style.setProperty('--prod-btn-bg-dynamic', hexToRgba(storeSettings.prodBtnColor, storeSettings.prodBtnOpacity));

    // *** تطبيق ألوان عداد السلة (جديد) ***
    root.style.setProperty('--cart-badge-bg', storeSettings.cartBadgeBg);
    root.style.setProperty('--cart-badge-text', storeSettings.cartBadgeText);


    document.getElementById('store-title').innerText = storeSettings.storeName;
    document.getElementById('auth-store-name').innerText = `أهلاً بك في ${storeSettings.storeName}`;
    document.getElementById('page-title').innerText = storeSettings.storeName;
    
    const logoImg = document.getElementById('header-logo');
    if(storeSettings.logoUrl) {
        logoImg.src = storeSettings.logoUrl;
        logoImg.style.display = 'block';
    } else {
        logoImg.style.display = 'none';
    }

    renderFooterIcons();
}

function toggleAuthMode(mode) {
    document.querySelectorAll('.auth-tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.auth-form').forEach(f => f.classList.remove('active-form'));
    if(mode === 'login') {
        document.querySelector('button[onclick*="login"]').classList.add('active');
        document.getElementById('login-form').classList.add('active-form');
    } else {
        document.querySelector('button[onclick*="register"]').classList.add('active');
        document.getElementById('reg-form').classList.add('active-form');
    }
}

document.getElementById('login-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const u = document.getElementById('l-user').value;
    const p = document.getElementById('l-pass').value;
    if(u && p) {
        currentUser = { name: u, type: 'user' };
        sessionStorage.setItem('user', JSON.stringify(currentUser));
        initApp();
    }
});

function adminLogin() {
    const pass = prompt("كلمة مرور الإدارة");
    if(pass === '123') {
        currentUser = { name: 'المدير', type: 'admin' };
        sessionStorage.setItem('user', JSON.stringify(currentUser));
        initApp();
    } else {
        showToast('خطأ في كلمة المرور', 'error');
    }
}

function initApp() {
    document.getElementById('auth-overlay').style.display = 'none';
    document.getElementById('app').style.display = 'block';
    
    const firstLetter = currentUser.name.charAt(0).toUpperCase();
    document.getElementById('avatar-letter').innerText = firstLetter;
    document.getElementById('dropdown-name').innerText = currentUser.name;

    if(currentUser.type === 'admin') {
        document.getElementById('admin-panel').style.display = 'block';
        
        document.getElementById('set-name').value = storeSettings.storeName;
        document.getElementById('set-logo').value = storeSettings.logoUrl;
        document.getElementById('set-bg').value = storeSettings.bgImage;
        document.getElementById('set-primary-color').value = storeSettings.primaryColor;
        document.getElementById('set-name-color').value = storeSettings.nameColor;
        
        document.getElementById('set-header-color').value = storeSettings.headerColor;
        document.getElementById('set-header-opacity').value = storeSettings.headerOpacity;
        document.getElementById('val-header-op').innerText = storeSettings.headerOpacity + '%';

        document.getElementById('set-card-color').value = storeSettings.cardColor;
        document.getElementById('set-card-opacity').value = storeSettings.cardOpacity;
        document.getElementById('val-card-op').innerText = storeSettings.cardOpacity + '%';

        document.getElementById('set-cart-bg-color').value = storeSettings.cartBgColor;
        document.getElementById('set-cart-opacity').value = storeSettings.cartOpacity;
        document.getElementById('val-cart-op').innerText = storeSettings.cartOpacity + '%';

        document.getElementById('set-icon-bg-color').value = storeSettings.iconBgColor;
        document.getElementById('set-icon-opacity').value = storeSettings.iconOpacity;
        document.getElementById('val-icon-op').innerText = storeSettings.iconOpacity + '%';

        document.getElementById('set-prod-btn-color').value = storeSettings.prodBtnColor;
        document.getElementById('set-prod-btn-opacity').value = storeSettings.prodBtnOpacity;
        document.getElementById('val-prod-btn-op').innerText = storeSettings.prodBtnOpacity + '%';

        // *** تعبئة حقول ألوان عداد السلة (جديد) ***
        document.getElementById('set-badge-bg').value = storeSettings.cartBadgeBg;
        document.getElementById('set-badge-text').value = storeSettings.cartBadgeText;

        renderAdminSocialList();
        renderAdminOrders();
    }
    renderProducts();
}

function toggleUserMenu() {
    const menu = document.getElementById('user-dropdown');
    menu.classList.toggle('show');
}
window.onclick = function(event) {
    if (!event.target.closest('.user-profile-container')) {
        document.getElementById('user-dropdown').classList.remove('show');
    }
}
function logout() {
    sessionStorage.removeItem('user');
    location.reload();
}

// لوحة التحكم والإعدادات
document.getElementById('set-header-opacity').addEventListener('input', function() { document.getElementById('val-header-op').innerText = this.value + '%'; });
document.getElementById('set-card-opacity').addEventListener('input', function() { document.getElementById('val-card-op').innerText = this.value + '%'; });
document.getElementById('set-cart-opacity').addEventListener('input', function() { document.getElementById('val-cart-op').innerText = this.value + '%'; });
document.getElementById('set-icon-opacity').addEventListener('input', function() { document.getElementById('val-icon-op').innerText = this.value + '%'; });
document.getElementById('set-prod-btn-opacity').addEventListener('input', function() { document.getElementById('val-prod-btn-op').innerText = this.value + '%'; });

function saveThemeSettings() {
    storeSettings.storeName = document.getElementById('set-name').value;
    storeSettings.logoUrl = document.getElementById('set-logo').value;
    storeSettings.bgImage = document.getElementById('set-bg').value;
    
    storeSettings.primaryColor = document.getElementById('set-primary-color').value;
    storeSettings.nameColor = document.getElementById('set-name-color').value;
    
    storeSettings.headerColor = document.getElementById('set-header-color').value;
    storeSettings.headerOpacity = document.getElementById('set-header-opacity').value;
    
    storeSettings.cardColor = document.getElementById('set-card-color').value;
    storeSettings.cardOpacity = document.getElementById('set-card-opacity').value;

    storeSettings.cartBgColor = document.getElementById('set-cart-bg-color').value;
    storeSettings.cartOpacity = document.getElementById('set-cart-opacity').value;

    storeSettings.iconBgColor = document.getElementById('set-icon-bg-color').value;
    storeSettings.iconOpacity = document.getElementById('set-icon-opacity').value;

    storeSettings.prodBtnColor = document.getElementById('set-prod-btn-color').value;
    storeSettings.prodBtnOpacity = document.getElementById('set-prod-btn-opacity').value;

    // *** حفظ ألوان العداد الجديدة ***
    storeSettings.cartBadgeBg = document.getElementById('set-badge-bg').value;
    storeSettings.cartBadgeText = document.getElementById('set-badge-text').value;

    localStorage.setItem('storeSettings', JSON.stringify(storeSettings));
    applyThemeSettings();
    showToast('تم حفظ التغييرات وتطبيق الألوان!', 'success');
}

function switchAdminTab(tabName) {
    document.querySelectorAll('.admin-content').forEach(d => d.style.display = 'none');
    document.querySelectorAll('.admin-tab-btn').forEach(b => b.classList.remove('active'));
    
    if(tabName === 'products') {
        document.getElementById('admin-products').style.display = 'block';
        document.querySelectorAll('.admin-tab-btn')[0].classList.add('active');
    } else if(tabName === 'orders') {
        document.getElementById('admin-orders').style.display = 'block';
        document.querySelectorAll('.admin-tab-btn')[1].classList.add('active');
        renderAdminOrders();
    } else {
        document.getElementById('admin-settings').style.display = 'block';
        document.querySelectorAll('.admin-tab-btn')[2].classList.add('active');
    }
}

// --- إدارة أيقونات التواصل ---
function addSocialIcon() {
    const imgUrl = document.getElementById('new-social-img').value;
    const linkUrl = document.getElementById('new-social-link').value;
    if(imgUrl) {
        storeSettings.socialIcons.push({ img: imgUrl, link: linkUrl || '#' });
        localStorage.setItem('storeSettings', JSON.stringify(storeSettings));
        renderAdminSocialList(); renderFooterIcons();
        document.getElementById('new-social-img').value = '';
        document.getElementById('new-social-link').value = '';
    }
}
function deleteSocialIcon(idx) {
    storeSettings.socialIcons.splice(idx, 1);
    localStorage.setItem('storeSettings', JSON.stringify(storeSettings));
    renderAdminSocialList(); renderFooterIcons();
}
function renderAdminSocialList() {
    const container = document.getElementById('admin-social-icons-list');
    container.innerHTML = '';
    storeSettings.socialIcons.forEach((icon, idx) => {
        container.innerHTML += `<div class="admin-icon-item"><img src="${icon.img}"><div class="admin-icon-del" onclick="deleteSocialIcon(${idx})">×</div></div>`;
    });
}
function renderFooterIcons() {
    const socialCont = document.getElementById('footer-social-container');
    socialCont.innerHTML = '';
    storeSettings.socialIcons.forEach(icon => {
        socialCont.innerHTML += `<a href="${icon.link}" target="_blank"><img src="${icon.img}" class="f-icon"></a>`;
    });
}

// المنتجات والسلة
function renderProducts() {
    const grid = document.getElementById('products-grid');
    grid.innerHTML = '';
    document.getElementById('products-count-stat').innerText = products.length;

    const filtered = products.filter(p => {
        const searchMatch = p.name.includes(document.getElementById('search-inp').value);
        return searchMatch;
    });

    filtered.forEach(p => {
        const isSelected = selectedIds.has(p.id);
        const card = document.createElement('div');
        card.className = `product-card ${isSelected ? 'selected-delete' : ''}`;
        
        let adminHtml = '';
        if(currentUser && currentUser.type === 'admin') {
            adminHtml = `<input type="checkbox" class="admin-check" ${isSelected ? 'checked' : ''} onchange="toggleSelect(${p.id})">`;
        }

        card.innerHTML = `
            ${adminHtml}
            <div class="img-wrapper"><img src="${p.img}" alt="${p.name}"></div>
            <div class="p-info">
                <h3>${p.name}</h3>
                <div class="p-actions">
                    <span class="p-price">${p.price} ريال</span>
                    <button class="add-btn" onclick="addToCart(${p.id})">أضف للسلة +</button>
                </div>
            </div>
        `;
        grid.appendChild(card);
    });
}

function addNewProduct() {
    const name = document.getElementById('new-p-name').value;
    const price = document.getElementById('new-p-price').value;
    const img = document.getElementById('new-p-img').value;
    if(name && price) {
        products.unshift({ id: Date.now(), name, price, img: img || 'https://via.placeholder.com/300', cat: 'عام' });
        localStorage.setItem('products', JSON.stringify(products));
        renderProducts();
        showToast('تم إضافة المنتج', 'success');
        document.getElementById('new-p-name').value = '';
        document.getElementById('new-p-price').value = '';
    }
}

function toggleSelect(id) {
    if(selectedIds.has(id)) selectedIds.delete(id);
    else selectedIds.add(id);
    updateBulkBar(); renderProducts();
}
function updateBulkBar() {
    const bar = document.getElementById('bulk-bar');
    if(selectedIds.size > 0) { bar.classList.add('active'); document.getElementById('select-count').innerText = selectedIds.size; }
    else bar.classList.remove('active');
}
function deleteSelectedPermanent() {
    if(confirm('هل أنت متأكد من الحذف؟')) {
        products = products.filter(p => !selectedIds.has(p.id));
        localStorage.setItem('products', JSON.stringify(products));
        selectedIds.clear(); updateBulkBar(); renderProducts();
        showToast('تم الحذف', 'success');
    }
}

function addToCart(id) {
    const p = products.find(x => x.id === id);
    cart.push(p); updateCartCount();
    showToast(`تم إضافة "${p.name}"`, 'success');
}
function updateCartCount() { document.getElementById('cart-count').innerText = cart.length; }
function openCart() {
    const list = document.getElementById('cart-items');
    list.innerHTML = '';
    let total = 0;
    cart.forEach((item, index) => {
        total += parseInt(item.price);
        list.innerHTML += `
            <div class="cart-item">
                <img src="${item.img}">
                <div style="flex:1; margin-right:10px;">
                    <h4>${item.name}</h4>
                    <div style="color:var(--primary); font-weight:bold;">${item.price} ريال</div>
                </div>
                <button onclick="removeFromCart(${index})" style="color:red; background:none; border:none; font-size:1.2rem;">&times;</button>
            </div>
        `;
    });
    if(cart.length === 0) list.innerHTML = '<p style="text-align:center; margin-top:50px;">السلة فارغة</p>';
    document.getElementById('cart-total').innerText = total;
    document.getElementById('cart-modal').style.display = 'block';
}
function removeFromCart(idx) { cart.splice(idx, 1); openCart(); updateCartCount(); }
function closeCart() { document.getElementById('cart-modal').style.display = 'none'; }

function checkout() {
    if(cart.length === 0) return showToast('السلة فارغة!', 'error');
    const total = document.getElementById('cart-total').innerText;
    const method = document.getElementById('pay-method').value;
    const btn = document.querySelector('.checkout-btn');
    btn.innerText = 'جاري إرسال الفاتورة...';
    
    const newOrder = {
        id: Date.now(),
        date: new Date().toLocaleString('ar-SA'),
        customer: currentUser ? currentUser.name : 'زائر',
        items: [...cart],
        total: total,
        method: method
    };
    orders.unshift(newOrder);
    localStorage.setItem('orders', JSON.stringify(orders));
    setTimeout(() => {
        cart = []; updateCartCount(); closeCart();
        showToast('تم إرسال الطلب للمدير لتجهيزه! 🧾', 'success');
        btn.innerText = 'إرسال الطلب للمدير ✅';
        if(currentUser && currentUser.type === 'admin') renderAdminOrders();
    }, 1500);
}

function renderAdminOrders() {
    const container = document.getElementById('orders-list');
    container.innerHTML = '';
    if(orders.length === 0) { container.innerHTML = '<p style="grid-column:1/-1; text-align:center;">لا توجد طلبات جديدة</p>'; return; }
    orders.forEach(order => {
        let itemsHtml = '';
        order.items.forEach(item => { itemsHtml += `<li><span>${item.name}</span> <span>${item.price} ريال</span></li>`; });
        container.innerHTML += `
            <div class="invoice-card">
                <div class="invoice-header"><span class="invoice-id">#${order.id.toString().slice(-6)}</span><span class="invoice-date">${order.date}</span></div>
                <div style="margin-bottom:10px;"><strong>العميل:</strong> ${order.customer}<br><strong>الدفع:</strong> ${order.method}</div>
                <ul style="list-style:none; padding:0; border-top:1px solid #eee; padding-top:5px;">${itemsHtml}</ul>
                <div style="font-weight:bold; margin-top:10px; color:var(--primary);">الإجمالي: ${order.total} ريال</div>
            </div>`;
    });
}
function clearAllOrders() {
    if(confirm('هل أنت متأكد من مسح جميع الفواتير؟')) {
        orders = []; localStorage.setItem('orders', JSON.stringify(orders)); renderAdminOrders(); showToast('تم مسح السجل', 'success');
    }
}
function filterProducts() { renderProducts(); }
function showToast(msg, type = 'success') {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `<span>${type === 'success' ? '✅' : '⚠️'}</span> ${msg}`;
    container.appendChild(toast);
    setTimeout(() => { toast.style.opacity = '0'; toast.style.transform = 'translateX(-100%)'; setTimeout(() => toast.remove(), 300); }, 3000);
}