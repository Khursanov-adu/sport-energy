// ==================== SPORT ENERGY ADMIN PANEL JS ====================
 
const STORAGE_KEYS = {
    POSTS:      'se_posts',
    CATEGORIES: 'se_categories',
    MATCHES:    'se_matches',
    PLAYERS:    'se_players',
    SETTINGS:   'se_settings',
    ACTIVITY:   'se_activity',
    MEDIA:      'se_media',
    TICKER:     'se_ticker',
    ADS:        'se_ads',
    PUSH:       'se_push',
    SEO:        'se_seo',
    FCM:        'se_fcm'
};
 
let chartInstance = null;
 
// ==================== XSS HIMOYASI ====================
function escapeHtml(str) {
    if (str === null || str === undefined) return '';
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#x27;');
}
 
// ==================== SANA FORMATLASH ====================
function formatDate(dateString) {
    if (!dateString) return '—';
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return dateString;
    const now = new Date();
    const diff = Math.floor((now - date) / 86400000);
    if (diff === 0) return 'Bugun';
    if (diff === 1) return 'Kecha';
    if (diff < 7)  return diff + ' kun oldin';
    return date.toLocaleDateString('uz-UZ', { day:'2-digit', month:'short', year:'numeric' });
}
 
// ==================== TOAST ====================
function toast(msg, type = 'success') {
    document.querySelectorAll('.toast').forEach(el => el.remove());
    const icons = { success: 'fa-check-circle', error: 'fa-exclamation-circle', warning: 'fa-exclamation-triangle', info: 'fa-info-circle' };
    const t = document.createElement('div');
    t.className = 'toast ' + type;
    t.innerHTML = '<i class="fas ' + (icons[type] || icons.info) + '"></i><span>' + escapeHtml(msg) + '</span>';
    document.body.appendChild(t);
    setTimeout(() => { t.style.opacity = '0'; t.style.transition = 'opacity 0.3s'; setTimeout(() => t.remove(), 300); }, 3000);
}
// Global uchun
window.showToastMessage = toast;
 
// ==================== LOCAL STORAGE ====================
const DEFAULTS = {
    [STORAGE_KEYS.CATEGORIES]: ['UFC', 'MMA', 'Boks', 'Kurash', 'Intervyu'],
    [STORAGE_KEYS.POSTS]:    [],
    [STORAGE_KEYS.MATCHES]:  [],
    [STORAGE_KEYS.PLAYERS]:  [],
    [STORAGE_KEYS.MEDIA]:    [],
    [STORAGE_KEYS.ACTIVITY]: [],
    [STORAGE_KEYS.TICKER]:   [],
    [STORAGE_KEYS.ADS]:      [],
    [STORAGE_KEYS.PUSH]:     [],
    [STORAGE_KEYS.SEO]: {
        title: 'SPORT ENERGY — UFC, MMA, Boks yangiliklari',
        description: "O'zbekiston va Markaziy Osiyo sport olamidagi eng so'nggi yangiliklar",
        keywords: 'UFC, MMA, Boks, sport yangiliklari',
        canonical: 'https://sportenergy.uz',
        ogImage: '',
        index: true
    },
    [STORAGE_KEYS.SETTINGS]: {
        siteName: 'SPORT ENERGY',
        siteDescription: "O'zbekiston va Markaziy Osiyo sport olamidagi eng so'nggi yangiliklar",
        contactEmail: 'info@sportenergy.uz',
        telegramUrl: 'https://t.me/sportenergy_uz',
        instagramUrl: 'https://instagram.com/sportenergy.uz',
        youtubeUrl: 'https://youtube.com/@sportenergy',
        adminPassword: 'admin123'
    },
    [STORAGE_KEYS.FCM]: { serverKey: '', senderId: '' }
};
 
function getData(key) {
    const raw = localStorage.getItem(key);
    if (raw && raw !== 'undefined' && raw !== 'null') {
        try { return JSON.parse(raw); } catch(e) {}
    }
    return DEFAULTS[key] !== undefined
        ? (Array.isArray(DEFAULTS[key]) ? [...DEFAULTS[key]] : { ...DEFAULTS[key] })
        : [];
}
 
function saveData(key, data) {
    localStorage.setItem(key, JSON.stringify(data));
}
 
// ==================== FAOLLIK JURNALI ====================
function addActivity(msg, type = 'info') {
    let acts = getData(STORAGE_KEYS.ACTIVITY);
    acts.unshift({ id: Date.now(), message: msg, time: new Date().toISOString(), type });
    if (acts.length > 60) acts = acts.slice(0, 60);
    saveData(STORAGE_KEYS.ACTIVITY, acts);
    loadActivityLog();
}
 
function clearActivity() {
    if (confirm('Faollik jurnaligini tozalash?')) {
        saveData(STORAGE_KEYS.ACTIVITY, []);
        loadActivityLog();
    }
}
window.clearActivity = clearActivity;
 
// ==================== LOGIN ====================
function checkAdminAuth() {
    const ok = localStorage.getItem('se_admin') === 'true';
    document.getElementById('loginSection').style.display = ok ? 'none' : 'flex';
    document.getElementById('adminContent').style.display  = ok ? 'flex' : 'none';
    if (ok) initAdminPanel();
}
 
function initAdminLogin() {
    const form = document.getElementById('loginForm');
    if (!form) return;
    form.addEventListener('submit', function(e) {
        e.preventDefault();
        const user = document.getElementById('loginUsername').value.trim();
        const pass = document.getElementById('loginPassword').value;
        const settings = getData(STORAGE_KEYS.SETTINGS);
        const correctPass = settings.adminPassword || 'admin123';
 
        if (user === 'admin' && pass === correctPass) {
            localStorage.setItem('se_admin', 'true');
            document.getElementById('loginSection').style.display = 'none';
            const ac = document.getElementById('adminContent');
            ac.style.display = 'flex';
            initAdminPanel();
            addActivity('Admin panelga kirdi', 'login');
            toast('Xush kelibsiz, Admin!');
        } else {
            const err = document.getElementById('loginError');
            err.style.display = 'block';
            err.textContent = '❌ Username yoki parol noto\'g\'ri!';
            setTimeout(() => { err.style.display = 'none'; }, 3000);
        }
    });
}
 
function logout() {
    localStorage.removeItem('se_admin');
    document.getElementById('loginSection').style.display = 'flex';
    document.getElementById('adminContent').style.display  = 'none';
    document.getElementById('loginUsername').value = '';
    document.getElementById('loginPassword').value = '';
    toast('Chiqildi!', 'info');
}
window.logout = logout;
 
