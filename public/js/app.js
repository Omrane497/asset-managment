// ============================================================
//  Asset Management System - Dark Theme
//  Frontend JavaScript - Connects to Express/MongoDB backend
// ============================================================

const API = '';  // Same origin — server serves this file

let isAdmin         = false;
let assets          = [];
let categories      = [];
let currentEditId   = null;
let uploadedImageUrl = null;
let selectedCategory = null;

// ---- INIT ----

document.addEventListener('DOMContentLoaded', async () => {
    await loadCategories();
    await loadAssets();
    populateCategoryDropdown();
});

// ---- API CALLS ----

async function loadCategories() {
    try {
        const res = await fetch(`${API}/api/categories`);
        categories = await res.json();
        renderCategories();
    } catch (e) {
        console.error('Failed to load categories', e);
    }
}

async function loadAssets() {
    try {
        const url = selectedCategory
            ? `${API}/api/assets?category=${selectedCategory}`
            : `${API}/api/assets`;
        const res = await fetch(url);
        assets = await res.json();
        renderAssets();
    } catch (e) {
        console.error('Failed to load assets', e);
    }
}

async function createAssetAPI(data) {
    const res = await fetch(`${API}/api/assets`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
    });
    if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || 'Failed to create asset');
    }
    return res.json();
}

