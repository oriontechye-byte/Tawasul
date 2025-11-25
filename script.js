// ====== إعدادات وثوابت النظام ======
const STORAGE_KEYS = {
    products: "alt_products",
    ads: "alt_ads",
    categories: "alt_categories",
    settings: "alt_settings",
};

// البيانات الافتراضية
const defaultData = {
    settings: {
        storePhone: "777764730",
        whatsappNumber: "96777764730",
        address: "اليمن - مأرب",
    },
    products: [{
            id: 1,
            name: "iPhone 14 Pro Max",
            description: "أقوى معالج مع شاشة خيالية ونظام كاميرات احترافي.",
            price: 450000,
            discountPrice: 420000,
            category: "جوالات",
            featured: true,
            image: "https://images.unsplash.com/photo-1663499482523-1c0c1bae4ce1?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80"
        },
        {
            id: 2,
            name: "سماعة Sony WH-1000XM5",
            description: "عزل ضوضاء فائق وتجربة صوتية لا مثيل لها.",
            price: 120000,
            discountPrice: 0,
            category: "سماعات",
            featured: true,
            image: "https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80"
        },
        {
            id: 3,
            name: "شاحن Anker سريع",
            description: "شحن فائق السرعة 45 واط، يدعم جميع الأجهزة.",
            price: 15000,
            discountPrice: 12000,
            category: "إكسسوارات",
            featured: true,
            image: "https://images.unsplash.com/photo-1583863788434-e58a36330cf0?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80"
        }
    ],
    ads: [{
            id: 1,
            title: "فخامة الآيفون الجديد",
            text: "احصل عليه الآن بأفضل سعر في اليمن مع باقة هدايا.",
            image: "https://share.google/images/MAbRhilPyK5YpiFWN/photo-1696446701796-da61225697cc?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80",
            active: true
        },
        {
            id: 2,
            title: "عروض نهاية العام",
            text: "خصومات تصل إلى 20% على جميع الإكسسوارات.",
            image: "",
            active: true
        }
    ]
};

// ====== دوال التخزين المساعدة ======
function getFromStorage(key, fallback) {
    const stored = localStorage.getItem(key);
    return stored ? JSON.parse(stored) : fallback;
}

// ====== تهيئة البيانات ======
function initData() {
    if (!localStorage.getItem(STORAGE_KEYS.settings)) localStorage.setItem(STORAGE_KEYS.settings, JSON.stringify(defaultData.settings));
    if (!localStorage.getItem(STORAGE_KEYS.products)) localStorage.setItem(STORAGE_KEYS.products, JSON.stringify(defaultData.products));
    if (!localStorage.getItem(STORAGE_KEYS.ads)) localStorage.setItem(STORAGE_KEYS.ads, JSON.stringify(defaultData.ads));
}

// ====== واجهة المستخدم (UI) ======

// 1. تطبيق الإعدادات (أرقام الهواتف)
function applySettings() {
    const settings = getFromStorage(STORAGE_KEYS.settings, defaultData.settings);
    const footerPhone = document.getElementById("footerPhone");
    const footerAddr = document.getElementById("footerAddr");

    if (footerPhone) {
        footerPhone.textContent = settings.storePhone;
        footerPhone.href = `tel:${settings.storePhone}`;
    }
    if (footerAddr) footerAddr.textContent = settings.address;
}

// 2. عرض السلايدر (Ads)
function renderSlider() {
    const ads = getFromStorage(STORAGE_KEYS.ads, defaultData.ads).filter(ad => ad.active);
    const container = document.getElementById("adCarousel");
    const dotsContainer = document.getElementById("adDots");

    if (!container) return;

    container.innerHTML = "";
    dotsContainer.innerHTML = "";

    if (ads.length === 0) {
        container.innerHTML = `<div class="carousel-slide active"><div class="slide-content"><h3>مرحباً بكم</h3></div></div>`;
        return;
    }

    ads.forEach((ad, index) => {
                // إنشاء الشريحة
                const slide = document.createElement("div");
                slide.className = `carousel-slide ${index === 0 ? 'active' : ''}`;

                slide.innerHTML = `
            <div class="slide-content">
                <h3>${ad.title}</h3>
                <p>${ad.text || ""}</p>
                <a href="#products" class="gold-btn" style="width:fit-content">تسوق الآن</a>
            </div>
            ${ad.image ? `<div class="slide-image-box"><img src="${ad.image}" alt="${ad.title}"></div>` : ''}
        `;
        container.appendChild(slide);

        // إنشاء النقاط
        const dot = document.createElement("button");
        dot.className = `carousel-dot ${index === 0 ? 'active' : ''}`;
        dot.onclick = () => showSlide(index);
        dotsContainer.appendChild(dot);
    });

    // تشغيل تلقائي
    let currentIndex = 0;
    const slides = document.querySelectorAll(".carousel-slide");
    const dots = document.querySelectorAll(".carousel-dot");

    function showSlide(index) {
        slides.forEach(s => s.classList.remove("active"));
        dots.forEach(d => d.classList.remove("active"));
        
        // Wrap around
        if(index >= slides.length) index = 0;
        if(index < 0) index = slides.length - 1;

        slides[index].classList.add("active");
        dots[index].classList.add("active");
        currentIndex = index;
    }

    setInterval(() => showSlide(currentIndex + 1), 5000);
}

