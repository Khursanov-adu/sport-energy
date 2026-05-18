// ==================== SPORT ENERGY - PROFESSIONAL SCRIPT ====================
// Admin panel bilan to'liq integratsiyalashgan versiya

// ==================== KONSTANTALAR ====================
const STORAGE_KEYS = {
    POSTS:      'se_posts',
    CATEGORIES: 'se_categories',
    MATCHES:    'se_matches',
    PLAYERS:    'se_players',
    SETTINGS:   'se_settings',
    MEDIA:      'se_media',
    TICKER:     'se_ticker',
    ADS:        'se_ads'
};

// ==================== ADMIN PANEL MA'LUMOTLARINI O'QISH ====================
function getPosts() {
    let posts = localStorage.getItem(STORAGE_KEYS.POSTS);
    if (posts) {
        try {
            return JSON.parse(posts);
        } catch(e) {
            return [];
        }
    }
    return [];
}

function getCategories() {
    let cats = localStorage.getItem(STORAGE_KEYS.CATEGORIES);
    if (cats) {
        try {
            return JSON.parse(cats);
        } catch(e) {
            return ['UFC', 'MMA', 'Boks', 'Kurash', 'Intervyu'];
        }
    }
    return ['UFC', 'MMA', 'Boks', 'Kurash', 'Intervyu'];
}

function getMatches() {
    let matches = localStorage.getItem(STORAGE_KEYS.MATCHES);
    return matches ? JSON.parse(matches) : [];
}

function getPlayers() {
    let players = localStorage.getItem(STORAGE_KEYS.PLAYERS);
    return players ? JSON.parse(players) : [];
}

function getSettings() {
    let settings = localStorage.getItem(STORAGE_KEYS.SETTINGS);
    if (settings) {
        try {
            return JSON.parse(settings);
        } catch(e) {
            return { siteName: 'SPORT ENERGY', siteDescription: "O'zbekiston va Markaziy Osiyo sport olamidagi eng so'nggi yangiliklar" };
        }
    }
    return { siteName: 'SPORT ENERGY', siteDescription: "O'zbekiston va Markaziy Osiyo sport olamidagi eng so'nggi yangiliklar" };
}

function getTickerItems() {
    let ticker = localStorage.getItem(STORAGE_KEYS.TICKER);
    return ticker ? JSON.parse(ticker) : [];
}

function getAds() {
    let ads = localStorage.getItem(STORAGE_KEYS.ADS);
    return ads ? JSON.parse(ads).filter(ad => ad.active !== false) : [];
}

// ==================== TICKER ====================
function loadTicker() {
    const tickerEl = document.getElementById('topTicker');
    const tickerText = document.getElementById('tickerText');
    if (!tickerEl && !tickerText) return;
    
    const items = getTickerItems();
    if (items.length > 0) {
        const text = items.join(' ⚡ ');
        if (tickerText) tickerText.textContent = text;
        if (tickerEl) {
            tickerEl.style.display = 'flex';
            const marquee = tickerEl.querySelector('.ticker-marquee');
            if (marquee) marquee.textContent = text;
        }
    }
}

// ==================== BANNERLAR ====================
function loadBanners() {
    const ads = getAds();
    const sideBanners = document.querySelectorAll('.ad-sidebar, .ad-banner');
    
    ads.forEach((ad, index) => {
        if (ad.type === 'image' && ad.imageUrl && sideBanners[index]) {
            sideBanners[index].innerHTML = `<a href="${ad.link || '#'}" target="_blank"><img src="${ad.imageUrl}" alt="${ad.name}" style="width:100%; border-radius:12px;"></a>`;
            sideBanners[index].style.display = 'block';
        }
    });
}

// ==================== YORDAMCHI FUNKSIYALAR ====================
function escapeHtml(str) {
    if (!str) return '';
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#x27;');
}

function formatDate(dateString) {
    if (!dateString) return 'Tarixsiz';
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return dateString;
    const now = new Date();
    const diff = Math.floor((now - date) / (1000 * 60 * 60 * 24));
    if (diff === 0) return 'Bugun';
    if (diff === 1) return 'Kecha';
    if (diff < 7) return `${diff} kun oldin`;
    return date.toLocaleDateString('uz-UZ', { day:'2-digit', month:'short', year:'numeric' });
}

function fixMediaUrl(url, type = 'image') {
    if (!url) return 'https://placehold.co/800x500/e31e24/white?text=Sport+News';
    if (url.startsWith('http') || url.startsWith('data:') || url.includes('youtube.com/embed')) return url;
    return url;
}

function getYouTubeEmbedUrl(url) {
    if (!url) return '';
    if (url.includes('youtube.com/embed/')) return url;
    let id = '';
    if (url.includes('v=')) id = url.split('v=')[1].split('&')[0];
    else if (url.includes('youtu.be/')) id = url.split('youtu.be/')[1].split('?')[0];
    return id ? 'https://www.youtube.com/embed/' + id : url;
}

