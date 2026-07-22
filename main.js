// Palette Warna Kategori UMKM
const categoryColors = {
    "Warung Makan": "#ef4444",
    "Konveksi": "#8b5cf6",
    "Perbelanjaan Makanan": "#f59e0b",
    "Perjajanan": "#ec4899",
    "Penyewaan Alat": "#3b82f6",
    "Jasa Dekorasi": "#06b6d4",
    "Toko Sembako": "#10b981",
    "Toko Pakaian": "#6366f1",
    "Toko Ikan": "#0284c7",
    "Jasa Service": "#64748b",
    "Tempat Ngopi": "#78350f",
    "Konter HP": "#14b8a6",
    "Toko Kue": "#f43f5e",
    "Toko Percetakan": "#d97706",
    "Toko Perabot": "#84cc16",
    "Lainnya": "#ec4899"
};

const categoryTranslations = {
    "Warung Makan": "Food Stall / Eatery",
    "Konveksi": "Confection / Tailor",
    "Perbelanjaan Makanan": "Food Grocery",
    "Perjajanan": "Snacks & Treats",
    "Penyewaan Alat": "Equipment Rental",
    "Jasa Dekorasi": "Decoration Service",
    "Toko Sembako": "Grocery Store",
    "Toko Pakaian": "Clothing Store",
    "Toko Ikan": "Fish Store",
    "Jasa Service": "Repair Service",
    "Tempat Ngopi": "Coffee Shop",
    "Konter HP": "Mobile Phone Shop",
    "Toko Kue": "Bakery",
    "Toko Percetakan": "Printing Shop",
    "Toko Perabot": "Furniture Store",
    "Lainnya": "Others"
};

const translations = {
    id: {
        title: "PETA PERSEBARAN UMKM DUSUN KELAYU RT 05, RT 06 DAN SEKITARNYA",
        filterTitle: "Filter Jenis UMKM",
        routeTitle: "Rute Navigasi",
        startPlaceholder: "Titik Awal (GPS / Klik Peta)",
        endPlaceholder: "Titik Tujuan (Klik Peta)",
        btnClear: "Hapus & Matikan Mode Rute",
        navRouteBtn: "Pencarian Rute",
        mode: "Mode",
        guide: "Panduan",
        welcome: "Selamat Datang! 👋",
        btnRoute: "Rute ke Sini",
        btnGmaps: "Buka Google Maps",
        myGps: "Lokasi Saya (GPS)",
        centerPointName: "Pusat Dusun Kelayu",
        routeModeBanner: "📍 <b>Mode Rute Aktif:</b> Klik titik UMKM atau klik peta untuk menentukan rute.",
        adminModeBanner: "⚡ <b>MODE ADMIN AKTIF:</b> Klik peta untuk tambah UMKM atau klik titik untuk Edit/Hapus/Foto/Review.",
        step1Title: "PETA UMKM DUSUN KELAYU 🗺️",
        step1Text: "Selamat datang! WebGIS ini menampilkan lokasi persebaran UMKM hasil pemetaan QGIS di Dusun Kelayu RT 05 & RT 06.",
        step2Title: "Fitur Rute Navigasi 🚗",
        step2Text: "1. Klik tombol 'Pencarian Rute' di baris navigasi atas atau tombol 'Rute ke Sini' di popup UMKM.\n2. Dalam Mode Rute, klik peta atau lokasi UMKM mana saja untuk menentukan titik awal & titik tujuan rute.\n3. Gunakan tombol GPS di sidebar untuk menggunakan lokasi Anda saat ini.",
        stepNum: "Langkah {step} dari 2",
        btnNext: "Lanjut",
        btnFinish: "Mulai Jelajah"
    },
    en: {
        title: "LOCAL BUSINESS DISTRIBUTION MAP OF KELAYU HAMLET RT 05, RT 06 AND SURROUNDINGS",
        filterTitle: "MSME Category Filter",
        routeTitle: "Navigation Route",
        startPlaceholder: "Start Point (GPS / Click Map)",
        endPlaceholder: "Destination (Click Map)",
        btnClear: "Clear & Exit Route Mode",
        navRouteBtn: "Route Search",
        mode: "Mode",
        guide: "Guide",
        welcome: "Welcome! 👋",
        btnRoute: "Route Here",
        btnGmaps: "Open Google Maps",
        myGps: "My Location (GPS)",
        centerPointName: "Kelayu Hamlet Center",
        routeModeBanner: "📍 <b>Route Mode Active:</b> Click on MSME markers or map to set route points.",
        adminModeBanner: "⚡ <b>ADMIN MODE ACTIVE:</b> Click map to add MSME or click marker to Edit/Delete/Media/Review.",
        step1Title: "KELAYU MSME MAP 🗺️",
        step1Text: "Welcome! This WebGIS displays the distribution of MSMEs mapped via QGIS in Kelayu Hamlet RT 05 & RT 06.",
        step2Title: "Route Navigation Feature 🚗",
        step2Text: "1. Click 'Route Search' on the top navbar or 'Route Here' inside any MSME popup.\n2. When Route Mode is active, click anywhere on the map or markers to set start and destination points.\n3. Click the GPS button on the left sidebar to use your current location.",
        stepNum: "Step {step} of 2",
        btnNext: "Next",
        btnFinish: "Start Exploring"
    }
};