// 3. عرض المنتجات
function renderProducts() {
    const products = getFromStorage(STORAGE_KEYS.products, defaultData.products);
    const grid = document.getElementById("featuredProducts");
    const searchVal = document.getElementById("searchInput")?.value.toLowerCase() || "";
    const catVal = document.getElementById("categoryFilter")?.value || "all";
    const noMsg = document.getElementById("noProductsMsg");
    const settings = getFromStorage(STORAGE_KEYS.settings, defaultData.settings);

    if(!grid) return;

    // تعبئة الفلتر لأول مرة فقط
    const catFilter = document.getElementById("categoryFilter");
    if(catFilter && catFilter.options.length === 1) {
        const categories = [...new Set(products.map(p => p.category))];
        categories.forEach(c => {
            const opt = document.createElement("option");
            opt.value = c;
            opt.textContent = c;
            catFilter.appendChild(opt);
        });
    }

    // التصفية
    const filtered = products.filter(p => {
        const matchSearch = p.name.toLowerCase().includes(searchVal) || (p.description||"").toLowerCase().includes(searchVal);
        const matchCat = catVal === "all" || p.category === catVal;
        return matchSearch && matchCat;
    });

    grid.innerHTML = "";
    
    if(filtered.length === 0) {
        if(noMsg) noMsg.style.display = "block";
    } else {
        if(noMsg) noMsg.style.display = "none";
        
        filtered.forEach(p => {
            const hasDiscount = p.discountPrice && p.discountPrice > 0 && p.discountPrice < p.price;
            const finalPrice = hasDiscount ? p.discountPrice : p.price;
            
            const card = document.createElement("div");
            card.className = "product-card";
            
            card.innerHTML = `
                ${hasDiscount ? `<div class="badge-discount">خصم</div>` : ''}
                <div class="product-img-wrap">
                    <img src="${p.image || 'assets/logo.png'}" alt="${p.name}">
                </div>
                <div class="product-info">
                    <h3>${p.name}</h3>
                    <p>${p.description || ''}</p>
                    <div class="price-row">
                        <span class="current-price">${finalPrice.toLocaleString()} ر.ي</span>
                        ${hasDiscount ? `<span class="old-price">${p.price.toLocaleString()}</span>` : ''}
                    </div>
                    <a href="https://wa.me/${settings.whatsappNumber}?text=${encodeURIComponent('مرحبا، أرغب بطلب المنتج: ' + p.name)}" target="_blank" class="card-btn">
                        <i class="fab fa-whatsapp"></i> اطلب الآن
                    </a>
                </div>
            `;
            grid.appendChild(card);
        });
    }
}

// 4. تأثيرات القائمة والبحث
function setupInteractions() {
    // Navbar Scroll Effect
    window.addEventListener("scroll", () => {
        const nav = document.getElementById("navbar");
        if(window.scrollY > 50) nav.classList.add("scrolled");
        else nav.classList.remove("scrolled");
    });

    // Mobile Menu
    const toggle = document.getElementById("mobileToggle");
    const links = document.querySelector(".nav-links");
    if(toggle) {
        toggle.addEventListener("click", () => {
            links.classList.toggle("active");
        });
    }

    // Search & Filter Events
    document.getElementById("searchInput")?.addEventListener("input", renderProducts);
    document.getElementById("categoryFilter")?.addEventListener("change", renderProducts);
}

// ====== التشغيل عند التحميل ======
document.addEventListener("DOMContentLoaded", () => {
    initData();
    applySettings();
    renderSlider();
    renderProducts();
    setupInteractions();
});