// ==================== POSTLAR ====================
function incrementViews(postId) {
    let posts = getPosts();
    const index = posts.findIndex(p => p.id == postId);
    if (index !== -1) {
        posts[index].views = (posts[index].views || 0) + 1;
        localStorage.setItem(STORAGE_KEYS.POSTS, JSON.stringify(posts));
    }
}

function markAsRead(postId) {
    let read = JSON.parse(localStorage.getItem('read_posts') || '[]');
    if (!read.includes(String(postId))) {
        read.push(String(postId));
        localStorage.setItem('read_posts', JSON.stringify(read));
    }
}

// ==================== KOMMENTARIYLAR ====================
const COMMENTS_KEY = 'post_comments_';

function getComments(postId) {
    let comments = localStorage.getItem(COMMENTS_KEY + postId);
    return comments ? JSON.parse(comments) : [];
}

function saveComments(postId, comments) {
    localStorage.setItem(COMMENTS_KEY + postId, JSON.stringify(comments));
}

function addComment() {
    const urlParams = new URLSearchParams(window.location.search);
    const postId = urlParams.get('id');
    const name = document.getElementById('commentName')?.value || 'Anonim';
    const text = document.getElementById('commentText')?.value;
    
    if (!text?.trim()) {
        showToast('Sharh yozing!', 'error');
        return;
    }
    
    const comments = getComments(postId);
    comments.push({
        id: Date.now(),
        name: name,
        text: text,
        date: new Date().toISOString(),
        status: 'pending'
    });
    
    saveComments(postId, comments);
    displayComments();
    document.getElementById('commentText').value = '';
    showToast('Sharh qo\'shildi! Admin tasdiqlaydi.', 'success');
}

function displayComments() {
    const urlParams = new URLSearchParams(window.location.search);
    const postId = urlParams.get('id');
    const comments = getComments(postId);
    const approvedComments = comments.filter(c => c.status === 'approved');
    const container = document.getElementById('commentsList');
    const countSpan = document.getElementById('commentCount');
    
    if (!container) return;
    if (countSpan) countSpan.textContent = approvedComments.length;
    
    if (approvedComments.length === 0) {
        container.innerHTML = '<div class="empty-state">💬 Hozircha sharh yo\'q. Birinchi bo\'ling!</div>';
        return;
    }
    
    container.innerHTML = approvedComments.map(comment => `
        <div class="comment-item" style="background: var(--bg-card); padding: 15px; border-radius: 12px; margin-bottom: 15px;">
            <div style="display: flex; justify-content: space-between; margin-bottom: 8px;">
                <strong>${escapeHtml(comment.name)}</strong>
                <small style="color: var(--text-muted);">${formatDate(comment.date)}</small>
            </div>
            <p style="color: var(--text-secondary);">${escapeHtml(comment.text)}</p>
        </div>
    `).join('');
}

// ==================== POLL ====================
const POLL_KEY = 'se_poll';
const POLL_VOTED_KEY = 'poll_voted';

function loadPoll() {
    const pollContainer = document.querySelector('.poll-card');
    if (!pollContainer) return;
    
    let pollData = JSON.parse(localStorage.getItem(POLL_KEY) || '{"question":"2026 yilning eng yaxshi sportchisi kim?","options":["Bahodir Jalolov","Hasanboy Do\'stmatov","Murodjon Ahmadaliyev"],"votes":[0,0,0]}');
    const totalVotes = pollData.votes.reduce((a,b) => a + b, 0);
    
    const questionEl = document.getElementById('pollQuestion');
    const voteCountEl = document.getElementById('pollVoteCount');
    if (questionEl) questionEl.textContent = pollData.question;
    if (voteCountEl) voteCountEl.textContent = `Jami ovozlar: ${totalVotes}`;
    
    const options = document.querySelectorAll('.poll-option');
    options.forEach((opt, index) => {
        if (index < pollData.options.length) {
            const nameSpan = opt.querySelector('span:first-child');
            const barDiv = opt.querySelector('.poll-bar div');
            const percentSpan = opt.querySelector('.poll-percent');
            if (nameSpan) nameSpan.textContent = pollData.options[index];
            const percent = totalVotes > 0 ? (pollData.votes[index] / totalVotes * 100) : 0;
            if (barDiv) barDiv.style.width = percent + '%';
            if (percentSpan) percentSpan.textContent = Math.round(percent) + '%';
            opt.setAttribute('data-vote', index);
        }
    });
}