function togglePassword() {
    const inp = document.getElementById('loginPassword');
    const ico = document.getElementById('eyeIcon');
    if (inp.type === 'password') { inp.type = 'text'; ico.className = 'fas fa-eye-slash'; }
    else { inp.type = 'password'; ico.className = 'fas fa-eye'; }
}
window.togglePassword = togglePassword;
 
// ==================== SIDEBAR ====================
function initSidebar() {
    const allItems = document.querySelectorAll('.sidebar-menu li');
    const sections = document.querySelectorAll('.section');
    const pageTitle = document.getElementById('pageTitle');
    const names = {
        dashboard:'Dashboard', posts:'Yangiliklar', categories:'Kategoriyalar',
        media:'Media', ticker:'Ticker', matches:'Janglar', players:'Jangchilar',
        comments:'Izohlar', seo:'SEO Sozlamalari', ads:'Reklama Bannerlari',
        push:'Push Bildirishnomalar', backup:'Backup', settings:'Sozlamalar'
    };
 
    allItems.forEach(function(item) {
        item.addEventListener('click', function() {
            const sec = item.getAttribute('data-section');
            if (!sec) return;
            allItems.forEach(i => i.classList.remove('active'));
            item.classList.add('active');
            sections.forEach(s => s.style.display = s.id === sec ? 'block' : 'none');
            if (pageTitle) pageTitle.textContent = names[sec] || sec;
            closeSidebar();
            const loaders = {
                dashboard:  loadDashboard,
                posts:      loadPostsList,
                categories: loadCategoriesList,
                matches:    loadMatchesList,
                players:    loadPlayersList,
                comments:   loadCommentsList,
                media:      loadMediaList,
                ticker:     loadTickerItems,
                seo:        loadSeoSettings,
                ads:        loadAdsList,
                push:       loadPushHistory
            };
            if (loaders[sec]) loaders[sec]();
        });
    });
 
    document.getElementById('menuToggle').addEventListener('click', openSidebar);
    const sc = document.getElementById('sidebarClose');
    if (sc) sc.addEventListener('click', closeSidebar);
    document.getElementById('logoutBtn').addEventListener('click', logout);
}
 
function openSidebar() {
    document.getElementById('sidebar').classList.add('open');
    document.getElementById('overlay').classList.add('active');
}
function closeSidebar() {
    document.getElementById('sidebar').classList.remove('open');
    document.getElementById('overlay').classList.remove('active');
}
window.closeSidebar = closeSidebar;
 
// ==================== DASHBOARD ====================
function loadDashboard() {
    const posts   = getData(STORAGE_KEYS.POSTS);
    const media   = getData(STORAGE_KEYS.MEDIA);
    const matches = getData(STORAGE_KEYS.MATCHES);
    const comments = getAllComments();
 
    setText('totalPosts',        posts.length);
    setText('totalMedia',        media.length);
    setText('totalCommentsStat', comments.length);
    setText('totalMatchesStat',  matches.length);
 
    const pendingComments = comments.filter(c => c.status === 'pending').length;
    setText('postsBadge',    posts.length);
    setText('commentsBadge', pendingComments);
 
    loadActivityLog();
    initDashboardChart();
}
 
function setText(id, val) {
    const el = document.getElementById(id);
    if (el) el.textContent = val;
}
 
function loadActivityLog() {
    const acts = getData(STORAGE_KEYS.ACTIVITY);
    const c = document.getElementById('activityList');
    if (!c) return;
    if (!acts.length) {
        c.innerHTML = '<div style="padding:20px;text-align:center;color:var(--text-dim)">Hozircha hech qanday harakat yo\'q</div>';
        return;
    }
    c.innerHTML = acts.slice(0, 15).map(a =>
        '<div class="activity-item">' +
        '<i class="fas fa-circle" style="font-size:6px;margin-top:5px"></i>' +
        '<span>' + escapeHtml(a.message) + '</span>' +
        '<span class="activity-time">' + formatDate(a.time) + '</span>' +
        '</div>'
    ).join('');
}
 
function initDashboardChart() {
    const canvas = document.getElementById('dashboardChart');
    if (!canvas || typeof Chart === 'undefined') return;
    if (chartInstance) { chartInstance.destroy(); chartInstance = null; }
 
    const filter = document.getElementById('chartFilter');
    const key = filter ? filter.value : 'posts';
    const data = getData(key === 'posts' ? STORAGE_KEYS.POSTS : STORAGE_KEYS.MATCHES);
    const labels = [], counts = [];
 
    for (let i = 6; i >= 0; i--) {
        const d = new Date();
        d.setDate(d.getDate() - i);
        const ds = d.toISOString().split('T')[0];
        labels.push(ds.slice(5));
        counts.push(data.filter(p => p.date && p.date.split('T')[0] === ds).length);
    }
 
    chartInstance = new Chart(canvas, {
        type: 'line',
        data: {
            labels,
            datasets: [{
                label: key === 'posts' ? 'Postlar' : 'Janglar',
                data: counts,
                borderColor: '#e31e24',
                backgroundColor: 'rgba(227,30,36,0.08)',
                tension: 0.4, fill: true, pointRadius: 4,
                pointBackgroundColor: '#e31e24'
            }]
        },
        options: {
            responsive: true,
            plugins: { legend: { labels: { color: '#888', font: { family: 'Barlow' } } } },
            scales: {
                y: { ticks: { color: '#555', stepSize: 1 }, grid: { color: '#1a1a1a' } },
                x: { ticks: { color: '#555' }, grid: { color: '#1a1a1a' } }
            }
        }
    });
}
window.initDashboardChart = initDashboardChart;
 
// ==================== POSTS ====================
function togglePostForm() {
    const w = document.getElementById('postFormWrap');
    w.classList.toggle('open');
}
window.togglePostForm = togglePostForm;
 
function loadCategorySelect(id, filterId) {
    const cats = getData(STORAGE_KEYS.CATEGORIES);
    const sel = document.getElementById(id);
    if (sel) {
        sel.innerHTML = '<option value="">Tanlang</option>' +
            cats.map(c => '<option value="' + escapeHtml(c) + '">' + escapeHtml(c) + '</option>').join('');
    }
    const filt = filterId ? document.getElementById(filterId) : null;
    if (filt) {
        filt.innerHTML = '<option value="">Barcha kategoriyalar</option>' +
            cats.map(c => '<option value="' + escapeHtml(c) + '">' + escapeHtml(c) + '</option>').join('');
    }
}
 
function updateMediaPlaceholder() {
    const type = document.getElementById('postMediaType').value;
    const inp  = document.getElementById('postMediaUrl');
    if (inp) inp.placeholder = type === 'video' ? 'https://youtube.com/watch?v=...' : 'https://example.com/image.jpg';
}
window.updateMediaPlaceholder = updateMediaPlaceholder;
 