let currentLang = 'id';
let rawGeoJSONData = null;
let activeFilters = new Set();
let userLocation = null;
let centerDusunCoords = null; 

let isAdminModeActive = false;
let isRouteModeActive = false;
let routeControl = null;
let startPoint = null;
let endPoint = null;
let startMarker = null;
let endMarker = null;

// Initialize Map
const map = L.map('map', { zoomControl: false }).setView([-7.8683, 110.3754], 16);
L.control.zoom({ position: 'topright' }).addTo(map);

// Banner Status Mode
const routeBanner = document.createElement('div');
routeBanner.id = 'route-banner';
routeBanner.style.cssText = 'display:none; position:absolute; top:15px; left:50%; transform:translateX(-50%); z-index:1000; background:#2563eb; color:#fff; padding:8px 16px; border-radius:20px; font-size:0.8rem; box-shadow:0 4px 12px rgba(0,0,0,0.2); font-weight:600; pointer-events:none;';
document.getElementById('map').appendChild(routeBanner);

// Basemaps
const googleSatellite = L.tileLayer('https://mt1.google.com/vt/lyrs=s&x={x}&y={y}&z={z}', { maxZoom: 20, attribution: '© Google Satellite' });
const osmStandard = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '© OpenStreetMap' });

googleSatellite.addTo(map);
L.control.layers({ "Google Satelit": googleSatellite, "OpenStreetMap": osmStandard }, null, { position: 'topright' }).addTo(map);

let umkmLayerGroup = L.layerGroup().addTo(map);

// Load Titik UMKM GeoJSON
fetch('Data/TITIK UMKM.geojson')
    .then(res => res.json())
    .then(geoData => {
        rawGeoJSONData = geoData;
        geoData.features.forEach((f, idx) => {
            f.id = f.id || (idx + 1);
            const props = f.properties || {};
            const jenis = props.jenis || props.JENIS || props.Jenis || "Lainnya";
            activeFilters.add(jenis);
            if (!props.reviews) props.reviews = [];
            if (!props.photos) props.photos = [];
        });

        renderFilters();
        renderMarkers();

        const tempLayer = L.geoJSON(geoData);
        if (tempLayer.getLayers().length > 0) {
            const bounds = tempLayer.getBounds();
            map.fitBounds(bounds, { padding: [40, 40] });
            centerDusunCoords = bounds.getCenter();
        }
    })
    .catch(err => console.error(err));

// Render Filters
function renderFilters() {
    if (!rawGeoJSONData) return;
    const container = document.getElementById('filter-container');
    if (!container) return;
    container.innerHTML = '';

    const categoriesInFile = new Set();
    rawGeoJSONData.features.forEach(f => {
        const props = f.properties || {};
        categoriesInFile.add(props.jenis || props.JENIS || props.Jenis || "Lainnya");
    });

    categoriesInFile.forEach(cat => {
        const color = categoryColors[cat] || "#ec4899";
        const count = rawGeoJSONData.features.filter(f => {
            const props = f.properties || {};
            return (props.jenis || props.JENIS || props.Jenis || "Lainnya") === cat;
        }).length;

        const labelText = currentLang === 'en' ? (categoryTranslations[cat] || cat) : cat;
        const isChecked = activeFilters.has(cat);
        const item = document.createElement('label');
        item.className = 'filter-item';
        item.innerHTML = `
            <input type="checkbox" value="${cat}" ${isChecked ? 'checked' : ''}>
            <span class="color-badge" style="background-color: ${color};"></span>
            <span style="flex:1;">${labelText}</span>
            <span style="font-weight:700; font-size:0.75rem;">(${count})</span>
        `;

        item.querySelector('input').addEventListener('change', (e) => {
            if (e.target.checked) activeFilters.add(cat);
            else activeFilters.delete(cat);
            renderMarkers();
        });

        container.appendChild(item);
    });
}