function vote(optionIndex) {
    let pollData = JSON.parse(localStorage.getItem(POLL_KEY) || '{"question":"2026 yilning eng yaxshi sportchisi kim?","options":["Bahodir Jalolov","Hasanboy Do\'stmatov","Murodjon Ahmadaliyev"],"votes":[0,0,0]}');
    
    if (localStorage.getItem(POLL_VOTED_KEY)) {
        showToast('Siz allaqachon ovoz bergansiz!', 'warning');
        return;
    }
    
    pollData.votes[optionIndex]++;
    localStorage.setItem(POLL_KEY, JSON.stringify(pollData));
    localStorage.setItem(POLL_VOTED_KEY, 'true');
    
    loadPoll();
    showToast('Ovozingiz qabul qilindi!', 'success');
}

// ==================== OB-HAVO ====================
const weatherCities = {
    'Toshkent': { lat: 41.2995, lon: 69.2401 }, 'Samarqand': { lat: 39.6542, lon: 66.9597 },
    'Buxoro': { lat: 39.7747, lon: 64.4286 }, 'Andijon': { lat: 40.7821, lon: 72.3442 },
    'Namangan': { lat: 40.9983, lon: 71.6726 }, 'Farg\'ona': { lat: 40.3842, lon: 71.7843 }
};