function getYouTubeEmbedUrl(url) {
    if (!url) return '';
    if (url.includes('youtube.com/embed/')) return url;
    let id = '';
    if (url.includes('v='))          id = url.split('v=')[1].split('&')[0];
    else if (url.includes('youtu.be/')) id = url.split('youtu.be/')[1].split('?')[0];
    return id ? 'https://www.youtube.com/embed/' + id : url;
}
 
function initPostForm() {
    loadCategorySelect('postCategory', 'filterCategory');
    const form = document.getElementById('postForm');
    if (!form) return;
    form.addEventListener('submit', function(e) {
        e.preventDefault();
        const title    = document.getElementById('postTitle').value.trim();
        const category = document.getElementById('postCategory').value;
        const content  = document.getElementById('postContent').value.trim();
        const mediaType = document.getElementById('postMediaType').value;
        let mediaUrl   = document.getElementById('postMediaUrl').value.trim();
        const seoDesc  = document.getElementById('postSeoDesc').value.trim();
 
        if (!title || !category || !content) { toast('Majburiy maydonlarni to\'ldiring!', 'error'); return; }
        if (mediaType === 'video' && mediaUrl) mediaUrl = getYouTubeEmbedUrl(mediaUrl);
 
        const posts = getData(STORAGE_KEYS.POSTS);
        posts.unshift({ id: Date.now(), title, category, content, mediaType, mediaUrl, seoDesc, date: new Date().toISOString(), views: 0 });
        saveData(STORAGE_KEYS.POSTS, posts);
        form.reset();
        document.getElementById('postFormWrap').classList.remove('open');
        loadPostsList();
        setText('postsBadge', posts.length);
        addActivity('Yangi post qo\'shildi: ' + title, 'post');
        toast('Post qo\'shildi!');
    });
 
    document.getElementById('searchPost').addEventListener('input', filterPosts);
    document.getElementById('filterCategory').addEventListener('change', filterPosts);
}
 
function filterPosts() {
    const term = (document.getElementById('searchPost').value || '').toLowerCase();
    const cat  = (document.getElementById('filterCategory').value || '').toLowerCase();
    const posts = getData(STORAGE_KEYS.POSTS);
    const filtered = posts.filter(p =>
        (!term || p.title.toLowerCase().includes(term) || (p.content||'').toLowerCase().includes(term)) &&
        (!cat  || (p.category||'').toLowerCase() === cat)
    );
    renderPostsList(filtered);
}
window.filterPosts = filterPosts;
 
function loadPostsList() { renderPostsList(getData(STORAGE_KEYS.POSTS)); }
 
function renderPostsList(posts) {
    const c = document.getElementById('postsList');
    if (!c) return;
    if (!posts.length) { c.innerHTML = emptyState('Hozircha post yo\'q'); return; }
    c.innerHTML = posts.map(p =>
        '<div class="list-item">' +
        '<div class="list-item-info">' +
        '<i class="fas ' + (p.mediaType === 'video' ? 'fa-play-circle' : 'fa-image') + '"></i>' +
        '<div>' +
        '<h4>' + escapeHtml(p.title) + '</h4>' +
        '<p>' + escapeHtml(p.category) + ' &bull; ' + formatDate(p.date) + ' &bull; ' + (p.views || 0) + ' ko\'rish</p>' +
        '</div></div>' +
        '<div class="list-item-actions">' +
        '<button class="delete-btn" onclick="deletePost(' + p.id + ')" title="O\'chirish"><i class="fas fa-trash"></i></button>' +
        '</div></div>'
    ).join('');
}
 
function deletePost(id) {
    if (!confirm('Postni o\'chirmoqchimisiz?')) return;
    let posts = getData(STORAGE_KEYS.POSTS);
    const del = posts.find(p => p.id === id);
    posts = posts.filter(p => p.id !== id);
    saveData(STORAGE_KEYS.POSTS, posts);
    loadPostsList();
    setText('postsBadge', posts.length);
    addActivity('Post o\'chirildi: ' + (del ? del.title : ''), 'delete');
    toast('Post o\'chirildi!');
}
window.deletePost = deletePost;
 
// ==================== CATEGORIES ====================
function initCategoryForm() {
    const form = document.getElementById('categoryForm');
    if (!form) return;
    form.addEventListener('submit', function(e) {
        e.preventDefault();
        const name = document.getElementById('categoryName').value.trim();
        if (!name) { toast('Kategoriya nomini kiriting!', 'warning'); return; }
        const cats = getData(STORAGE_KEYS.CATEGORIES);
        if (cats.includes(name)) { toast('Bu kategoriya allaqachon mavjud!', 'warning'); return; }
        cats.push(name);
        saveData(STORAGE_KEYS.CATEGORIES, cats);
        document.getElementById('categoryName').value = '';
        loadCategoriesList();
        loadCategorySelect('postCategory', 'filterCategory');
        addActivity('Kategoriya qo\'shildi: ' + name, 'edit');
        toast('Kategoriya qo\'shildi!');
    });
}
 