// Render Markers (Mode Publik & Admin)
function renderMarkers() {
    if (!rawGeoJSONData) return;
    umkmLayerGroup.clearLayers();

    const langObj = translations[currentLang];

    L.geoJSON(rawGeoJSONData, {
        filter: (feature) => {
            const props = feature.properties || {};
            return activeFilters.has(props.jenis || props.JENIS || props.Jenis || "Lainnya");
        },
        pointToLayer: (feature, latlng) => {
            const props = feature.properties || {};
            const jenis = props.jenis || props.JENIS || props.Jenis || "Lainnya";
            const color = categoryColors[jenis] || "#ec4899";
            
            return L.marker(latlng, {
                icon: L.divIcon({
                    className: 'custom-div-icon',
                    html: `<div style="background-color: ${color}; width: 16px; height: 16px; border-radius: 50%; border: 2px solid white; box-shadow: 0 2px 5px rgba(0,0,0,0.5);"></div>`,
                    iconSize: [16, 16],
                    iconAnchor: [8, 8]
                })
            });
        },
        onEachFeature: (feature, layer) => {
            const p = feature.properties || {};
            const featureId = feature.id;
            const nama = p.nama || p.NAMA || p.Nama || p.Name || "UMKM Dusun Kelayu";
            const jenis = p.jenis || p.JENIS || p.Jenis || "Lainnya";
            const jam = p.jam || p.JAM || "Belum diatur";
            
            // FLEKSIBEL BACA LINK GMAPS DARI ATTRIBUTE TABLE QGIS
            let link = p.link || p.LINK || p.Link || p.gmaps || p.GMAPS || p.google_maps || "";
            
            const color = categoryColors[jenis] || "#ec4899";
            const photos = p.photos || [];
            const reviews = p.reviews || [];
            const lat = layer.getLatLng().lat;
            const lng = layer.getLatLng().lng;

            // Jika link kosong di attribute table, generate link pencarian otomatis berdasarkan koordinat
            const gmapsUrl = link.trim() !== "" ? link : `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;

            const categoryText = currentLang === 'en' ? (categoryTranslations[jenis] || jenis) : jenis;

            if (isAdminModeActive) {
                // POPUP MODE ADMIN
                const optionsCategory = Object.keys(categoryColors).map(c => 
                    `<option value="${c}" ${c === jenis ? 'selected' : ''}>${c}</option>`
                ).join('');

                const photoListHTML = photos.map((url, idx) => 
                    `<div style="position:relative; display:inline-block; margin-right:4px;">
                        <img src="${url}" style="width:50px; height:50px; object-fit:cover; border-radius:4px;">
                        <span onclick="deletePhoto(${featureId}, ${idx})" style="position:absolute; top:-4px; right:-4px; background:#ef4444; color:#fff; border-radius:50%; width:16px; height:16px; text-align:center; line-height:14px; font-size:10px; cursor:pointer; font-weight:bold;">×</span>
                     </div>`
                ).join('');

                const adminPopupHTML = `
                    <div class="umkm-admin-popup" style="min-width: 250px; font-size:0.85rem; max-height:380px; overflow-y:auto;">
                        <h4 style="margin:0 0 8px 0; color:#dc2626;">🛠️ Edit UMKM & Media</h4>
                        <div style="margin-bottom:6px;">
                            <label style="font-size:0.7rem; font-weight:bold;">Nama UMKM:</label>
                            <input type="text" id="edit-nama-${featureId}" value="${nama}" style="width:100%; padding:4px; border:1px solid #ccc; border-radius:4px;">
                        </div>
                        <div style="margin-bottom:6px;">
                            <label style="font-size:0.7rem; font-weight:bold;">Kategori:</label>
                            <select id="edit-jenis-${featureId}" style="width:100%; padding:4px; border:1px solid #ccc; border-radius:4px;">${optionsCategory}</select>
                        </div>
                        <div style="margin-bottom:6px;">
                            <label style="font-size:0.7rem; font-weight:bold;">Jam Buka/Tutup:</label>
                            <input type="text" id="edit-jam-${featureId}" value="${jam}" placeholder="08.00 - 21.00 WIB" style="width:100%; padding:4px; border:1px solid #ccc; border-radius:4px;">
                        </div>
                        <div style="margin-bottom:6px;">
                            <label style="font-size:0.7rem; font-weight:bold;">Link Google Maps:</label>
                            <input type="text" id="edit-link-${featureId}" value="${link}" placeholder="https://maps.app.goo.gl/..." style="width:100%; padding:4px; border:1px solid #ccc; border-radius:4px;">
                        </div>
                        
                        <!-- AKSES PERANGKAT GALERI/PENYIMPANAN -->
                        <div style="margin-bottom:8px; background:#f8fafc; padding:6px; border-radius:6px; border:1px dashed #cbd5e1;">
                            <label style="font-size:0.7rem; font-weight:bold; color:#1e293b;">🖼️ Upload Gambar dari Galeri/HP:</label>
                            <input type="file" id="file-photo-${featureId}" accept="image/jpeg,image/jpg,image/png" style="font-size:0.7rem; margin-top:4px; width:100%;">
                            
                            <label style="font-size:0.7rem; font-weight:bold; color:#1e293b; display:block; margin-top:6px;">Atau Tempel Link Foto/Video (URL):</label>
                            <input type="text" id="add-photo-${featureId}" placeholder="https://..." style="width:100%; padding:4px; border:1px solid #ccc; border-radius:4px; font-size:0.75rem;">
                            
                            <div style="margin-top:6px;">${photoListHTML}</div>
                        </div>

                        <div style="display:flex; gap:6px; margin-top:10px;">
                            <button onclick="saveEditUMKM(${featureId})" style="flex:1; background:#10b981; color:#fff; border:none; padding:6px; border-radius:4px; cursor:pointer; font-weight:bold;"><i class="fa-solid fa-floppy-disk"></i> Simpan</button>
                            <button onclick="deleteUMKM(${featureId})" style="background:#ef4444; color:#fff; border:none; padding:6px 10px; border-radius:4px; cursor:pointer;"><i class="fa-solid fa-trash"></i></button>
                        </div>
                    </div>
                `;
                layer.bindPopup(adminPopupHTML);

            } else {
                // POPUP MODE PUBLIK
                let photoGallery = photos.length > 0 
                    ? `<div style="display:flex; gap:4px; overflow-x:auto; margin:6px 0;">${photos.map(p => `<img src="${p}" style="height:70px; border-radius:4px; object-fit:cover;">`).join('')}</div>`
                    : '';

                let avgRating = 0;
                if (reviews.length > 0) {
                    avgRating = (reviews.reduce((acc, r) => acc + parseInt(r.rating), 0) / reviews.length).toFixed(1);
                }

                let reviewsHTML = reviews.map(r => `
                    <div style="border-top:1px solid #eee; padding-top:4px; margin-top:4px; font-size:0.75rem;">
                        <strong>${r.name}</strong> <span style="color:#f59e0b;">★ ${r.rating}</span>
                        <p style="margin:2px 0; color:#555;">${r.comment}</p>
                    </div>
                `).join('');

                const popupHTML = `
                    <div class="umkm-popup" style="max-height:360px; overflow-y:auto; min-width:220px;">
                        <h4 style="margin:0 0 4px 0;">${nama}</h4>
                        <span class="category-pill" style="border-left: 4px solid ${color}; display:inline-block; margin-bottom:4px;">${categoryText}</span>
                        ${avgRating > 0 ? `<div style="font-size:0.8rem; color:#f59e0b; font-weight:bold; margin-bottom:4px;">★ ${avgRating} / 5.0 (${reviews.length} ulasan)</div>` : ''}
                        ${jam && jam !== 'Belum diatur' ? `<p style="font-size:0.75rem; color:#666; margin: 4px 0;"><i class="fa-regular fa-clock"></i> ${jam}</p>` : ''}
                        
                        ${photoGallery}

                        <!-- TOMBOL AKSI: RUTE & GOOGLE MAPS -->
                        <div class="umkm-popup-actions" style="margin-top:10px; display:flex; gap:6px;">
                            <button class="btn btn-primary btn-route-here" data-lat="${lat}" data-lng="${lng}" data-nama="${nama}" style="flex:1; font-size:0.75rem;">
                                <i class="fa-solid fa-directions"></i> ${langObj.btnRoute}
                            </button>
                            <a href="${gmapsUrl}" target="_blank" class="btn" style="background:#4285F4; color:#fff; text-decoration:none; padding:6px 10px; border-radius:4px; font-size:0.75rem; font-weight:bold; display:inline-flex; align-items:center; gap:4px;">
                                <i class="fa-solid fa-map-location-dot"></i> ${langObj.btnGmaps}
                            </a>
                        </div>

                        <!-- Section Tambah Review Publik -->
                        <div style="margin-top:12px; border-top:1px solid #ddd; padding-top:8px;">
                            <h5 style="margin:0 0 4px 0; font-size:0.8rem;">💬 Ulasan (${reviews.length})</h5>
                            ${reviewsHTML}
                            <div style="margin-top:6px; font-size:0.75rem;">
                                <input type="text" id="rev-name-${featureId}" placeholder="Nama Anda" style="width:100%; margin-bottom:4px; padding:3px; border:1px solid #ccc; border-radius:3px;">
                                <select id="rev-rating-${featureId}" style="width:100%; margin-bottom:4px; padding:3px; border:1px solid #ccc; border-radius:3px;">
                                    <option value="5">⭐⭐⭐⭐⭐ (5.0)</option>
                                    <option value="4">⭐⭐⭐⭐ (4.0)</option>
                                    <option value="3">⭐⭐⭐ (3.0)</option>
                                    <option value="2">⭐⭐ (2.0)</option>
                                    <option value="1">⭐ (1.0)</option>
                                </select>
                                <textarea id="rev-comment-${featureId}" placeholder="Tulis ulasan..." style="width:100%; padding:3px; border:1px solid #ccc; border-radius:3px; height:40px;"></textarea>
                                <button onclick="addReview(${featureId})" style="margin-top:4px; width:100%; background:#2563eb; color:#fff; border:none; padding:4px; border-radius:3px; cursor:pointer; font-weight:bold;">Kirim Ulasan</button>
                            </div>
                        </div>
                    </div>
                `;
                layer.bindPopup(popupHTML);
            }

            layer.on('click', function(e) {
                if (isRouteModeActive && !isAdminModeActive) {
                    handleRouteClick(e.latlng, nama);
                }
            });
        }
    }).addTo(umkmLayerGroup);
}

// Fungsi Hapus Foto Khusus Mode Admin
window.deletePhoto = function(featureId, photoIdx) {
    const feature = rawGeoJSONData.features.find(f => f.id === featureId);
    if (feature && feature.properties.photos) {
        feature.properties.photos.splice(photoIdx, 1);
        renderMarkers();
    }
};

// Fungsi Simpan Edit UMKM + Handle File Upload dari Galeri HP/Laptop
window.saveEditUMKM = function(featureId) {
    const feature = rawGeoJSONData.features.find(f => f.id === featureId);
    if (!feature) return;

    const newNama = document.getElementById(`edit-nama-${featureId}`).value.trim();
    const newJenis = document.getElementById(`edit-jenis-${featureId}`).value;
    const newJam = document.getElementById(`edit-jam-${featureId}`).value.trim();
    const newLink = document.getElementById(`edit-link-${featureId}`).value.trim();
    const photoUrl = document.getElementById(`add-photo-${featureId}`).value.trim();
    const fileInput = document.getElementById(`file-photo-${featureId}`);

    if (!newNama) {
        alert("Nama UMKM tidak boleh kosong!");
        return;
    }

    feature.properties.nama = newNama;
    feature.properties.jenis = newJenis;
    feature.properties.jam = newJam;
    feature.properties.link = newLink;

    if (!feature.properties.photos) feature.properties.photos = [];

    if (photoUrl) {
        feature.properties.photos.push(photoUrl);
    }

    // Jika pengguna memilih file dari Galeri
    if (fileInput && fileInput.files && fileInput.files[0]) {
        const file = fileInput.files[0];
        const reader = new FileReader();

        reader.onload = function(e) {
            // Kompresi Gambar Menggunakan Canvas
            const img = new Image();
            img.src = e.target.result;
            img.onload = function() {
                const canvas = document.createElement('canvas');
                const MAX_WIDTH = 600; // Resized untuk efisiensi penyimpanan
                const scaleFactor = MAX_WIDTH / img.width;
                canvas.width = MAX_WIDTH;
                canvas.height = img.height * scaleFactor;

                const ctx = canvas.getContext('2d');
                ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

                const compressedBase64 = canvas.toDataURL('image/jpeg', 0.7); // Kualitas 70%
                feature.properties.photos.push(compressedBase64);

                map.closePopup();
                renderFilters();
                renderMarkers();
                alert("✅ Data & Foto dari Galeri Berhasil Disimpan!");
            };
        };
        reader.readAsDataURL(file);
    } else {
        map.closePopup();
        renderFilters();
        renderMarkers();
        alert("✅ Data UMKM Berhasil Diperbarui!");
    }
};

// Fungsi Tambah Review
window.addReview = function(featureId) {
    const feature = rawGeoJSONData.features.find(f => f.id === featureId);
    if (!feature) return;

    const name = document.getElementById(`rev-name-${featureId}`).value.trim() || "Anonim";
    const rating = document.getElementById(`rev-rating-${featureId}`).value;
    const comment = document.getElementById(`rev-comment-${featureId}`).value.trim();

    if (!comment) {
        alert("Mohon isi komentar ulasan Anda!");
        return;
    }

    if (!feature.properties.reviews) feature.properties.reviews = [];
    feature.properties.reviews.push({ name, rating, comment, date: new Date().toLocaleDateString() });

    map.closePopup();
    renderMarkers();
    alert("Terima kasih atas ulasan Anda!");
};

// Handler Klik Peta
map.on('click', function(e) {
    if (isAdminModeActive) {
        openAddUMKMForm(e.latlng);
    } else if (isRouteModeActive) {
        handleRouteClick(e.latlng, `${e.latlng.lat.toFixed(4)}, ${e.latlng.lng.toFixed(4)}`);
    }
});

function openAddUMKMForm(latlng) {
    const optionsCategory = Object.keys(categoryColors).map(c => `<option value="${c}">${c}</option>`).join('');
    
    const addPopupHTML = `
        <div style="min-width:220px; font-size:0.85rem;">
            <h4 style="margin:0 0 10px 0; color:#2563eb;">➕ Tambah UMKM Baru</h4>
            <div style="margin-bottom:8px;">
                <label style="font-size:0.75rem; font-weight:bold;">Nama UMKM:</label>
                <input type="text" id="new-nama" placeholder="Nama Toko/Usaha" style="width:100%; padding:4px; border:1px solid #ccc; border-radius:4px;">
            </div>
            <div style="margin-bottom:8px;">
                <label style="font-size:0.75rem; font-weight:bold;">Kategori/Jenis:</label>
                <select id="new-jenis" style="width:100%; padding:4px; border:1px solid #ccc; border-radius:4px;">${optionsCategory}</select>
            </div>
            <div style="margin-bottom:8px;">
                <label style="font-size:0.75rem; font-weight:bold;">Jam Operasional:</label>
                <input type="text" id="new-jam" placeholder="08.00 - 20.00 WIB" style="width:100%; padding:4px; border:1px solid #ccc; border-radius:4px;">
            </div>
            <div style="margin-bottom:12px;">
                <label style="font-size:0.75rem; font-weight:bold;">Link Google Maps:</label>
                <input type="text" id="new-link" placeholder="https://maps.app.goo.gl/..." style="width:100%; padding:4px; border:1px solid #ccc; border-radius:4px;">
            </div>
            <button onclick="saveNewUMKM(${latlng.lat}, ${latlng.lng})" style="width:100%; background:#2563eb; color:#fff; border:none; padding:6px; border-radius:4px; font-weight:bold; cursor:pointer;">
                <i class="fa-solid fa-plus"></i> Tambah Titik
            </button>
        </div>
    `;

    L.popup().setLatLng(latlng).setContent(addPopupHTML).openOn(map);
}

window.saveNewUMKM = function(lat, lng) {
    const nama = document.getElementById('new-nama').value.trim();
    const jenis = document.getElementById('new-jenis').value;
    const jam = document.getElementById('new-jam').value.trim();
    const link = document.getElementById('new-link').value.trim();

    if (!nama) {
        alert("Nama UMKM tidak boleh kosong!");
        return;
    }

    const newFeature = {
        type: "Feature",
        id: Date.now(),
        properties: { nama, jenis, jam, link, photos: [], reviews: [] },
        geometry: { type: "Point", coordinates: [lng, lat] }
    };

    rawGeoJSONData.features.push(newFeature);
    activeFilters.add(jenis);
    map.closePopup();
    renderFilters();
    renderMarkers();
    alert("✨ Titik UMKM Baru Berhasil Ditambahkan!");
};

window.deleteUMKM = function(featureId) {
    if (confirm("Apakah Anda yakin ingin menghapus UMKM ini?")) {
        rawGeoJSONData.features = rawGeoJSONData.features.filter(f => f.id !== featureId);
        map.closePopup();
        renderFilters();
        renderMarkers();
        alert("🗑️ UMKM Berhasil Dihapus!");
    }
};

// Export GeoJSON
const btnExport = document.getElementById('btn-export-geojson');
if (btnExport) {
    btnExport.addEventListener('click', () => {
        if (!rawGeoJSONData) return;
        const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(rawGeoJSONData, null, 2));
        const downloadAnchor = document.createElement('a');
        downloadAnchor.setAttribute("href", dataStr);
        downloadAnchor.setAttribute("download", "TITIK_UMKM_TERBARU.geojson");
        document.body.appendChild(downloadAnchor);
        downloadAnchor.click();
        downloadAnchor.remove();
    });
}

// Switcher Mode Admin
const btnAdmin = document.getElementById('btn-admin-mode');
if (btnAdmin) {
    btnAdmin.addEventListener('click', () => {
        isAdminModeActive = !isAdminModeActive;
        const exportBtn = document.getElementById('btn-export-geojson');

        if (isAdminModeActive) {
            btnAdmin.classList.add('btn-admin-active');
            routeBanner.style.display = 'block';
            routeBanner.style.background = '#dc2626';
            routeBanner.innerHTML = translations[currentLang].adminModeBanner;
            if (exportBtn) exportBtn.style.display = 'block';
            if (isRouteModeActive) clearRoute();
        } else {
            btnAdmin.classList.remove('btn-admin-active');
            routeBanner.style.display = 'none';
            if (exportBtn) exportBtn.style.display = 'none';
        }
        renderMarkers();
    });
}

// Tombol Mode Pencarian Rute (di Navbar Atas)
const btnRouteMode = document.getElementById('btn-route-mode');
if (btnRouteMode) {
    btnRouteMode.addEventListener('click', () => {
        if (isAdminModeActive) {
            isAdminModeActive = false;
            btnAdmin.classList.remove('btn-admin-active');
            const exportBtn = document.getElementById('btn-export-geojson');
            if (exportBtn) exportBtn.style.display = 'none';
        }

        if (isRouteModeActive) {
            disableRouteMode();
            btnRouteMode.classList.remove('active');
        } else {
            enableRouteMode();
            btnRouteMode.classList.add('active');
        }
        renderMarkers();
    });
}

function enableRouteMode() {
    isRouteModeActive = true;
    routeBanner.style.display = 'block';
    routeBanner.style.background = '#2563eb';
    routeBanner.innerHTML = translations[currentLang].routeModeBanner;
    const btnClear = document.getElementById('btn-clear-route');
    if (btnClear) btnClear.style.display = 'block';
}

function disableRouteMode() {
    isRouteModeActive = false;
    routeBanner.style.display = 'none';
    if (btnRouteMode) btnRouteMode.classList.remove('active');
    clearRoute();
}

function handleRouteClick(latlng, nameLabel) {
    if (!startPoint || (startPoint && endPoint)) {
        clearRouteKeepMode();
        startPoint = latlng;
        const elStart = document.getElementById('route-start');
        if (elStart) elStart.value = nameLabel;
        
        startMarker = L.marker(startPoint, {
            icon: L.divIcon({
                html: `<div style="background-color: #10b981; width: 18px; height: 18px; border-radius: 50%; border: 3px solid white; box-shadow: 0 0 8px rgba(0,0,0,0.5);"></div>`,
                iconSize: [18, 18], iconAnchor: [9, 9]
            })
        }).addTo(map);

    } else if (startPoint && !endPoint) {
        endPoint = latlng;
        const elEnd = document.getElementById('route-end');
        if (elEnd) elEnd.value = nameLabel;

        endMarker = L.marker(endPoint, {
            icon: L.divIcon({
                html: `<div style="background-color: #ef4444; width: 18px; height: 18px; border-radius: 50%; border: 3px solid white; box-shadow: 0 0 8px rgba(0,0,0,0.5);"></div>`,
                iconSize: [18, 18], iconAnchor: [9, 9]
            })
        }).addTo(map);

        buildRoute(startPoint, endPoint);
    }
}

function buildRoute(start, end) {
    if (routeControl) map.removeControl(routeControl);

    routeControl = L.Routing.control({
        waypoints: [L.latLng(start.lat, start.lng), L.latLng(end.lat, end.lng)],
        router: L.Routing.osrmv1({ 
            serviceUrl: 'https://router.project-osrm.org/route/v1',
            language: currentLang
        }),
        lineOptions: { styles: [{ color: '#2563eb', weight: 5, opacity: 0.9 }] },
        createMarker: () => null,
        addWaypoints: false
    }).addTo(map);
}

function clearRouteKeepMode() {
    if (routeControl) { map.removeControl(routeControl); routeControl = null; }
    if (startMarker) { map.removeLayer(startMarker); startMarker = null; }
    if (endMarker) { map.removeLayer(endMarker); endMarker = null; }
    startPoint = null; endPoint = null;
    const elStart = document.getElementById('route-start');
    const elEnd = document.getElementById('route-end');
    if (elStart) elStart.value = '';
    if (elEnd) elEnd.value = '';
}

function clearRoute() {
    clearRouteKeepMode();
    const btnClear = document.getElementById('btn-clear-route');
    if (btnClear) btnClear.style.display = 'none';
    isRouteModeActive = false;
    if (btnRouteMode) btnRouteMode.classList.remove('active');
    routeBanner.style.display = 'none';
}

const btnClearRoute = document.getElementById('btn-clear-route');
if (btnClearRoute) btnClearRoute.addEventListener('click', clearRoute);

// Handler Klik Tombol "Rute ke Sini" pada Popup UMKM
document.addEventListener('click', (e) => {
    const btnRoute = e.target.closest('.btn-route-here');
    if (btnRoute) {
        enableRouteMode();
        if (btnRouteMode) btnRouteMode.classList.add('active');
        clearRouteKeepMode();

        const lat = parseFloat(btnRoute.dataset.lat);
        const lng = parseFloat(btnRoute.dataset.lng);
        const nama = btnRoute.dataset.nama || "Tujuan";
        
        const start = userLocation 
            ? { lat: userLocation[0], lng: userLocation[1] } 
            : (centerDusunCoords || { lat: -7.8683, lng: 110.3754 });

        const end = { lat, lng };

        handleRouteClick(start, userLocation ? translations[currentLang].myGps : translations[currentLang].centerPointName);
        handleRouteClick(end, nama);
        map.closePopup();
    }
});

// ==========================================
// EVENT LISTENER TOMBOL BAHASA (ID / EN)
// ==========================================
const btnLang = document.getElementById('btn-lang');
if (btnLang) {
    btnLang.addEventListener('click', () => {
        currentLang = currentLang === 'id' ? 'en' : 'id';
        
        // Update teks di tombol
        const langText = document.getElementById('lang-text');
        if (langText) langText.innerText = currentLang.toUpperCase();
        
        // Update judul app & komponen
        const appTitle = document.getElementById('app-title');
        if (appTitle) appTitle.innerText = translations[currentLang].title;
        
        const filterTitle = document.getElementById('filter-title');
        if (filterTitle) filterTitle.innerHTML = `<i class="fa-solid fa-filter"></i> ${translations[currentLang].filterTitle.toUpperCase()}`;
        
        const routeTitle = document.getElementById('route-title');
        if (routeTitle) routeTitle.innerHTML = `<i class="fa-solid fa-route"></i> ${translations[currentLang].routeTitle.toUpperCase()}`;
        
        const navRouteBtn = document.getElementById('nav-route-btn');
        if (navRouteBtn) navRouteBtn.innerText = translations[currentLang].navRouteBtn;

        const guideText = document.getElementById('guide-text');
        if (guideText) guideText.innerText = translations[currentLang].guide;

        // Render ulang filter & marker sesuai bahasa
        renderFilters();
        renderMarkers();
    });
}

// ==========================================
// EVENT LISTENER TOMBOL LIGHT / DARK MODE
// ==========================================
const btnThemeToggle = document.getElementById('btn-theme-toggle');
if (btnThemeToggle) {
    btnThemeToggle.addEventListener('click', () => {
        document.body.classList.toggle('dark-mode');
        
        const isDark = document.body.classList.contains('dark-mode');
        const themeIcon = btnThemeToggle.querySelector('i');
        
        if (isDark) {
            if (themeIcon) themeIcon.className = 'fa-solid fa-sun';
        } else {
            if (themeIcon) themeIcon.className = 'fa-solid fa-moon';
        }
    });
}