async function getWeather() {
    const citySelect = document.getElementById('weatherCitySelect');
    let cityName = citySelect?.value || localStorage.getItem('selectedCity') || 'Toshkent';
    const city = weatherCities[cityName];
    if (!city) return;
    
    try {
        const response = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${city.lat}&longitude=${city.lon}&current_weather=true&timezone=auto`);
        if (!response.ok) throw new Error();
        const data = await response.json();
        const temp = Math.round(data.current_weather.temperature);
        const tempSpan = document.getElementById('weatherTemp');
        if (tempSpan) tempSpan.textContent = `${temp}°C`;
        localStorage.setItem('selectedCity', cityName);
    } catch (error) {
        const tempSpan = document.getElementById('weatherTemp');
        if (tempSpan) tempSpan.textContent = '--°C';
    }
}

function initWeather() {
    const citySelect = document.getElementById('weatherCitySelect');
    if (citySelect) {
        const saved = localStorage.getItem('selectedCity');
        if (saved && weatherCities[saved]) citySelect.value = saved;
        citySelect.addEventListener('change', getWeather);
    }
    getWeather();
    setInterval(getWeather, 30 * 60 * 1000);
}

// ==================== DARK MODE ====================
function toggleTheme() {
    document.body.classList.toggle('light-mode');
    const isLight = document.body.classList.contains('light-mode');
    localStorage.setItem('theme', isLight ? 'light' : 'dark');
    const icon = document.querySelector('.theme-toggle i');
    if (icon) icon.className = isLight ? 'fas fa-sun' : 'fas fa-moon';
}

function loadTheme() {
    if (localStorage.getItem('theme') === 'light') {
        document.body.classList.add('light-mode');
        const icon = document.querySelector('.theme-toggle i');
        if (icon) icon.className = 'fas fa-sun';
    }
}

// ==================== TIL ====================
const translations = {
    uz: {
        nav_home: "INTERVYULAR", nav_news: "YANGILIKLAR", nav_fights: "JANGLAR",
        nav_boxers: "BOKSCHILAR", nav_LIVE: "JONLI EFIR", nav_login: "Kirish",
        hero_title: "SPORT ENERGY", hero_desc: "MARKAZIY OSIYO ARSLONLARI MAKONI",
        btn_news: "SO'NGI YANGILIKLAR", btn_fights: "JANGLARNI TOMOSHA QILING",
        badge_fight: "JANG", badge_video: "VIDEO", badge_interview: "INTERVYU",
        badge_live: "JONLI", views_text: "ko'rish", footer_desc: "O'zbekiston va Markaziy Osiyo sport olamidagi eng so'nggi yangiliklar va eksklyuziv janglar portali.",
        footer_social: "BIZNI KUZATING"
    },
    ru: {
        nav_home: "ИНТЕРВЬЮ", nav_news: "НОВОСТИ", nav_fights: "БОИ",
        nav_boxers: "БОКСЁРЫ", nav_LIVE: "ПРЯМОЙ ЭФИР", nav_login: "Войти",
        hero_title: "SPORT ENERGY", hero_desc: "ДОМ ЦЕНТРАЛЬНОАЗИАТСКИХ ЛЬВОВ",
        btn_news: "ПОСЛЕДНИЕ НОВОСТИ", btn_fights: "СМОТРЕТЬ БОИ",
        badge_fight: "БОЙ", badge_video: "ВИДЕО", badge_interview: "ИНТЕРВЬЮ",
        badge_live: "ПРЯМОЙ ЭФИР", views_text: "просмотров",
        footer_desc: "Портал последних новостей и эксклюзивных боев спортивного мира Узбекистана и Центральной Азии.",
        footer_social: "ПОДПИШИТЕСЬ"
    },
    en: {
        nav_home: "INTERVIEWS", nav_news: "NEWS", nav_fights: "FIGHTS",
        nav_boxers: "BOXERS", nav_LIVE: "LIVE", nav_login: "Login",
        hero_title: "SPORT ENERGY", hero_desc: "HOME OF CENTRAL ASIAN LIONS",
        btn_news: "LATEST NEWS", btn_fights: "WATCH FIGHTS",
        badge_fight: "FIGHT", badge_video: "VIDEO", badge_interview: "INTERVIEW",
        badge_live: "LIVE", views_text: "views",
        footer_desc: "The latest news and exclusive fights from Uzbekistan and Central Asian sports world.",
        footer_social: "FOLLOW US"
    }
};

let currentLang = localStorage.getItem('language') || 'uz';

function changeLanguage(lang) {
    currentLang = lang;
    localStorage.setItem('language', lang);
    document.querySelectorAll('.lang-btn').forEach(btn => {
        btn.classList.toggle('active-lang', btn.getAttribute('data-lang') === lang);
    });
    document.querySelectorAll('[data-key]').forEach(el => {
        const key = el.getAttribute('data-key');
        if (translations[lang] && translations[lang][key]) {
            if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') el.placeholder = translations[lang][key];
            else el.textContent = translations[lang][key];
        }
    });
}

function loadLanguage() {
    changeLanguage(localStorage.getItem('language') || 'uz');
}

// ==================== TOAST ====================
function showToast(message, type = 'success') {
    let toast = document.getElementById('dynamicToast');
    if (!toast) {
        toast = document.createElement('div');
        toast.id = 'dynamicToast';
        toast.className = 'toast';
        toast.innerHTML = '<i class="fas"></i><span id="toastMsg"></span>';
        document.body.appendChild(toast);
    }
    const icon = toast.querySelector('i');
    const msgSpan = toast.querySelector('#toastMsg');
    if (type === 'success') icon.className = 'fas fa-check-circle';
    else if (type === 'error') icon.className = 'fas fa-exclamation-circle';
    else icon.className = 'fas fa-info-circle';
    msgSpan.textContent = message;
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 3000);
}

// ==================== COOKIE CONSENT ====================
function acceptCookies() {
    localStorage.setItem('cookieConsent', 'accepted');
    const consentDiv = document.getElementById('cookieConsent');
    if (consentDiv) consentDiv.style.display = 'none';
    showToast('Cookie sozlamalari saqlandi');
}

function initCookieConsent() {
    const consent = localStorage.getItem('cookieConsent');
    const consentDiv = document.getElementById('cookieConsent');
    if (!consent && consentDiv) {
        consentDiv.style.display = 'block';
    }
}

// ==================== BACK TO TOP ====================
function initBackToTop() {
    const btn = document.getElementById('scrollTop');
    if (!btn) return;
    window.addEventListener('scroll', () => {
        btn.style.display = window.scrollY > 500 ? 'flex' : 'none';
    });
    btn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
}

// ==================== BURGER MENU ====================
function initBurgerMenu() {
    const burger = document.getElementById('burger');
    const navMenu = document.getElementById('nav-menu');
    const closeBtn = document.querySelector('.close-btn');
    if (burger && navMenu) {
        burger.addEventListener('click', () => navMenu.classList.add('active'));
        if (closeBtn) closeBtn.addEventListener('click', () => navMenu.classList.remove('active'));
        document.addEventListener('click', (e) => {
            if (navMenu.classList.contains('active') && !navMenu.contains(e.target) && !burger.contains(e.target)) {
                navMenu.classList.remove('active');
            }
        });
    }
}

// ==================== LOADER ====================
function initLoader() {
    const loader = document.getElementById('loader');
    if (loader) setTimeout(() => loader.classList.add('hide'), 800);
}

// ==================== SHARE ====================
function shareOnTelegram() {
    window.open(`https://t.me/share/url?url=${encodeURIComponent(window.location.href)}&text=${encodeURIComponent(document.title)}`, '_blank');
}

function shareOnWhatsApp() {
    window.open(`https://wa.me/?text=${encodeURIComponent(window.location.href)}`, '_blank');
}

function copyLink() {
    navigator.clipboard.writeText(window.location.href);
    showToast('Havola nusxalandi!', 'success');
}

// ==================== NEWSLETTER ====================
function initNewsletter() {
    const form = document.getElementById('newsletterForm');
    if (!form) return;
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        const email = form.querySelector('input[type="email"]')?.value;
        if (email && email.includes('@')) {
            let subs = JSON.parse(localStorage.getItem('newsletter_subscribers') || '[]');
            if (!subs.includes(email)) {
                subs.push(email);
                localStorage.setItem('newsletter_subscribers', JSON.stringify(subs));
                showToast('Obunangiz qabul qilindi!');
                form.reset();
            } else {
                showToast('Siz allaqachon obuna bo\'lgansiz', 'warning');
            }
        } else {
            showToast('Email noto\'g\'ri', 'error');
        }
    });
}