function loadCategoriesList() {
    const cats = getData(STORAGE_KEYS.CATEGORIES);
    const c = document.getElementById('categoriesList');
    if (!c) return;
    if (!cats.length) { c.innerHTML = emptyState('Kategoriyalar yo\'q'); return; }
    c.innerHTML = '<div class="tag-list">' +
        cats.map(cat =>
            '<div class="tag-item"><i class="fas fa-tag" style="color:var(--primary);font-size:11px"></i>' +
            escapeHtml(cat) +
            '<button onclick="deleteCategory(\'' + escapeHtml(cat).replace(/'/g, "\\'") + '\')" title="O\'chirish"><i class="fas fa-times"></i></button>' +
            '</div>'
        ).join('') + '</div>';
}
 
function deleteCategory(cat) {
    if (!confirm('"' + cat + '" kategoriyasini o\'chirish?')) return;
    let cats = getData(STORAGE_KEYS.CATEGORIES);
    cats = cats.filter(c => c !== cat);
    saveData(STORAGE_KEYS.CATEGORIES, cats);
    loadCategoriesList();
    loadCategorySelect('postCategory', 'filterCategory');
    addActivity('Kategoriya o\'chirildi: ' + cat, 'delete');
    toast('Kategoriya o\'chirildi!');
}
window.deleteCategory = deleteCategory;
 
// ==================== MEDIA ====================
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
 
function initMediaUpload() {
    const inp  = document.getElementById('mediaInput');
    const zone = document.getElementById('mediaDropZone');
    if (zone && inp) {
        zone.addEventListener('click', () => inp.click());
        zone.addEventListener('dragover',  e => { e.preventDefault(); zone.style.borderColor = 'var(--primary)'; });
        zone.addEventListener('dragleave', () => { zone.style.borderColor = ''; });
        zone.addEventListener('drop', e => {
            e.preventDefault(); zone.style.borderColor = '';
            handleFiles(Array.from(e.dataTransfer.files));
        });
    }
    if (inp) inp.addEventListener('change', e => handleFiles(Array.from(e.target.files)));
 
    const exportBtn = document.getElementById('exportMediaBtn');
    if (exportBtn) exportBtn.addEventListener('click', exportJSON('media_export', STORAGE_KEYS.MEDIA));
    loadMediaList();
}
 
function handleFiles(files) {
    const valid = files.filter(f => {
        if (f.size > MAX_FILE_SIZE) { toast(f.name + ' juda katta (maks 5MB)!', 'error'); return false; }
        return true;
    });
    if (!valid.length) return;
 
    const prog = document.getElementById('mediaUploadProgress');
    const fill = document.getElementById('progressFill');
    const txt  = document.getElementById('progressText');
    if (prog) prog.style.display = 'block';
 
    let done = 0;
    valid.forEach(function(file) {
        const reader = new FileReader();
        reader.onload = function(ev) {
            let media = getData(STORAGE_KEYS.MEDIA);
            media.push({ id: Date.now() + Math.random(), name: file.name, type: file.type, data: ev.target.result, date: new Date().toISOString() });
            saveData(STORAGE_KEYS.MEDIA, media);
            done++;
            const pct = Math.round((done / valid.length) * 100);
            if (fill) fill.style.width = pct + '%';
            if (txt)  txt.textContent = done + ' / ' + valid.length + ' fayl yuklandi';
            if (done === valid.length) {
                setTimeout(() => { if (prog) prog.style.display = 'none'; }, 1500);
                loadMediaList();
                toast(done + ' ta fayl yuklandi!');
            }
        };
        reader.readAsDataURL(file);
    });
}
 
function loadMediaList() {
    const media = getData(STORAGE_KEYS.MEDIA);
    const c = document.getElementById('mediaPreview');
    if (!c) return;
    if (!media.length) { c.innerHTML = emptyState('Hali media fayllar yo\'q'); return; }
    c.innerHTML = media.map(item =>
        '<div class="media-item">' +
        (item.type.startsWith('image')
            ? '<img src="' + item.data + '" alt="' + escapeHtml(item.name) + '" loading="lazy">'
            : '<video src="' + item.data + '" controls></video>') +
        '<div class="media-item-meta"><p title="' + escapeHtml(item.name) + '">' + escapeHtml(item.name.substring(0,18)) + '...</p></div>' +
        '<button class="delete-btn" style="position:absolute;top:5px;right:5px;background:rgba(0,0,0,0.7);border-radius:6px;padding:4px 6px" ' +
        'onclick="deleteMedia(' + JSON.stringify(item.id) + ')"><i class="fas fa-trash"></i></button>' +
        '</div>'
    ).join('');
}
 
function deleteMedia(id) {
    let media = getData(STORAGE_KEYS.MEDIA);
    media = media.filter(m => m.id != id);
    saveData(STORAGE_KEYS.MEDIA, media);
    loadMediaList();
    setText('totalMedia', media.length);
    toast('Media o\'chirildi!');
}
window.deleteMedia = deleteMedia;
 
// ==================== TICKER ====================
function loadTickerItems() {
    const items = getData(STORAGE_KEYS.TICKER);
    renderTickerForm(items);
    updateTickerPreview(items);
    updateEmbedCode(items);
    const form = document.getElementById('tickerForm');
    if (form && !form._bound) {
        form._bound = true;
        form.addEventListener('submit', function(e) {
            e.preventDefault();
            const inputs = document.querySelectorAll('.ticker-input-row input');
            const vals = Array.from(inputs).map(i => i.value.trim()).filter(Boolean);
            saveData(STORAGE_KEYS.TICKER, vals);
            updateTickerPreview(vals);
            updateEmbedCode(vals);
            addActivity('Ticker yangilandi', 'edit');
            toast('Ticker saqlandi!');
        });
    }
}
 
function renderTickerForm(items) {
    const wrap = document.getElementById('tickerItems');
    if (!wrap) return;
    const arr = items.length ? items : [''];
    wrap.innerHTML = arr.map((item, i) =>
        '<div class="ticker-input-row">' +
        '<input type="text" value="' + escapeHtml(item) + '" placeholder="Yangilik matni ' + (i+1) + '...">' +
        '<button type="button" onclick="this.closest(\'.ticker-input-row\').remove()"><i class="fas fa-times"></i></button>' +
        '</div>'
    ).join('');
}
 
function addTickerItem() {
    const wrap = document.getElementById('tickerItems');
    if (!wrap) return;
    const row = document.createElement('div');
    row.className = 'ticker-input-row';
    row.innerHTML = '<input type="text" placeholder="Yangilik matni...">' +
        '<button type="button" onclick="this.closest(\'.ticker-input-row\').remove()"><i class="fas fa-times"></i></button>';
    wrap.appendChild(row);
}
window.addTickerItem = addTickerItem;
 
function updateTickerPreview(items) {
    const el = document.getElementById('tickerPreviewScroll');
    if (!el) return;
    el.textContent = items.join(' ⚡ ');
}
 
function updateEmbedCode(items) {
    const el = document.getElementById('tickerEmbedCode');
    if (!el) return;
    const text = items.join(' ⚡ ');
    el.textContent = '<div class="se-ticker"><span>🔴 LIVE</span><marquee>' + text + '</marquee></div>';
}
 
function copyEmbedCode() {
    const el = document.getElementById('tickerEmbedCode');
    if (!el) return;
    navigator.clipboard.writeText(el.textContent).then(() => toast('Nusxalandi!')).catch(() => toast('Nusxalab bo\'lmadi', 'error'));
}
window.copyEmbedCode = copyEmbedCode;
 
// ==================== MATCHES ====================
function initMatchForm() {
    const form = document.getElementById('matchForm');
    if (!form) return;
    form.addEventListener('submit', function(e) {
        e.preventDefault();
        const match = {
            id: Date.now(),
            team1:  document.getElementById('matchTeam1').value.trim(),
            team2:  document.getElementById('matchTeam2').value.trim(),
            league: document.getElementById('matchLeague').value.trim(),
            date:   document.getElementById('matchDate').value,
            status: document.getElementById('matchStatus').value
        };
        if (!match.team1 || !match.team2 || !match.league) { toast('Barcha majburiy maydonlarni to\'ldiring!', 'error'); return; }
        const matches = getData(STORAGE_KEYS.MATCHES);
        matches.unshift(match);
        saveData(STORAGE_KEYS.MATCHES, matches);
        form.reset();
        loadMatchesList();
        addActivity('Yangi jang: ' + match.team1 + ' vs ' + match.team2, 'post');
        toast('Jang qo\'shildi!');
 
        const eb = document.getElementById('exportMatchesBtn');
        if (eb && !eb._bound) { eb._bound = true; eb.addEventListener('click', exportJSON('matches_export', STORAGE_KEYS.MATCHES)); }
    });
}
 
function loadMatchesList() {
    const matches = getData(STORAGE_KEYS.MATCHES);
    const c = document.getElementById('matchesList');
    if (!c) return;
    if (!matches.length) { c.innerHTML = emptyState('Hozircha janglar yo\'q'); return; }
    c.innerHTML = matches.map(m => {
        const statusClass = { upcoming: 'status-upcoming', live: 'status-live', finished: 'status-finished' }[m.status] || 'status-upcoming';
        const statusLabel = { upcoming: 'Kelgusi', live: '🔴 LIVE', finished: 'Tugagan' }[m.status] || 'Kelgusi';
        return '<div class="list-item">' +
            '<div class="list-item-info">' +
            '<i class="fas fa-trophy"></i>' +
            '<div>' +
            '<h4>' + escapeHtml(m.team1) + ' vs ' + escapeHtml(m.team2) + '</h4>' +
            '<p>' + escapeHtml(m.league) + ' &bull; ' + (m.date || '—') + '</p>' +
            '</div>' +
            '<span class="match-status ' + statusClass + '">' + statusLabel + '</span>' +
            '</div>' +
            '<div class="list-item-actions">' +
            '<button class="delete-btn" onclick="deleteMatch(' + m.id + ')"><i class="fas fa-trash"></i></button>' +
            '</div></div>';
    }).join('');
}
 
function deleteMatch(id) {
    if (!confirm('Jangni o\'chirish?')) return;
    let matches = getData(STORAGE_KEYS.MATCHES);
    matches = matches.filter(m => m.id !== id);
    saveData(STORAGE_KEYS.MATCHES, matches);
    loadMatchesList();
    addActivity('Jang o\'chirildi', 'delete');
    toast('Jang o\'chirildi!');
}
window.deleteMatch = deleteMatch;
 
// ==================== PLAYERS ====================
function initPlayerForm() {
    const form = document.getElementById('playerForm');
    if (!form) return;
    form.addEventListener('submit', function(e) {
        e.preventDefault();
        const player = {
            id:       Date.now(),
            name:     document.getElementById('playerName').value.trim(),
            team:     document.getElementById('playerTeam').value.trim(),
            position: document.getElementById('playerPosition').value.trim(),
            stats:    document.getElementById('playerStats').value.trim()
        };
        if (!player.name || !player.team) { toast('Ism va jamoani kiriting!', 'error'); return; }
        const players = getData(STORAGE_KEYS.PLAYERS);
        players.push(player);
        saveData(STORAGE_KEYS.PLAYERS, players);
        form.reset();
        loadPlayersList();
        addActivity('Jangchi qo\'shildi: ' + player.name, 'post');
        toast('Jangchi qo\'shildi!');
    });
}
 
function loadPlayersList() {
    const players = getData(STORAGE_KEYS.PLAYERS);
    const c = document.getElementById('playersList');
    if (!c) return;
    if (!players.length) { c.innerHTML = emptyState('Hozircha jangchilar yo\'q'); return; }
    c.innerHTML = players.map(p =>
        '<div class="list-item">' +
        '<div class="list-item-info">' +
        '<i class="fas fa-fist-raised"></i>' +
        '<div>' +
        '<h4>' + escapeHtml(p.name) + '</h4>' +
        '<p>' + escapeHtml(p.team) + (p.position ? ' &bull; ' + escapeHtml(p.position) : '') + (p.stats ? ' &bull; ' + escapeHtml(p.stats) : '') + '</p>' +
        '</div></div>' +
        '<div class="list-item-actions">' +
        '<button class="delete-btn" onclick="deletePlayer(' + p.id + ')"><i class="fas fa-trash"></i></button>' +
        '</div></div>'
    ).join('');
}
 
function deletePlayer(id) {
    if (!confirm('Jangchini o\'chirish?')) return;
    let players = getData(STORAGE_KEYS.PLAYERS);
    players = players.filter(p => p.id !== id);
    saveData(STORAGE_KEYS.PLAYERS, players);
    loadPlayersList();
    addActivity('Jangchi o\'chirildi', 'delete');
    toast('Jangchi o\'chirildi!');
}
window.deletePlayer = deletePlayer;
 
// ==================== COMMENTS ====================
function getAllComments() {
    const posts = getData(STORAGE_KEYS.POSTS);
    const all = [];
    posts.forEach(post => {
        let cmts = [];
        try { cmts = JSON.parse(localStorage.getItem('post_comments_' + post.id) || '[]'); } catch(e) {}
        cmts.forEach(c => all.push({ ...c, postId: post.id, postTitle: post.title }));
    });
    return all;
}
 
function loadCommentsList() { renderComments(getAllComments()); }
 
function filterComments() {
    const term   = (document.getElementById('searchComment').value || '').toLowerCase();
    const status = document.getElementById('filterCommentStatus').value;
    const all    = getAllComments();
    const filtered = all.filter(c =>
        (!term   || (c.text||'').toLowerCase().includes(term) || (c.name||'').toLowerCase().includes(term)) &&
        (!status || (c.status||'pending') === status)
    );
    renderComments(filtered);
}
window.filterComments = filterComments;
 
function renderComments(comments) {
    const c = document.getElementById('commentsList');
    if (!c) return;
    if (!comments.length) { c.innerHTML = emptyState('Izohlar yo\'q'); return; }
    const pendingCount = comments.filter(cm => (cm.status||'pending') === 'pending').length;
    setText('commentsBadge', pendingCount);
    c.innerHTML = comments.map(cm => {
        const isPending = (cm.status || 'pending') === 'pending';
        return '<div class="list-item">' +
            '<div class="list-item-info">' +
            '<i class="fas fa-comment' + (isPending ? '' : '-check') + '" style="color:' + (isPending ? 'var(--warning)' : 'var(--success)') + '"></i>' +
            '<div>' +
            '<h4>' + escapeHtml(cm.name || 'Anonim') + ' &rarr; ' + escapeHtml(cm.postTitle || '') + '</h4>' +
            '<p>' + escapeHtml(cm.text) + '</p>' +
            '<small style="color:var(--text-dim)">' + formatDate(cm.date) + (isPending ? ' &bull; <span style="color:var(--warning)">Kutilmoqda</span>' : '') + '</small>' +
            '</div></div>' +
            '<div class="list-item-actions">' +
            (isPending ? '<button class="btn-ghost" style="color:var(--success)" onclick="approveComment(' + cm.postId + ',' + cm.id + ')"><i class="fas fa-check"></i></button>' : '') +
            '<button class="delete-btn" onclick="deleteComment(' + cm.postId + ',' + cm.id + ')"><i class="fas fa-trash"></i></button>' +
            '</div></div>';
    }).join('');
}
 
function approveComment(postId, commentId) {
    let cmts = [];
    try { cmts = JSON.parse(localStorage.getItem('post_comments_' + postId) || '[]'); } catch(e) {}
    cmts = cmts.map(c => c.id === commentId ? { ...c, status: 'approved' } : c);
    localStorage.setItem('post_comments_' + postId, JSON.stringify(cmts));
    loadCommentsList();
    toast('Izoh tasdiqlandi!');
}
window.approveComment = approveComment;
 
function approveAllComments() {
    const posts = getData(STORAGE_KEYS.POSTS);
    posts.forEach(post => {
        let cmts = [];
        try { cmts = JSON.parse(localStorage.getItem('post_comments_' + post.id) || '[]'); } catch(e) {}
        cmts = cmts.map(c => ({ ...c, status: 'approved' }));
        localStorage.setItem('post_comments_' + post.id, JSON.stringify(cmts));
    });
    loadCommentsList();
    toast('Barcha izohlar tasdiqlandi!');
}
window.approveAllComments = approveAllComments;
 
function deleteComment(postId, commentId) {
    let cmts = [];
    try { cmts = JSON.parse(localStorage.getItem('post_comments_' + postId) || '[]'); } catch(e) {}
    cmts = cmts.filter(c => c.id !== commentId);
    localStorage.setItem('post_comments_' + postId, JSON.stringify(cmts));
    loadCommentsList();
    toast('Izoh o\'chirildi!');
}
window.deleteComment = deleteComment;
 
// ==================== SEO ====================
function loadSeoSettings() {
    const seo = getData(STORAGE_KEYS.SEO);
    setVal('seoTitle',       seo.title || '');
    setVal('seoDescription', seo.description || '');
    setVal('seoKeywords',    seo.keywords || '');
    setVal('seoCanonical',   seo.canonical || '');
    setVal('seoOgImage',     seo.ogImage || '');
    const idx = document.getElementById('seoIndex');
    if (idx) idx.checked = seo.index !== false;
    updateSeoPreview();
    updateSeoCharCount();
    generateSitemap();
 
    ['seoTitle','seoDescription'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.addEventListener('input', () => { updateSeoPreview(); updateSeoCharCount(); });
    });
 
    const form = document.getElementById('seoForm');
    if (form && !form._bound) {
        form._bound = true;
        form.addEventListener('submit', function(e) {
            e.preventDefault();
            const data = {
                title:       document.getElementById('seoTitle').value,
                description: document.getElementById('seoDescription').value,
                keywords:    document.getElementById('seoKeywords').value,
                canonical:   document.getElementById('seoCanonical').value,
                ogImage:     document.getElementById('seoOgImage').value,
                index:       document.getElementById('seoIndex').checked
            };
            saveData(STORAGE_KEYS.SEO, data);
            addActivity('SEO sozlamalari yangilandi', 'edit');
            toast('SEO saqlandi!');
        });
    }
}
 