async function updateAssetAPI(id, data) {
    const res = await fetch(`${API}/api/assets/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
    });
    if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || 'Failed to update asset');
    }
    return res.json();
}

async function deleteAssetAPI(id) {
    const res = await fetch(`${API}/api/assets/${id}`, { method: 'DELETE' });
    if (!res.ok) throw new Error('Failed to delete asset');
}

async function createCategoryAPI(data) {
    const res = await fetch(`${API}/api/categories`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
    });
    if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || 'Failed to create category');
    }
    return res.json();
}

async function uploadImageAPI(file) {
    const formData = new FormData();
    formData.append('image', file);
    const res = await fetch(`${API}/api/upload`, { method: 'POST', body: formData });
    if (!res.ok) throw new Error('Upload failed');
    const data = await res.json();
    return data.imageUrl;
}

// ---- RENDER ----

function renderCategories() {
    const grid = document.getElementById('categoriesGrid');

    // Map through actual categories
    const categoriesHTML = categories.map(cat => {
        const count = assets.filter(a => a.category === cat.id).length;
        return `
        <div class="category-card category-${cat.id} ${selectedCategory === cat.id ? 'selected' : ''}"
             onclick="filterByCategory('${cat.id}')">
            <div class="category-icon" style="background: ${cat.color || '#4f46e5'}">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    ${getCategoryIcon(cat.id)}
                </svg>
            </div>
            <div class="category-name">${cat.name}</div>
            <div class="category-count">${count} items</div>
        </div>`;
    }).join('');

    // Always add the "Add Category" card at the end
    const addCategoryHTML = `
    <div class="category-card add-category-card" onclick="openCategoryModal()">
        <div class="category-icon" style="background: #6b7280">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M12 5V19M5 12H19"/>
            </svg>
        </div>
        <div class="category-name">Add Category</div>
        <div class="category-count">Custom</div>
    </div>`;

    grid.innerHTML = categoriesHTML + addCategoryHTML;
}

function getCategoryIcon(id) {
    const icons = {
        desktop:   '<rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21H16M12 17V21"/>',
        laptop:    '<path d="M20 16V7C20 6.46957 19.7893 5.96086 19.4142 5.58579C19.0391 5.21071 18.5304 5 18 5H6C5.46957 5 4.96086 5.21071 4.58579 5.58579C4.21071 5.96086 4 6.46957 4 7V16M2 16H22V18C22 18.5304 21.7893 19.0391 21.4142 19.4142C21.0391 19.7893 20.5304 20 20 20H4C3.46957 20 2.96086 19.7893 2.58579 19.4142C2.21071 19.0391 2 18.5304 2 18V16Z"/>',
        printer:   '<path d="M6 9V2H18V9M6 18H4C3.46957 18 2.96086 17.7893 2.58579 17.4142C2.21071 17.0391 2 16.5304 2 16V11C2 10.4696 2.21071 9.96086 2.58579 9.58579C2.96086 9.21071 3.46957 9 4 9H20C20.5304 9 21.0391 9.21071 21.4142 9.58579C21.7893 9.96086 22 10.4696 22 11V16C22 16.5304 21.7893 17.0391 21.4142 17.4142C21.0391 17.7893 20.5304 18 20 18H18M6 14H18V22H6V14Z"/>',
        telephone: '<path d="M22 16.92V19.92C22.0011 20.1985 21.9441 20.4742 21.8325 20.7293C21.7209 20.9845 21.5573 21.2136 21.3521 21.4019C21.1469 21.5901 20.9046 21.7335 20.6407 21.8227C20.3769 21.9119 20.0974 21.9451 19.82 21.92C16.7428 21.5856 13.787 20.5341 11.19 18.85C8.77382 17.3147 6.72533 15.2662 5.18999 12.85C3.49997 10.2412 2.44824 7.27099 2.11999 4.18C2.09501 3.90347 2.12788 3.62476 2.21649 3.36162C2.3051 3.09849 2.44757 2.85669 2.63477 2.65162C2.82196 2.44655 3.04981 2.28271 3.30379 2.17052C3.55778 2.05833 3.83234 2.00026 4.10999 2H7.10999C7.59524 1.99522 8.06572 2.16708 8.43369 2.48353C8.80166 2.79999 9.04201 3.23945 9.10999 3.72C9.23662 4.68007 9.47144 5.62273 9.80999 6.53C9.94454 6.88792 9.97366 7.27691 9.8939 7.65088C9.81415 8.02485 9.62886 8.36811 9.35999 8.64L8.08999 9.91C9.51355 12.4135 11.5864 14.4864 14.09 15.91L15.36 14.64C15.6319 14.3711 15.9751 14.1858 16.3491 14.1061C16.7231 14.0263 17.1121 14.0555 17.47 14.19C18.3773 14.5286 19.3199 14.7634 20.28 14.89C20.7658 14.9585 21.2094 15.2032 21.5265 15.5775C21.8437 15.9518 22.0122 16.4296 22 16.92Z"/>',
        headphone: '<path d="M3 18V12C3 9.61305 3.94821 7.32387 5.63604 5.63604C7.32387 3.94821 9.61305 3 12 3C14.3869 3 16.6761 3.94821 18.364 5.63604C20.0518 7.32387 21 9.61305 21 12V18M3 18C3 18.5304 3.21071 19.0391 3.58579 19.4142C3.96086 19.7893 4.46957 20 5 20H6C6.53043 20 7.03914 19.7893 7.41421 19.4142C7.78929 19.0391 8 18.5304 8 18V15C8 14.4696 7.78929 13.9609 7.41421 13.5858C7.03914 13.2107 6.53043 13 6 13H3V18ZM21 18C21 18.5304 20.7893 19.0391 20.4142 19.4142C20.0391 19.7893 19.5304 20 19 20H18C17.4696 20 16.9609 19.7893 16.5858 19.4142C16.2107 19.0391 16 18.5304 16 18V15C16 14.4696 16.2107 13.9609 16.5858 13.5858C16.9609 13.2107 17.4696 13 18 13H21V18Z"/>'
    };
    return icons[id] || '<circle cx="12" cy="12" r="10"/>';
}

//

function openCategoryModal() {
    const name = prompt("Enter category name");
    if (!name) return;

    // Generate a simple unique ID
    const id = name.toLowerCase().replace(/\s+/g, '-');

    // Add new category to array
    const newCategory = {
        id,
        name,
        color: '#4f46e5' // default color
    };
    categories.push(newCategory);

    renderCategories(); // refresh UI
}

//

function filterByCategory(id) {
    selectedCategory = id;
    renderCategories();
    if (id) {
        document.getElementById('filterInfo').style.display = 'flex';
        document.getElementById('filterInfoText').textContent =
            `Showing ${categories.find(c => c.id === id).name} only`;
    } else {
        document.getElementById('filterInfo').style.display = 'none';
    }
    loadAssets();
}

function populateCategoryDropdown() {
    document.getElementById('category').innerHTML =
        '<option value="">Select Category</option>' +
        categories.map(c => `<option value="${c.id}">${c.name}</option>`).join('');
}

function renderAssets() {
    const grid = document.getElementById('assetsGrid');
    const list = selectedCategory ? assets.filter(a => a.category === selectedCategory) : assets;
    if (list.length === 0) {
        grid.innerHTML = `<div style="grid-column:1/-1;text-align:center;padding:3rem;">
            <h3 style="color:var(--gray-600);">No assets found</h3>
            <p style="color:var(--gray-500);">Add your first asset in this category</p>
        </div>`;
    } else {
        grid.innerHTML = list.map(a => createAssetCard(a)).join('');
    }
}

function createAssetCard(a) {
    const devCount = a.attachedDevices ? a.attachedDevices.length : 0;
    const imgHtml = a.imageUrl
        ? `<img src="${a.imageUrl}" alt="${a.name}" class="asset-image">`
        : `<div class="asset-image placeholder">
               <svg width="60" height="60" viewBox="0 0 24 24" fill="none">
                   <rect x="3" y="3" width="18" height="18" rx="2" stroke="currentColor" stroke-width="2"/>
                   <circle cx="8.5" cy="8.5" r="1.5" fill="currentColor"/>
                   <path d="M21 15L16 10L5 21" stroke="currentColor" stroke-width="2"/>
               </svg>
           </div>`;

    return `
    <div class="asset-card category-${a.category}" onclick="viewAssetDetails('${a._id}')">
        <div class="asset-card-content">
            ${imgHtml}
            <div class="asset-header">
                <span class="asset-category category-${a.category}">${a.category}</span>
                <span class="asset-status status-${a.status}">${a.status}</span>
            </div>
            <div class="asset-body">
                <h3 class="asset-name">${a.name}</h3>
                <p class="asset-id">SN: ${a.assetId}</p>
                ${devCount > 0 ? `
                <div class="attached-devices-badge">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M21 16V8C21 6.89543 20.1046 6 19 6H5C3.89543 6 3 6.89543 3 8V16C3 17.1046 3.89543 18 5 18H19C20.1046 18 21 17.1046 21 16Z"/>
                        <path d="M9 22V18M15 22V18M3 18H21"/>
                    </svg>
                    ${devCount} devices attached
                </div>` : ''}
                <div class="warranty-status warranty-${a.warrantyStatus}">${getWarrantyLabel(a.warrantyStatus)}</div>
                <div class="asset-details">
                    <div class="asset-detail">
                        <svg viewBox="0 0 24 24" fill="none">
                            <path d="M21 10C21 17 12 23 12 23C12 23 3 17 3 10C3 7.61305 3.94821 5.32387 5.63604 3.63604C7.32387 1.94821 9.61305 1 12 1C14.3869 1 16.6761 1.94821 18.364 3.63604C20.0518 5.32387 21 7.61305 21 10Z" stroke="currentColor" stroke-width="2"/>
                            <circle cx="12" cy="10" r="3" stroke="currentColor" stroke-width="2"/>
                        </svg>
                        <span>${a.location}</span>
                    </div>
                </div>
            </div>
            <div class="asset-actions ${isAdmin ? '' : 'hidden'}">
                <button class="action-btn" onclick="event.stopPropagation(); editAsset('${a._id}')">Edit</button>
                <button class="action-btn delete-btn" onclick="event.stopPropagation(); deleteAsset('${a._id}')">Delete</button>
            </div>
        </div>
    </div>`;
}

// ---- DETAIL VIEW ----

async function viewAssetDetails(id) {
    const a = assets.find(x => x._id === id);
    if (!a) return;
    const cat = categories.find(c => c.id === a.category);

    let html = `
    <div class="detail-view-grid">
        <div class="detail-section">
            <h3>Basic Information</h3>
            <div class="detail-row"><span class="detail-label">Serial Number:</span><span class="detail-value">${a.assetId}</span></div>
            <div class="detail-row"><span class="detail-label">Category:</span><span class="detail-value">${cat ? cat.name : a.category}</span></div>
            <div class="detail-row"><span class="detail-label">Status:</span><span class="detail-value">${a.status}</span></div>
            <div class="detail-row"><span class="detail-label">Location:</span><span class="detail-value">${a.location}</span></div>
        </div>
        <div class="detail-section">
            <h3>Warranty & Purchase</h3>
            <div class="detail-row"><span class="detail-label">Warranty:</span><span class="detail-value">${getWarrantyLabel(a.warrantyStatus)}</span></div>
            ${a.warrantyExpiry ? `<div class="detail-row"><span class="detail-label">Warranty Expiry:</span><span class="detail-value">${formatDate(a.warrantyExpiry)}</span></div>` : ''}
            ${a.purchaseDate ? `<div class="detail-row"><span class="detail-label">Purchase Date:</span><span class="detail-value">${formatDate(a.purchaseDate)}</span></div>` : ''}
        </div>
    </div>
    ${a.specifications ? `<div class="detail-section" style="margin-top:1rem;"><h3>Specifications</h3><p style="color:var(--gray-700);line-height:1.8;">${a.specifications}</p></div>` : ''}`;

    if (a.attachedDevices && a.attachedDevices.length > 0) {
        html += `<div class="attached-devices-section"><h3>Attached Devices (${a.attachedDevices.length})</h3>` +
            a.attachedDevices.map(d => `
            <div class="attached-device-item">
                <div class="device-item-header"><span class="device-name">${d.name} - ${d.model}</span></div>
                <div style="color:var(--gray-700);line-height:1.6;">${d.specs}</div>
            </div>`).join('') + `</div>`;
    }

    html += isAdmin
        ? `<div class="form-actions" style="margin-top:2rem;">
               <button class="btn btn-secondary" onclick="closeDetailModal()">Close</button>
               <button class="btn btn-primary" onclick="closeDetailModal();editAsset('${a._id}')">Edit Asset</button>
               <button class="btn" style="background:var(--warning);color:white;"
                   onclick="if(confirm('Delete this asset?')){deleteAsset('${a._id}');closeDetailModal();}">Delete</button>
           </div>`
        : `<div class="form-actions" style="margin-top:2rem;">
               <button class="btn btn-primary" onclick="closeDetailModal()">Close</button>
           </div>`;

    document.getElementById('detailModalTitle').textContent = a.name;
    document.getElementById('detailModalBody').innerHTML = html;
    document.getElementById('detailModal').classList.add('active');
}

function closeDetailModal() {
    document.getElementById('detailModal').classList.remove('active');
}

// ---- ADD / EDIT ASSET ----

function openAddAssetModal() {
    if (!isAdmin) { alert('⚠️ Please login as Admin'); openLoginModal(); return; }
    currentEditId    = null;
    uploadedImageUrl = null;
    document.getElementById('modalTitle').textContent    = 'Add New Asset';
    document.getElementById('assetName').value           = '';
    document.getElementById('assetId').value             = '';
    document.getElementById('category').value            = '';
    document.getElementById('status').value              = 'active';
    document.getElementById('warrantyStatus').value      = 'valid';
    document.getElementById('warrantyExpiry').value      = '';
    document.getElementById('location').value            = '';
    document.getElementById('purchaseDate').value        = '';
    document.getElementById('specifications').value      = '';
    document.getElementById('imagePreview').style.display = 'none';
    document.getElementById('attachedDevicesSection').style.display = 'none';
    document.getElementById('attachedDevicesList').innerHTML = '';
    document.getElementById('assetModal').classList.add('active');
}

function closeAssetModal() {
    document.getElementById('assetModal').classList.remove('active');
}

function toggleAttachedDevices() {
    const cat = categories.find(c => c.id === document.getElementById('category').value);
    document.getElementById('attachedDevicesSection').style.display =
        cat && cat.hasAttached ? 'block' : 'none';
}

function addAttachedDevice() {
    const id = Date.now();
    document.getElementById('attachedDevicesList').insertAdjacentHTML('beforeend', `
    <div class="attached-device-item" id="device-${id}">
        <div class="device-item-header">
            <span class="device-name">New Device</span>
            <button type="button" class="remove-device-btn" onclick="removeAttachedDevice(${id})">Remove</button>
        </div>
        <div class="form-grid" style="margin-top:0.5rem;">
            <div class="form-group">
                <input type="text" placeholder="Device Name (e.g., CPU)" class="device-input" data-device="${id}" data-field="name" required>
            </div>
            <div class="form-group">
                <input type="text" placeholder="Model (e.g., Intel i7-12700K)" class="device-input" data-device="${id}" data-field="model" required>
            </div>
            <div class="form-group full-width">
                <textarea placeholder="Specifications" rows="2" class="device-input" data-device="${id}" data-field="specs" required></textarea>
            </div>
        </div>
    </div>`);
}

function removeAttachedDevice(id) {
    document.getElementById(`device-${id}`).remove();
}

function handleImageUpload(e) {
    const file = e.target.files[0];
    if (!file) return;
    // Preview locally, upload when form is submitted
    const reader = new FileReader();
    reader.onload = ev => {
        uploadedImageUrl = null; // Will upload on submit
        window._pendingImageFile = file;
        const preview = document.getElementById('imagePreview');
        preview.src = ev.target.result;
        preview.style.display = 'block';
    };
    reader.readAsDataURL(file);
}

async function handleAssetSubmit(e) {
    e.preventDefault();

    // Upload image if pending
    if (window._pendingImageFile) {
        try {
            uploadedImageUrl = await uploadImageAPI(window._pendingImageFile);
            window._pendingImageFile = null;
        } catch (err) {
            alert('⚠️ Image upload failed, saving without image.');
        }
    }

    // Collect attached devices
    const devInputs = document.querySelectorAll('.device-input');
    const devMap = {};
    devInputs.forEach(inp => {
        const dev = inp.dataset.device, field = inp.dataset.field;
        if (!devMap[dev]) devMap[dev] = {};
        devMap[dev][field] = inp.value;
    });
    const attachedDevices = Object.values(devMap).filter(d => d.name && d.model);

    const data = {
        name:            document.getElementById('assetName').value,
        assetId:         document.getElementById('assetId').value,
        category:        document.getElementById('category').value,
        status:          document.getElementById('status').value,
        warrantyStatus:  document.getElementById('warrantyStatus').value,
        warrantyExpiry:  document.getElementById('warrantyExpiry').value || undefined,
        location:        document.getElementById('location').value,
        purchaseDate:    document.getElementById('purchaseDate').value || undefined,
        specifications:  document.getElementById('specifications').value,
        imageUrl:        uploadedImageUrl || undefined,
        attachedDevices: attachedDevices.length > 0 ? attachedDevices : undefined
    };

    try {
        if (currentEditId) {
            await updateAssetAPI(currentEditId, data);
            alert('✅ Asset updated successfully!');
        } else {
            await createAssetAPI(data);
            alert('✅ Asset added successfully!');
        }
        closeAssetModal();
        await loadCategories();
        await loadAssets();
    } catch (err) {
        alert('❌ ' + err.message);
    }
}

function editAsset(id) {
    if (!isAdmin) { alert('⚠️ Please login as Admin'); return; }
    const a = assets.find(x => x._id === id);
    if (!a) return;

    currentEditId    = id;
    uploadedImageUrl = a.imageUrl || null;
    window._pendingImageFile = null;

    document.getElementById('modalTitle').textContent       = 'Edit Asset';
    document.getElementById('assetName').value              = a.name;
    document.getElementById('assetId').value                = a.assetId;
    document.getElementById('category').value               = a.category;
    document.getElementById('status').value                 = a.status;
    document.getElementById('warrantyStatus').value         = a.warrantyStatus;
    document.getElementById('warrantyExpiry').value         = a.warrantyExpiry ? a.warrantyExpiry.split('T')[0] : '';
    document.getElementById('location').value               = a.location;
    document.getElementById('purchaseDate').value           = a.purchaseDate ? a.purchaseDate.split('T')[0] : '';
    document.getElementById('specifications').value         = a.specifications || '';

    if (a.imageUrl) {
        document.getElementById('imagePreview').src           = a.imageUrl;
        document.getElementById('imagePreview').style.display = 'block';
    } else {
        document.getElementById('imagePreview').style.display = 'none';
    }

    toggleAttachedDevices();

    if (a.attachedDevices && a.attachedDevices.length > 0) {
        document.getElementById('attachedDevicesList').innerHTML = a.attachedDevices.map((d, i) => {
            const uid = Date.now() + i;
            return `
            <div class="attached-device-item" id="device-${uid}">
                <div class="device-item-header">
                    <span class="device-name">${d.name}</span>
                    <button type="button" class="remove-device-btn" onclick="removeAttachedDevice(${uid})">Remove</button>
                </div>
                <div class="form-grid" style="margin-top:0.5rem;">
                    <div class="form-group">
                        <input type="text" value="${d.name}" class="device-input" data-device="${uid}" data-field="name">
                    </div>
                    <div class="form-group">
                        <input type="text" value="${d.model}" class="device-input" data-device="${uid}" data-field="model">
                    </div>
                    <div class="form-group full-width">
                        <textarea rows="2" class="device-input" data-device="${uid}" data-field="specs">${d.specs}</textarea>
                    </div>
                </div>
            </div>`;
        }).join('');
    }

    document.getElementById('assetModal').classList.add('active');
}

async function deleteAsset(id) {
    if (!isAdmin) { alert('⚠️ Please login as Admin'); return; }
    if (!confirm('Are you sure you want to delete this asset?')) return;
    try {
        await deleteAssetAPI(id);
        alert('✅ Asset deleted successfully!');
        await loadCategories();
        await loadAssets();
    } catch (err) {
        alert('❌ Failed to delete asset');
    }
}

// ---- CATEGORY ----

function openCategoryModal() {
    if (!isAdmin) { alert('⚠️ Please login as Admin'); openLoginModal(); return; }
    document.getElementById('categoryModal').classList.add('active');
}

function closeCategoryModal() {
    document.getElementById('categoryModal').classList.remove('active');
    document.getElementById('categoryName').value = '';
}

async function handleAddCategory(e) {
    e.preventDefault();
    const name  = document.getElementById('categoryName').value;
    const color = document.getElementById('categoryColor').value;
    const id    = name.toLowerCase().replace(/\s+/g, '-');

    try {
        await createCategoryAPI({ id, name, color, hasAttached: false });
        closeCategoryModal();
        await loadCategories();
        populateCategoryDropdown();
        alert(`✅ Category "${name}" added successfully!`);
    } catch (err) {
        alert('❌ ' + err.message);
    }
}

// ---- LOGIN ----

function openLoginModal()  { document.getElementById('loginModal').classList.add('active'); }
function closeLoginModal() { document.getElementById('loginModal').classList.remove('active'); }

function handleLogin(e) {
    e.preventDefault();
    const user = document.getElementById('username').value;
    const pass = document.getElementById('password').value;
    if (user === 'profitmart' && pass === 'Profit@123') {
        isAdmin = true;
        document.getElementById('userBadge').textContent  = 'Admin';
        document.getElementById('userBadge').classList.add('admin');
        document.getElementById('loginBtn').textContent  = 'Logout';
        document.getElementById('loginBtn').onclick      = handleLogout;
        closeLoginModal();
        renderAssets();
        alert('✅ Logged in as Admin!');
    } else {
        alert('❌ Invalid credentials');
    }
}

function handleLogout() {
    isAdmin = false;
    document.getElementById('userBadge').textContent = 'Guest';
    document.getElementById('userBadge').classList.remove('admin');
    document.getElementById('loginBtn').textContent = 'Login';
    document.getElementById('loginBtn').onclick     = openLoginModal;
    renderAssets();
    alert('Logged out');
}

// ---- EXPORT ----

function downloadCSV() {
    const list = selectedCategory ? assets.filter(a => a.category === selectedCategory) : assets;
    const rows = list.map(a => [
        a.name, a.assetId, a.category, a.status, a.warrantyStatus,
        a.location, a.purchaseDate ? a.purchaseDate.split('T')[0] : 'N/A',
        `"${(a.specifications || 'N/A').replace(/"/g, '""')}"`,
        a.attachedDevices ? a.attachedDevices.length : 0
    ].join(','));
    const csv = 'Asset Name,Serial Number,Category,Status,Warranty,Location,Purchase Date,Specifications,Attached Devices\n' + rows.join('\n');
    triggerDownload(new Blob([csv], { type: 'text/csv' }), `assets_${today()}.csv`);
    alert('✅ CSV downloaded!');
}

function downloadExcel() {
    const list = selectedCategory ? assets.filter(a => a.category === selectedCategory) : assets;
    const rows = list.map(a => [
        a.name, a.assetId, a.category, a.status, a.warrantyStatus,
        a.location, a.purchaseDate ? a.purchaseDate.split('T')[0] : 'N/A',
        a.specifications || 'N/A',
        a.attachedDevices ? a.attachedDevices.length : 0
    ].join('\t'));
    const xls = 'Asset Name\tSerial Number\tCategory\tStatus\tWarranty\tLocation\tPurchase Date\tSpecifications\tAttached Devices\n' + rows.join('\n');
    triggerDownload(new Blob([xls], { type: 'application/vnd.ms-excel' }), `assets_${today()}.xls`);
    alert('✅ Excel downloaded!');
}

function triggerDownload(blob, filename) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    a.click();
}

// ---- HELPERS ----

function getWarrantyLabel(s) {
    return { valid: '✓ Valid', expired: '✗ Expired', 'expiring-soon': '⚠ Expiring Soon', 'not-applicable': 'N/A' }[s] || s;
}

function formatDate(d) {
    return d ? new Date(d).toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric' }) : '';
}

function today() {
    return new Date().toISOString().split('T')[0];
}