// ==================== BOSH SAHIFA ====================
function renderHomePosts() {
    const cardGrid = document.getElementById('homeCardGrid');
    if (!cardGrid) return;
    const posts = getPosts();
    const latestPosts = [...posts].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 4);
    
    if (latestPosts.length === 0) {
        cardGrid.innerHTML = '<div class="empty-state">📭 Hozircha postlar yo\'q</div>';
        return;
    }
    
    cardGrid.innerHTML = latestPosts.map(post => {
        let badgeClass = 'blue';
        if (post.category === 'LIVE') badgeClass = 'red';
        else if (post.category === 'VIDEO') badgeClass = 'green';
        
        const mediaHtml = post.mediaType === 'video' && post.mediaUrl ? 
            `<iframe src="${getYouTubeEmbedUrl(post.mediaUrl)}" style="width:100%; height:200px; border:none;"></iframe>` :
            `<div class="card-img" style="background-image: url('${fixMediaUrl(post.mediaUrl)}'); height: 200px; background-size: cover;"></div>`;
        
        return `
            <a href="post.html?id=${post.id}" class="card" style="text-decoration: none; color: inherit;">
                <div class="card-img-container">
                    ${mediaHtml}
                    <span class="badge ${badgeClass}">${escapeHtml(post.category) || 'YANGILIK'}</span>
                </div>
                <div class="card-body">
                    <h3>${escapeHtml(post.title)}</h3>
                    <p>${escapeHtml((post.content || '').substring(0, 100))}...</p>
                    <p><span>${formatDate(post.date)}</span> | ${post.views || 0} ko'rish</p>
                </div>
            </a>
        `;
    }).join('');
}

function loadTrendingPosts() {
    const container = document.getElementById('trendingList');
    if (!container) return;
    const posts = getPosts();
    const trending = [...posts].sort((a, b) => (b.views || 0) - (a.views || 0)).slice(0, 5);
    
    if (trending.length === 0) {
        container.innerHTML = '<div class="empty-state">📊 Hozircha trend postlar yo\'q</div>';
        return;
    }
    
    container.innerHTML = trending.map((post, i) => `
        <a href="post.html?id=${post.id}" class="trending-item" style="display: flex; gap: 15px; padding: 12px; background: var(--bg-card); border-radius: 12px; margin-bottom: 10px; text-decoration: none; color: inherit;">
            <div class="trending-rank" style="color: var(--accent); font-weight: bold; font-size: 24px;">${i+1}</div>
            <div class="trending-info" style="flex: 1;">
                <h4 style="margin: 0;">${escapeHtml(post.title)}</h4>
                <p style="margin: 5px 0 0; font-size: 12px; color: var(--text-secondary);">${post.category || 'Yangilik'} | ${formatDate(post.date)}</p>
            </div>
            <div class="trending-views" style="font-size: 13px;"><i class="far fa-eye"></i> ${post.views || 0}</div>
        </a>
    `).join('');
}

// ==================== NEWS SAHIFASI ====================
function loadNewsPage() {
    let posts = getPosts();
    let currentCategory = 'all';
    let searchTerm = '';
    
    const container = document.getElementById('newsGrid');
    const categoryFilter = document.getElementById('categoryFilter');
    const searchInput = document.getElementById('searchNews');
    
    function loadCategories() {
        const cats = getCategories();
        if (categoryFilter) {
            categoryFilter.innerHTML = '<option value="all">Barcha kategoriyalar</option>' + 
                cats.map(c => `<option value="${c}">${c}</option>`).join('');
        }
    }
    
    function filterAndRender() {
        let filtered = [...posts];
        if (currentCategory !== 'all') filtered = filtered.filter(p => p.category === currentCategory);
        if (searchTerm) filtered = filtered.filter(p => p.title?.toLowerCase().includes(searchTerm));
        
        if (filtered.length === 0) {
            container.innerHTML = '<div class="empty-state">📭 Hech qanday yangilik yo\'q</div>';
            return;
        }
        
        container.innerHTML = filtered.map(post => `
            <div class="news-card" onclick="window.location.href='post.html?id=${post.id}'" style="background: var(--bg-card); border-radius: 15px; overflow: hidden; margin-bottom: 20px; cursor: pointer;">
                ${post.mediaType === 'video' && post.mediaUrl ? 
                    `<div style="height: 200px;"><iframe src="${getYouTubeEmbedUrl(post.mediaUrl)}" style="width:100%; height:200px; border:none;"></iframe></div>` :
                    `<div style="height: 200px; background: url('${fixMediaUrl(post.mediaUrl)}') center/cover;"></div>`}
                <div style="padding: 20px;">
                    <span style="color: var(--accent); font-size: 12px;">${post.category || 'Yangilik'}</span>
                    <h3>${escapeHtml(post.title)}</h3>
                    <p>${escapeHtml((post.content || '').substring(0, 120))}...</p>
                    <div style="display: flex; gap: 15px; font-size: 13px; color: var(--text-muted);">
                        <span><i class="far fa-calendar"></i> ${formatDate(post.date)}</span>
                        <span><i class="far fa-eye"></i> ${post.views || 0}</span>
                    </div>
                </div>
            </div>
        `).join('');
    }
    
    loadCategories();
    filterAndRender();
    
    if (categoryFilter) categoryFilter.addEventListener('change', (e) => { currentCategory = e.target.value; filterAndRender(); });
    if (searchInput) searchInput.addEventListener('input', (e) => { searchTerm = e.target.value.toLowerCase(); filterAndRender(); });
}