function setVal(id, val) { const el = document.getElementById(id); if (el) el.value = val; }
 
function updateSeoPreview() {
    const t = document.getElementById('seoTitle').value || 'Sayt sarlavhasi';
    const d = document.getElementById('seoDescription').value || 'Sayt tavsifi...';
    setText('previewTitle', t.substring(0,60));
    setText('previewDesc',  d.substring(0,160));
}
 
function updateSeoCharCount() {
    const tc = (document.getElementById('seoTitle').value || '').length;
    const dc = (document.getElementById('seoDescription').value || '').length;
    setText('seoTitleCount', tc + ' / 60 belgi');
    setText('seoDescCount',  dc + ' / 160 belgi');
    document.getElementById('seoTitleCount').style.color = tc > 60 ? 'var(--danger)' : 'var(--text-dim)';
    document.getElementById('seoDescCount').style.color  = dc > 160 ? 'var(--danger)' : 'var(--text-dim)';
}
 
function generateSitemap() {
    const posts = getData(STORAGE_KEYS.POSTS);
    const seo = getData(STORAGE_KEYS.SEO);
    const base = (seo.canonical || 'https://sportenergy.uz').replace(/\/$/, '');
    const urls = [
        '<url><loc>' + base + '/</loc><changefreq>daily</changefreq><priority>1.0</priority></url>',
        ...posts.map(p => '<url><loc>' + base + '/post.html?id=' + p.id + '</loc><lastmod>' + (p.date || '').split('T')[0] + '</lastmod><changefreq>weekly</changefreq></url>')
    ];
    const xml = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + urls.join('\n') + '\n</urlset>';
    setVal('seoSitemap', xml);
}
window.generateSitemap = generateSitemap;
 
