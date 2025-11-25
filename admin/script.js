// ====== إعدادات التخزين ======
const STORAGE_KEYS = {
    products: "alt_products",
    ads: "alt_ads",
    categories: "alt_categories",
    settings: "alt_settings",
    adminPass: "alt_admin_password"
};

// ====== التحقق من تسجيل الدخول ======
const isLoginPage = document.querySelector('.login-page');
const isAdmin = sessionStorage.getItem('tawasul_admin_logged');

if (isLoginPage) {
    document.getElementById('loginForm').addEventListener('submit', (e) => {
        e.preventDefault();
        const inputPass = document.getElementById('passwordInput').value;
        const storedPass = localStorage.getItem(STORAGE_KEYS.adminPass) || "admin123";
        if (inputPass === storedPass) {
            sessionStorage.setItem('tawasul_admin_logged', 'true');
            window.location.href = 'dashboard.html';
        } else {
            document.getElementById('errorMsg').style.display = 'block';
        }
    });
} else {
    if (!isAdmin) {
        window.location.href = 'login.html';
    } else {
        initDashboard();
    }
}

// ====== دوال لوحة التحكم ======
function initDashboard() {
    renderProductsTable();
    loadSettings();
}

function showTab(tabId) {
    document.querySelectorAll('.tab-section').forEach(s => s.classList.remove('active'));
    document.querySelectorAll('.menu li').forEach(l => l.classList.remove('active'));
    document.getElementById(`tab-${tabId}`).classList.add('active');
    event.currentTarget.classList.add('active');
}

function logout() {
    sessionStorage.removeItem('tawasul_admin_logged');
    window.location.href = 'login.html';
}

function getProducts() {
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.products) || "[]");
}

function renderProductsTable() {
    const products = getProducts();
    const tbody = document.getElementById('productsTableBody');
    tbody.innerHTML = '';

    products.forEach((p, index) => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td><img src="${p.image || '../assets/logo.png'}" alt="img"></td>
            <td>${p.name}</td>
            <td>${Number(p.price).toLocaleString()}</td>
            <td>${p.category}</td>
            <td>
                <button class="action-btn btn-edit" onclick="editProduct(${index})"><i class="fas fa-pen"></i></button>
                <button class="action-btn btn-del" onclick="deleteProduct(${index})"><i class="fas fa-trash"></i></button>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

// فتح وإغلاق المودال
function closeModal(id) { document.getElementById(id).classList.remove('show'); }

function openProductModal(index = null) {
    const modal = document.getElementById('productModal');
    modal.classList.add('show');
    const preview = document.getElementById('imgPreview');

    if (index !== null) {
        const p = getProducts()[index];
        document.getElementById('modalTitle').textContent = "تعديل منتج";
        document.getElementById('pId').value = index;
        document.getElementById('pName').value = p.name;
        document.getElementById('pDesc').value = p.description;
        document.getElementById('pPrice').value = p.price;
        document.getElementById('pDisc').value = p.discountPrice || 0;
        document.getElementById('pCat').value = p.category;

        // عرض الصورة الحالية
        if (p.image) {
            preview.src = p.image;
            preview.style.display = 'block';
        } else {
            preview.style.display = 'none';
        }
    } else {
        document.getElementById('modalTitle').textContent = "إضافة منتج جديد";
        document.getElementById('pId').value = "-1";
        ['pName', 'pDesc', 'pPrice', 'pDisc', 'pCat', 'pImgFile'].forEach(id => document.getElementById(id).value = '');
        preview.style.display = 'none';
    }
}

// دالة المعاينة عند اختيار ملف
function previewImage(input) {
    const preview = document.getElementById('imgPreview');
    if (input.files && input.files[0]) {
        const reader = new FileReader();
        reader.onload = function(e) {
            preview.src = e.target.result;
            preview.style.display = 'block';
        }
        reader.readAsDataURL(input.files[0]);
    }
}

// دالة الحفظ المعدلة للتعامل مع الصور
function saveProduct() {
    const fileInput = document.getElementById('pImgFile');
    const index = document.getElementById('pId').value;
    const products = getProducts();

    const productData = {
        id: (index == "-1") ? Date.now() : products[index].id,
        name: document.getElementById('pName').value,
        description: document.getElementById('pDesc').value,
        price: Number(document.getElementById('pPrice').value),
        discountPrice: Number(document.getElementById('pDisc').value),
        category: document.getElementById('pCat').value,
        featured: true
    };

    const saveToStorage = (finalProduct) => {
        if (index == "-1") {
            products.push(finalProduct);
        } else {
            products[index] = finalProduct;
        }
        try {
            localStorage.setItem(STORAGE_KEYS.products, JSON.stringify(products));
            closeModal('productModal');
            renderProductsTable();
            alert("تم الحفظ بنجاح!");
        } catch (e) {
            alert("خطأ: حجم الصورة كبير جداً والذاكرة ممتلئة. يرجى استخدام صورة أصغر.");
            console.error(e);
        }
    };

    if (fileInput.files && fileInput.files[0]) {
        const reader = new FileReader();
        reader.onload = function(e) {
            productData.image = e.target.result;
            saveToStorage(productData);
        };
        reader.readAsDataURL(fileInput.files[0]);
    } else {
        if (index != "-1") {
            productData.image = products[index].image;
        } else {
            productData.image = '../assets/logo.png';
        }
        saveToStorage(productData);
    }
}

function deleteProduct(index) {
    if (confirm("هل أنت متأكد من الحذف؟")) {
        const products = getProducts();
        products.splice(index, 1);
        localStorage.setItem(STORAGE_KEYS.products, JSON.stringify(products));
        renderProductsTable();
    }
}

// ====== الإعدادات العامة ======
function loadSettings() {
    const settings = JSON.parse(localStorage.getItem(STORAGE_KEYS.settings) || "{}");
    document.getElementById('setPhone').value = settings.storePhone || "";
    document.getElementById('setWhatsapp').value = settings.whatsappNumber || "";
    document.getElementById('setAddress').value = settings.address || "";
}

function saveGeneralSettings() {
    const settings = {
        storePhone: document.getElementById('setPhone').value,
        whatsappNumber: document.getElementById('setWhatsapp').value,
        address: document.getElementById('setAddress').value
    };
    localStorage.setItem(STORAGE_KEYS.settings, JSON.stringify(settings));

    const newPass = document.getElementById('setAdminPass').value;
    if (newPass) {
        localStorage.setItem(STORAGE_KEYS.adminPass, newPass);
        alert("تم تحديث البيانات وكلمة المرور!");
    } else {
        alert("تم حفظ الإعدادات!");
    }
}