// ==================== BOKSCHILAR SAHIFASI ====================
function loadBoxersPage() {
    let players = getPlayers();
    const container = document.getElementById('boxersGrid');
    const searchInput = document.getElementById('searchBoxer');
    
    function render(filtered) {
        if (filtered.length === 0) {
            container.innerHTML = '<div class="empty-state">📭 Hozircha bokschilar yo\'q</div>';
            return;
        }
        container.innerHTML = filtered.map(player => `
            <div class="boxer-card" style="background: var(--bg-card); border-radius: 15px; padding: 20px; text-align: center;">
                <div style="width: 100px; height: 100px; background: var(--accent); border-radius: 50%; margin: 0 auto 15px; display: flex; align-items: center; justify-content: center;">
                    <i class="fas fa-user-ninja" style="font-size: 50px; color: white;"></i>
                </div>
                <h3>${escapeHtml(player.name)}</h3>
                <p style="color: var(--text-secondary);">${escapeHtml(player.team) || 'Mustaqil'} | ${escapeHtml(player.position) || 'Bokschi'}</p>
                ${player.stats ? `
                <div style="display: flex; justify-content: center; gap: 20px; margin-top: 15px;">
                    <div><span style="font-size: 24px; font-weight: bold; color: #10b981;">${player.stats.split('-')[0] || '0'}</span><br><small>G'ALABA</small></div>
                    <div><span style="font-size: 24px; font-weight: bold; color: #ef4444;">${player.stats.split('-')[1] || '0'}</span><br><small>MAG'LUBIYAT</small></div>
                </div>` : ''}
            </div>
        `).join('');
    }
    
    render(players);
    if (searchInput) searchInput.addEventListener('input', (e) => {
        const term = e.target.value.toLowerCase();
        render(players.filter(p => p.name?.toLowerCase().includes(term) || p.team?.toLowerCase().includes(term)));
    });
}

// ==================== JANGLAR SAHIFASI ====================
function loadFightsPage() {
    let matches = getMatches();
    const container = document.getElementById('fightsGrid');
    const searchInput = document.getElementById('searchFight');
    
    function render(filtered) {
        if (filtered.length === 0) {
            container.innerHTML = '<div class="empty-state">📭 Hech qanday jang yo\'q</div>';
            return;
        }
        container.innerHTML = filtered.map(fight => `
            <div class="fight-card" style="background: var(--bg-card); border-radius: 15px; padding: 20px; margin-bottom: 15px;">
                <div style="text-align: center; margin-bottom: 10px;"><span style="background: var(--accent); padding: 3px 12px; border-radius: 20px; font-size: 12px;">${escapeHtml(fight.league) || 'Professional Boxing'}</span></div>
                <div style="display: flex; justify-content: space-between; align-items: center; text-align: center;">
                    <div style="flex: 1;"><strong style="font-size: 18px;">${escapeHtml(fight.team1)}</strong></div>
                    <div style="font-size: 24px; font-weight: bold; color: var(--accent);">VS</div>
                    <div style="flex: 1;"><strong style="font-size: 18px;">${escapeHtml(fight.team2)}</strong></div>
                </div>
                <div style="text-align: center; margin-top: 15px; color: var(--text-secondary);">
                    <i class="far fa-calendar"></i> ${fight.date || 'Sana belgilanmagan'}
                    ${fight.status ? ` &bull; <span class="match-status ${fight.status === 'live' ? 'status-live' : fight.status === 'finished' ? 'status-finished' : 'status-upcoming'}">${fight.status}</span>` : ''}
                </div>
                <button onclick="showToast('Eslatma qo\'yildi!')" style="display: block; width: 100%; margin-top: 15px; background: var(--accent); color: white; border: none; padding: 10px; border-radius: 10px; cursor: pointer;">⏰ Eslatma qo'yish</button>
            </div>
        `).join('');
    }
    
    render(matches);
    if (searchInput) searchInput.addEventListener('input', (e) => {
        const term = e.target.value.toLowerCase();
        render(matches.filter(f => f.team1?.toLowerCase().includes(term) || f.team2?.toLowerCase().includes(term)));
    });
}