// ==================== ADS ====================
function loadAdsList() {
    const ads = getData(STORAGE_KEYS.ADS);
    const c = document.getElementById('adsList');
    if (!c) return;
    if (!ads.length) { c.innerHTML = '<div style="grid-column:1/-1">' + emptyState('Hozircha banner yo\'q') + '</div>'; return; }
    c.innerHTML = ads.map(ad =>
        '<div class="ad-card">' +
        '<div class="ad-card-header">' +
        '<span class="ad-card-name">' + escapeHtml(ad.name) + '</span>' +
        '<span class="ad-position-badge">' + escapeHtml(ad.position || '') + '</span>' +
        '</div>' +
        '<div class="ad-type-label"><i class="fas fa-tag"></i> ' + escapeHtml(ad.type || 'image') + '</div>' +
        (ad.type === 'image' && ad.imageUrl ? '<img src="' + escapeHtml(ad.imageUrl) + '" style="width:100%;height:80px;object-fit:cover;border-radius:6px;margin-bottom:8px" onerror="this.style.display=\'none\'">' : '') +
        '<div class="ad-status">' +
        '<label class="toggle" title="Faol/Nofaol"><input type="checkbox" ' + (ad.active !== false ? 'checked' : '') + ' onchange="toggleAd(' + ad.id + ',this.checked)"><span class="toggle-slider"></span></label>' +
        '<button class="delete-btn" onclick="deleteAd(' + ad.id + ')"><i class="fas fa-trash"></i></button>' +
        '</div></div>'
    ).join('');
}
 