// ==================== INTERVYU SAHIFASI ====================
function loadInterviewsPage() {
    const posts = getPosts();
    const interviews = posts.filter(p => p.category === 'Intervyu');
    const container = document.getElementById('interviewsGrid');
    
    if (interviews.length === 0) {
        container.innerHTML = '<div class="empty-state">📭 Hozircha intervyular yo\'q</div>';
        return;
    }
    
    container.innerHTML = interviews.map(interview => `
        <div class="interview-card" onclick="window.location.href='post.html?id=${interview.id}'" style="background: var(--bg-card); border-radius: 15px; padding: 20px; margin-bottom: 15px; cursor: pointer; display: flex; gap: 15px; align-items: center; flex-wrap: wrap;">
            <div style="width: 60px; height: 60px; background: var(--accent); border-radius: 50%; display: flex; align-items: center; justify-content: center;"><i class="fas fa-microphone-alt" style="font-size: 24px; color: white;"></i></div>
            <div style="flex: 1;">
                <h3 style="margin: 0 0 5px;">${escapeHtml(interview.title)}</h3>
                <p style="margin: 0; color: var(--text-secondary);">${escapeHtml((interview.content || '').substring(0, 100))}...</p>
                <div style="margin-top: 8px; font-size: 12px; color: var(--text-muted);"><i class="far fa-eye"></i> ${interview.views || 0} ko'rish</div>
            </div>
        </div>
    `).join('');
}

// ==================== LIVE SAHIFASI ====================
function loadLivePage() {
    const matches = getMatches();
    const container = document.getElementById('upcomingFights');
    const liveMatches = matches.filter(m => m.status === 'live');
    const upcomingMatches = matches.filter(m => m.status !== 'live' && m.status !== 'finished');
    
    if (matches.length === 0) {
        container.innerHTML = '<p>Hech qanday jang rejalashtirilmagan</p>';
        return;
    }
    
    let html = '';
    
    if (liveMatches.length > 0) {
        html += '<h3 style="color: var(--accent);">🔴 JONLI EFIR</h3>';
        html += liveMatches.map(fight => `
            <div class="upcoming-card live-card" style="background: linear-gradient(135deg, var(--accent) 0%, #ff4757 100%); border-radius: 15px; padding: 20px; margin-bottom: 15px; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; color: white;">
                <div><strong>${escapeHtml(fight.team1)} vs ${escapeHtml(fight.team2)}</strong><br><small>${fight.league}</small></div>
                <div>🔴 LIVE NOW</div>
                <button onclick="showToast('Jonli efirga ulanish...')" style="background: white; color: var(--accent); border: none; padding: 8px 20px; border-radius: 8px; cursor: pointer;">▶ TOMOSHA QILISH</button>
            </div>
        `).join('');
    }
    
    if (upcomingMatches.length > 0) {
        html += '<h3 style="margin-top: 20px;">📅 YAQIN ORADA</h3>';
        html += upcomingMatches.map(fight => `
            <div class="upcoming-card" style="background: var(--bg-card); border-radius: 15px; padding: 20px; margin-bottom: 15px; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap;">
                <div><strong>${escapeHtml(fight.team1)} vs ${escapeHtml(fight.team2)}</strong><br><small>${fight.league}</small></div>
                <div>📅 ${fight.date || 'Sana noaniq'}</div>
                <button onclick="showToast('Eslatma qo\'yildi!')" class="btn-primary" style="background: var(--accent); color: white; border: none; padding: 8px 20px; border-radius: 8px; cursor: pointer;">⏰ Eslatma</button>
            </div>
        `).join('');
    }
    
    container.innerHTML = html;
}

// ==================== POST SAHIFASI ====================
function loadPostPage() {
    const urlParams = new URLSearchParams(window.location.search);
    const postId = urlParams.get('id');
    
    if (!postId) {
        window.location.href = 'index.html';
        return;
    }
    
    const posts = getPosts();
    const post = posts.find(p => p.id == postId);
    
    if (!post) {
        document.getElementById('postTitle').innerHTML = 'Post topilmadi';
        return;
    }
    
    incrementViews(postId);
    markAsRead(postId);
    
    document.title = `${post.title} | SPORT ENERGY`;
    document.getElementById('postTitle').innerHTML = escapeHtml(post.title);
    document.getElementById('postCategory').innerHTML = `<span style="background: var(--accent); padding: 5px 15px; border-radius: 20px; font-size: 12px;">${escapeHtml(post.category)}</span>`;
    document.getElementById('postDate').innerHTML = formatDate(post.date);
    document.getElementById('postViews').innerHTML = `${post.views || 0} ko'rish`;
    
    let mediaHtml = '';
    if (post.mediaType === 'video' && post.mediaUrl) {
        mediaHtml = `<div class="post-media"><iframe src="${getYouTubeEmbedUrl(post.mediaUrl)}" frameborder="0" allowfullscreen style="width:100%; min-height:400px; border-radius:15px;"></iframe></div>`;
    } else if (post.mediaUrl) {
        mediaHtml = `<div class="post-media"><img src="${fixMediaUrl(post.mediaUrl)}" alt="${escapeHtml(post.title)}" style="width:100%; border-radius:15px;"></div>`;
    }
    document.getElementById('postMedia').innerHTML = mediaHtml;
    document.getElementById('postContent').innerHTML = `<p>${escapeHtml(post.content).replace(/\n/g, '<br>')}</p>`;
    
    const settings = getSettings();
    const metaDesc = post.seoDesc || post.content.substring(0, 160);
    document.querySelector('meta[name="description"]')?.setAttribute('content', metaDesc);
    document.querySelector('meta[name="keywords"]')?.setAttribute('content', `${post.category}, ${post.title}, sport, yangiliklar`);
    
    displayComments();
    
    const relatedContainer = document.getElementById('relatedPosts');
    if (relatedContainer) {
        const related = posts.filter(p => p.id != postId && p.category === post.category).slice(0, 3);
        if (related.length > 0) {
            relatedContainer.innerHTML = related.map(p => `
                <a href="post.html?id=${p.id}" class="related-card" style="background: var(--bg-card); border-radius: 12px; padding: 15px; text-decoration: none; color: inherit;">
                    <h4>${escapeHtml(p.title)}</h4>
                    <p style="font-size: 12px; color: var(--text-muted);">${formatDate(p.date)}</p>
                </a>
            `).join('');
        } else {
            relatedContainer.innerHTML = '<p>Boshqa postlar yo\'q</p>';
        }
    }
}

// ==================== SAHIFA YUKLANGANDA ====================
document.addEventListener('DOMContentLoaded', () => {
    loadTheme();
    loadLanguage();
    initBurgerMenu();
    initBackToTop();
    initLoader();
    initWeather();
    initCookieConsent();
    initNewsletter();
    loadTicker();
    loadBanners();
    
    const path = window.location.pathname;
    
    if (path.includes('index.html') || path === '/' || path.endsWith('/')) {
        if (document.getElementById('homeCardGrid')) renderHomePosts();
        if (document.getElementById('trendingList')) loadTrendingPosts();
        if (document.querySelector('.poll-card')) loadPoll();
    }
    
    if (document.getElementById('newsGrid')) loadNewsPage();
    if (document.getElementById('boxersGrid')) loadBoxersPage();
    if (document.getElementById('fightsGrid')) loadFightsPage();
    if (document.getElementById('interviewsGrid')) loadInterviewsPage();
    if (document.getElementById('upcomingFights')) loadLivePage();
    if (path.includes('post.html')) loadPostPage();
});

// ==================== GLOBAL FUNKSIYALAR ====================
window.viewPost = function(id) {
    window.location.href = `post.html?id=${id}`;
};
window.incrementViews = incrementViews;
window.markAsRead = markAsRead;
window.escapeHtml = escapeHtml;
window.showToast = showToast;
window.acceptCookies = acceptCookies;
window.shareOnTelegram = shareOnTelegram;
window.shareOnWhatsApp = shareOnWhatsApp;
window.copyLink = copyLink;
window.vote = vote;
window.addComment = addComment;
window.toggleTheme = toggleTheme;
window.changeLanguage = changeLanguage;
window.getYouTubeEmbedUrl = getYouTubeEmbedUrl;

// ==================== YANGILIKLARNI KO'RSATISH (SIZ SO'RAGAN FUNKSIYA) ====================
function displayNews(posts) {
    const newsGrid = document.getElementById('newsGrid');
    if (!newsGrid) return;
    
    newsGrid.innerHTML = '';
    
    posts.forEach(post => {
        const videoHTML = post.mediaType === 'video' && post.mediaUrl ? `
            <div class="video-container">
                <iframe width="100%" height="315" src="${getYouTubeEmbedUrl(post.mediaUrl)}" frameborder="0" allowfullscreen></iframe>
            </div>
        ` : '';
        
        newsGrid.innerHTML += `
            <div class="news-card" style="background: var(--bg-card); border-radius: 15px; padding: 20px; margin-bottom: 20px;">
                <h3 style="color: var(--text-primary);">${escapeHtml(post.title)}</h3>
                ${videoHTML}
                <p style="color: var(--text-secondary);">${escapeHtml((post.content || '').substring(0, 200))}...</p>
            </div>
        `;
    });
}