function openAdModal() { document.getElementById('adModal').style.display = 'flex'; }
function closeAdModal() { document.getElementById('adModal').style.display = 'none'; }
window.openAdModal = openAdModal;
window.closeAdModal = closeAdModal;
 
function initAdForm() {
    const form = document.getElementById('adForm');
    if (!form) return;
    document.getElementById('adType').addEventListener('change', function() {
        const isHtml = this.value === 'html' || this.value === 'adsense';
        document.getElementById('adImageGroup').style.display  = isHtml ? 'none' : 'block';
        document.getElementById('adLinkGroup').style.display   = isHtml ? 'none' : 'block';
        document.getElementById('adHtmlGroup').style.display   = isHtml ? 'block' : 'none';
    });
    form.addEventListener('submit', function(e) {
        e.preventDefault();
        const ad = {
            id:       Date.now(),
            name:     document.getElementById('adName').value.trim(),
            type:     document.getElementById('adType').value,
            imageUrl: document.getElementById('adImageUrl').value.trim(),
            link:     document.getElementById('adLink').value.trim(),
            html:     document.getElementById('adHtmlCode').value.trim(),
            position: document.getElementById('adPosition').value,
            active:   true,
            created:  new Date().toISOString()
        };
        if (!ad.name) { toast('Banner nomini kiriting!', 'error'); return; }
        const ads = getData(STORAGE_KEYS.ADS);
        ads.push(ad);
        saveData(STORAGE_KEYS.ADS, ads);
        closeAdModal();
        form.reset();
        loadAdsList();
        addActivity('Yangi reklama qo\'shildi: ' + ad.name, 'edit');
        toast('Banner qo\'shildi!');
    });
}
 
function toggleAd(id, active) {
    const ads = getData(STORAGE_KEYS.ADS).map(a => a.id === id ? { ...a, active } : a);
    saveData(STORAGE_KEYS.ADS, ads);
}
window.toggleAd = toggleAd;
 
function deleteAd(id) {
    if (!confirm('Bannerni o\'chirish?')) return;
    saveData(STORAGE_KEYS.ADS, getData(STORAGE_KEYS.ADS).filter(a => a.id !== id));
    loadAdsList();
    toast('Banner o\'chirildi!');
}
window.deleteAd = deleteAd;
 
// ==================== PUSH ====================
function initPushForm() {
    const form = document.getElementById('pushForm');
    if (!form) return;
    form.addEventListener('submit', function(e) {
        e.preventDefault();
        const push = {
            id:        Date.now(),
            title:     document.getElementById('pushTitle').value.trim(),
            body:      document.getElementById('pushBody').value.trim(),
            url:       document.getElementById('pushUrl').value.trim(),
            icon:      document.getElementById('pushIcon').value.trim(),
            scheduled: document.getElementById('pushScheduleToggle').checked
                ? document.getElementById('pushScheduleTime').value
                : null,
            sentAt:    new Date().toISOString()
        };
        if (!push.title || !push.body) { toast('Sarlavha va matnni kiriting!', 'error'); return; }
        const hist = getData(STORAGE_KEYS.PUSH);
        hist.unshift(push);
        saveData(STORAGE_KEYS.PUSH, hist);
        form.reset();
        document.getElementById('pushScheduleGroup').style.display = 'none';
        loadPushHistory();
        addActivity('Push yuborildi: ' + push.title, 'push');
        toast('Push bildirishnoma saqlandi!');
    });
 
    const fcmForm = document.querySelector('.settings-card:last-child');
    if (fcmForm) {
        const fcm = getData(STORAGE_KEYS.FCM);
        setVal('fcmServerKey', fcm.serverKey || '');
        setVal('fcmSenderId',  fcm.senderId || '');
    }
}
 
function togglePushSchedule() {
    const on = document.getElementById('pushScheduleToggle').checked;
    document.getElementById('pushScheduleGroup').style.display = on ? 'block' : 'none';
}
window.togglePushSchedule = togglePushSchedule;
 
function loadPushHistory() {
    const hist = getData(STORAGE_KEYS.PUSH);
    const c = document.getElementById('pushHistory');
    if (!c) return;
    if (!hist.length) { c.innerHTML = '<div style="padding:20px;text-align:center;color:var(--text-dim)">Hozircha xabar yo\'q</div>'; return; }
    c.innerHTML = hist.slice(0,20).map(p =>
        '<div class="push-item">' +
        '<div class="push-item-title">' + escapeHtml(p.title) + '</div>' +
        '<div class="push-item-body">' + escapeHtml(p.body) + '</div>' +
        '<div class="push-item-time">' + formatDate(p.sentAt) + (p.scheduled ? ' &bull; Rejalashtirilgan: ' + p.scheduled : '') + '</div>' +
        '</div>'
    ).join('');
}
 
function saveFcmSettings() {
    const fcm = {
        serverKey: document.getElementById('fcmServerKey').value.trim(),
        senderId:  document.getElementById('fcmSenderId').value.trim()
    };
    saveData(STORAGE_KEYS.FCM, fcm);
    toast('FCM sozlamalari saqlandi!');
}
window.saveFcmSettings = saveFcmSettings;
 
// ==================== BACKUP ====================
function initBackup() {
    const backupBtn  = document.getElementById('backupAllData');
    const clearBtn   = document.getElementById('clearAllData');
    const clearPosts = document.getElementById('clearAllPosts');
    const resetSet   = document.getElementById('resetAllSettings');
 
    if (backupBtn) backupBtn.addEventListener('click', function() {
        const all = {};
        Object.keys(STORAGE_KEYS).forEach(k => { all[STORAGE_KEYS[k]] = getData(STORAGE_KEYS[k]); });
        downloadJSON(all, 'se_backup_' + new Date().toISOString().split('T')[0]);
        toast('Zaxira olindi!');
    });
 
    if (clearBtn) clearBtn.addEventListener('click', function() {
        if (confirm('❗ BARCHA MA\'LUMOTLAR O\'CHIRILADI! Davom etasizmi?')) {
            localStorage.clear();
            toast('Barcha ma\'lumotlar o\'chirildi!', 'info');
            setTimeout(() => location.reload(), 1500);
        }
    });
 
    if (clearPosts) clearPosts.addEventListener('click', function() {
        if (!confirm('Barcha postlarni o\'chirish?')) return;
        saveData(STORAGE_KEYS.POSTS, []);
        loadPostsList();
        addActivity('Barcha postlar o\'chirildi', 'delete');
        toast('Barcha postlar o\'chirildi!');
    });
 
    if (resetSet) resetSet.addEventListener('click', function() {
        if (!confirm('Sozlamalarni tiklash?')) return;
        localStorage.removeItem(STORAGE_KEYS.SETTINGS);
        initSettings();
        toast('Sozlamalar tiklandi!');
    });
}
 
function restoreBackup(input) {
    const file = input.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = function(e) {
        try {
            const data = JSON.parse(e.target.result);
            Object.keys(data).forEach(k => localStorage.setItem(k, JSON.stringify(data[k])));
            toast('Zaxira tiklandi!');
            setTimeout(() => location.reload(), 1500);
        } catch(err) {
            toast('Noto\'g\'ri zaxira fayli!', 'error');
        }
    };
    reader.readAsText(file);
}
window.restoreBackup = restoreBackup;
 
function downloadJSON(data, filename) {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = filename + '.json'; a.click();
    URL.revokeObjectURL(url);
}
 
function exportJSON(prefix, key) {
    return function() { downloadJSON(getData(key), prefix + '_' + new Date().toISOString().split('T')[0]); toast('Eksport qilindi!'); };
}
 
// ==================== SETTINGS ====================
function initSettings() {
    const s = getData(STORAGE_KEYS.SETTINGS);
    setVal('siteName',       s.siteName        || 'SPORT ENERGY');
    setVal('siteDescription',s.siteDescription || '');
    setVal('contactEmail',   s.contactEmail    || 'info@sportenergy.uz');
    setVal('telegramUrl',    s.telegramUrl     || 'https://t.me/sportenergy_uz');
    setVal('instagramUrl',   s.instagramUrl    || 'https://instagram.com/sportenergy.uz');
    setVal('youtubeUrl',     s.youtubeUrl      || 'https://youtube.com/@sportenergy');
 
    const gf = document.getElementById('generalSettings');
    if (gf && !gf._bound) {
        gf._bound = true;
        gf.addEventListener('submit', function(e) {
            e.preventDefault();
            const cur = getData(STORAGE_KEYS.SETTINGS);
            const newPass = document.getElementById('newPassword').value.trim();
            Object.assign(cur, {
                siteName:        document.getElementById('siteName').value,
                siteDescription: document.getElementById('siteDescription').value,
                contactEmail:    document.getElementById('contactEmail').value
            });
            if (newPass) cur.adminPassword = newPass;
            saveData(STORAGE_KEYS.SETTINGS, cur);
            if (newPass) document.getElementById('newPassword').value = '';
            addActivity('Sozlamalar yangilandi', 'edit');
            toast('Sozlamalar saqlandi!');
        });
    }
 
    const sf = document.getElementById('socialSettings');
    if (sf && !sf._bound) {
        sf._bound = true;
        sf.addEventListener('submit', function(e) {
            e.preventDefault();
            const cur = getData(STORAGE_KEYS.SETTINGS);
            Object.assign(cur, {
                telegramUrl:  document.getElementById('telegramUrl').value,
                instagramUrl: document.getElementById('instagramUrl').value,
                youtubeUrl:   document.getElementById('youtubeUrl').value
            });
            saveData(STORAGE_KEYS.SETTINGS, cur);
            toast('Sozlamalar saqlandi!');
        });
    }
}
 
// ==================== GLOBAL QIDIRUV ====================
function initGlobalSearch() {
    const inp = document.getElementById('globalSearch');
    const res = document.getElementById('searchResults');
    if (!inp || !res) return;
 
    inp.addEventListener('input', function() {
        const term = inp.value.toLowerCase().trim();
        if (term.length < 2) { res.style.display = 'none'; return; }
 
        const results = [];
        getData(STORAGE_KEYS.POSTS).forEach(p => {
            if ((p.title||'').toLowerCase().includes(term) || (p.content||'').toLowerCase().includes(term))
                results.push({ type:'post', title: p.title, id: p.id, icon:'fa-newspaper' });
        });
        getData(STORAGE_KEYS.MATCHES).forEach(m => {
            if ((m.team1||'').toLowerCase().includes(term) || (m.team2||'').toLowerCase().includes(term))
                results.push({ type:'match', title: m.team1 + ' vs ' + m.team2, id: m.id, icon:'fa-trophy' });
        });
        getData(STORAGE_KEYS.PLAYERS).forEach(p => {
            if ((p.name||'').toLowerCase().includes(term))
                results.push({ type:'player', title: p.name, id: p.id, icon:'fa-fist-raised' });
        });
 
        if (!results.length) {
            res.innerHTML = '<div style="padding:14px;text-align:center;color:var(--text-dim);font-size:13px">Hech narsa topilmadi</div>';
        } else {
            res.innerHTML = results.slice(0,6).map(r =>
                '<div class="search-result-item" onclick="handleSearchClick(\'' + r.type + '\',' + r.id + ')">' +
                '<i class="fas ' + r.icon + '"></i>' +
                '<span>' + escapeHtml(r.title) + '</span>' +
                '</div>'
            ).join('');
        }
        res.style.display = 'block';
    });
 
    document.addEventListener('click', e => {
        if (!inp.contains(e.target) && !res.contains(e.target)) res.style.display = 'none';
    });
}
 
function handleSearchClick(type, id) {
    document.getElementById('searchResults').style.display = 'none';
    document.getElementById('globalSearch').value = '';
    if (type === 'post') window.open('post.html?id=' + id, '_blank');
    else toast('ID: ' + id, 'info');
}
window.handleSearchClick = handleSearchClick;
 
// ==================== VAQT ====================
function updateTime() {
    const el = document.getElementById('currentTime');
    if (el) el.textContent = new Date().toLocaleTimeString('uz-UZ', { hour:'2-digit', minute:'2-digit', second:'2-digit' });
}
 
// ==================== YORDAMCHI ====================
function emptyState(msg) {
    return '<div class="empty-state"><i class="fas fa-inbox"></i>' + msg + '</div>';
}
 
// ==================== PANEL INIT ====================
function initAdminPanel() {
    initSidebar();
    initPostForm();
    initCategoryForm();
    initMatchForm();
    initPlayerForm();
    initBackup();
    initSettings();
    initAdForm();
    initPushForm();
    initMediaUpload();
    initGlobalSearch();
    loadDashboard();
    setInterval(updateTime, 1000);
    updateTime();
}
 
// ==================== START ====================
document.addEventListener('DOMContentLoaded', function() {
    initAdminLogin();
    checkAdminAuth();
});
 