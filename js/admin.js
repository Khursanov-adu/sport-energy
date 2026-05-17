// ==================== ADMIN PANEL - TO'LIQ FUNKSIONAL (TUZATILGAN) ====================

// Storage kalitlari
const STORAGE_KEYS = {
    POSTS: 'sport_posts',
    CATEGORIES: 'sport_categories',
    MATCHES: 'sport_matches',
    PLAYERS: 'sport_players',
    USERS: 'sport_users',
    SETTINGS: 'sport_settings',
    ACTIVITY: 'sport_activity',
    MEDIA: 'sport_media'
};

// ==================== YORDAMCHI FUNKSIYALAR ====================
function escapeHtml(str) {
    if (!str) return '';
    return str.replace(/[&<>]/g, function(m) {
        if (m === '&') return '&amp;';
        if (m === '<') return '&lt;';
        if (m === '>') return '&gt;';
        return m;
    });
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
    return date.toLocaleDateString('uz-UZ');
}

function showToastMessage(message, type = 'success') {
    const existing = document.querySelector('.toast-notification');
    if (existing) existing.remove();
    const toast = document.createElement('div');
    toast.className = `toast-notification ${type}`;
    toast.innerHTML = `<i class="fas ${type === 'success' ? 'fa-check-circle' : type === 'error' ? 'fa-exclamation-circle' : 'fa-info-circle'}"></i><span>${message}</span>`;
    document.body.appendChild(toast);
    setTimeout(() => {
        toast.style.opacity = '0';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

// ==================== MA'LUMOTLARNI OLISH/SAQLASH ====================
function getData(key) {
    const saved = localStorage.getItem(key);
    if (saved && saved !== 'undefined') {
        try { 
            return JSON.parse(saved); 
        } catch(e) { 
            return []; 
        }
    }
    
    // Default qiymatlar
    if (key === STORAGE_KEYS.CATEGORIES) return ['UFC', 'MMA', 'Boks', 'Intervyu'];
    if (key === STORAGE_KEYS.USERS) return [{ id: 1, name: 'Admin', email: 'admin@sportenergy.uz', password: 'admin123', role: 'admin', status: 'active', createdAt: new Date().toISOString() }];
    if (key === STORAGE_KEYS.SETTINGS) return { 
        siteName: 'SPORT ENERGY', 
        siteDescription: "O'zbekiston va Markaziy Osiyo sport olamidagi eng so'nggi yangiliklar", 
        contactEmail: 'info@sportenergy.uz', 
        telegramUrl: 'https://t.me/sportenergy_uz', 
        instagramUrl: 'https://instagram.com/sportenergy.uz', 
        youtubeUrl: 'https://youtube.com/@sportenergy',
        commentModeration: 'manual',
        registrationEnabled: 'yes'
    };
    if (key === STORAGE_KEYS.POSTS) return [];
    if (key === STORAGE_KEYS.MEDIA) return [];
    if (key === STORAGE_KEYS.MATCHES) return [];
    if (key === STORAGE_KEYS.PLAYERS) return [];
    if (key === STORAGE_KEYS.ACTIVITY) return [];
    return [];
}

function saveData(key, data) {
    localStorage.setItem(key, JSON.stringify(data));
}

function addActivity(message, type = 'info') {
    let activities = getData(STORAGE_KEYS.ACTIVITY);
    if (!activities) activities = [];
    activities.unshift({ 
        id: Date.now(), 
        message: message, 
        time: new Date().toISOString(), 
        icon: 'fa-info-circle', 
        type: type 
    });
    if (activities.length > 50) activities.pop();
    saveData(STORAGE_KEYS.ACTIVITY, activities);
    loadActivityLog();
}

// ==================== ADMIN LOGIN (TUZATILGAN) ====================
function checkAdminAuth() {
    const isLoggedIn = localStorage.getItem('sport_admin_logged_in');
    const loginSection = document.getElementById('loginSection');
    const adminContent = document.getElementById('adminContent');
    
    if (isLoggedIn === 'true') {
        if (loginSection) loginSection.style.display = 'none';
        if (adminContent) adminContent.style.display = 'block';
        initAdminPanel();
    } else {
        if (loginSection) loginSection.style.display = 'flex';
        if (adminContent) adminContent.style.display = 'none';
    }
}

function initAdminLogin() {
    const form = document.getElementById('loginForm');
    const usernameInput = document.getElementById('loginUsername');
    const passwordInput = document.getElementById('loginPassword');
    const errorEl = document.getElementById('loginError');
    
    if (!form) {
        console.error('Login form topilmadi!');
        return;
    }
    
    form.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const username = usernameInput ? usernameInput.value : '';
        const password = passwordInput ? passwordInput.value : '';
        
        // ADMIN PAROL: admin123
        if (username === 'admin' && password === 'admin123') {
            localStorage.setItem('sport_admin_logged_in', 'true');
            localStorage.setItem('sport_admin_user', JSON.stringify({ username: 'admin', role: 'admin' }));
            
            // Login sectionni yashirish
            const loginSection = document.getElementById('loginSection');
            const adminContent = document.getElementById('adminContent');
            
            if (loginSection) loginSection.style.display = 'none';
            if (adminContent) {
                adminContent.style.display = 'block';
                initAdminPanel();
            }
            
            addActivity('Admin panelga kirdi', 'login');
            showToastMessage('Xush kelibsiz, Admin!', 'success');
        } else {
            if (errorEl) {
                errorEl.style.display = 'block';
                errorEl.textContent = '❌ Username yoki parol noto\'g\'ri! (admin / admin123)';
                setTimeout(function() {
                    errorEl.style.display = 'none';
                }, 3000);
            } else {
                alert('Username yoki parol noto\'g\'ri! (admin / admin123)');
            }
        }
    });
}

function logout() {
    localStorage.removeItem('sport_admin_logged_in');
    localStorage.removeItem('sport_admin_user');
    
    const loginSection = document.getElementById('loginSection');
    const adminContent = document.getElementById('adminContent');
    
    if (loginSection) loginSection.style.display = 'flex';
    if (adminContent) adminContent.style.display = 'none';
    
    // Formani tozalash
    const usernameInput = document.getElementById('loginUsername');
    const passwordInput = document.getElementById('loginPassword');
    if (usernameInput) usernameInput.value = '';
    if (passwordInput) passwordInput.value = '';
    
    showToastMessage('Chiqildi!', 'info');
}

// ==================== SIDEBAR NAVIGATION ====================
function initSidebar() {
    const menuItems = document.querySelectorAll('.sidebar-menu li');
    const sections = document.querySelectorAll('.section');
    const pageTitle = document.getElementById('pageTitle');
    
    menuItems.forEach(function(item) {
        item.addEventListener('click', function() {
            const sectionId = item.getAttribute('data-section');
            if (!sectionId) return;
            
            menuItems.forEach(function(i) { i.classList.remove('active'); });
            item.classList.add('active');
            
            sections.forEach(function(section) {
                section.style.display = section.id === sectionId ? 'block' : 'none';
            });
            
            const names = {
                dashboard: 'Dashboard', posts: 'Yangiliklar', categories: 'Kategoriyalar',
                media: 'Media', matches: 'Janglar', players: 'Jangchilar',
                comments: 'Izohlar', users: 'Foydalanuvchilar', backup: 'Backup', settings: 'Sozlamalar'
            };
            if (pageTitle) pageTitle.textContent = names[sectionId] || sectionId;
            
            if (sectionId === 'dashboard') loadDashboard();
            if (sectionId === 'posts') loadPostsList();
            if (sectionId === 'categories') loadCategoriesList();
            if (sectionId === 'matches') loadMatchesList();
            if (sectionId === 'players') loadPlayersList();
            if (sectionId === 'users') loadUsersList();
            if (sectionId === 'comments') loadCommentsList();
        });
    });
    
    const menuToggle = document.getElementById('menuToggle');
    const sidebar = document.getElementById('sidebar');
    if (menuToggle && sidebar) {
        menuToggle.addEventListener('click', function() {
            sidebar.classList.toggle('open');
        });
    }
}

// ==================== DASHBOARD ====================
function loadDashboard() {
    const posts = getData(STORAGE_KEYS.POSTS);
    const users = getData(STORAGE_KEYS.USERS);
    const media = getData(STORAGE_KEYS.MEDIA);
    const comments = getAllComments();
    
    const totalPostsEl = document.getElementById('totalPosts');
    const totalMediaEl = document.getElementById('totalMedia');
    const totalCommentsStatEl = document.getElementById('totalCommentsStat');
    const totalUsersStatEl = document.getElementById('totalUsersStat');
    const postsBadgeEl = document.getElementById('postsBadge');
    const commentsBadgeEl = document.getElementById('commentsBadge');
    
    if (totalPostsEl) totalPostsEl.textContent = posts.length;
    if (totalMediaEl) totalMediaEl.textContent = media.length;
    if (totalCommentsStatEl) totalCommentsStatEl.textContent = comments.length;
    if (totalUsersStatEl) totalUsersStatEl.textContent = users.length;
    if (postsBadgeEl) postsBadgeEl.textContent = posts.length;
    if (commentsBadgeEl) commentsBadgeEl.textContent = comments.filter(function(c) { return c.status === 'pending'; }).length;
    
    loadActivityLog();
    initDashboardChart();
}

function getAllComments() {
    const posts = getData(STORAGE_KEYS.POSTS);
    let allComments = [];
    posts.forEach(function(post) {
        const comments = JSON.parse(localStorage.getItem('post_comments_' + post.id) || '[]');
        comments.forEach(function(c) {
            allComments.push({ ...c, postId: post.id, postTitle: post.title });
        });
    });
    return allComments;
}

function loadActivityLog() {
    const activities = getData(STORAGE_KEYS.ACTIVITY);
    const container = document.getElementById('activityList');
    if (!container) return;
    
    if (!activities || activities.length === 0) {
        container.innerHTML = '<div class="activity-item">Hozircha hech qanday harakat yo\'q</div>';
        return;
    }
    
    container.innerHTML = activities.slice(0, 10).map(function(act) {
        return '<div class="activity-item"><i class="fas fa-info-circle"></i><span>' + escapeHtml(act.message) + '</span><span class="activity-time">' + formatDate(act.time) + '</span></div>';
    }).join('');
}

function initDashboardChart() {
    const canvas = document.getElementById('dashboardChart');
    if (!canvas || typeof Chart === 'undefined') return;
    
    const posts = getData(STORAGE_KEYS.POSTS);
    const last7Days = [];
    const counts = [];
    
    for (let i = 6; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        const dateStr = date.toISOString().split('T')[0];
        last7Days.push(dateStr.slice(5));
        const count = posts.filter(function(p) { return p.date && p.date.split('T')[0] === dateStr; }).length;
        counts.push(count);
    }
    
    new Chart(canvas, {
        type: 'line',
        data: {
            labels: last7Days,
            datasets: [{
                label: 'Postlar soni',
                data: counts,
                borderColor: '#e31e24',
                backgroundColor: 'rgba(227,30,36,0.1)',
                tension: 0.3,
                fill: true
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: { legend: { labels: { color: '#fff' } } },
            scales: {
                y: { ticks: { color: '#b0b0b0' }, grid: { color: '#2a2a2a' } },
                x: { ticks: { color: '#b0b0b0' }, grid: { color: '#2a2a2a' } }
            }
        }
    });
}

// ==================== POSTS ====================
function loadCategorySelect(selectId) {
    const select = document.getElementById(selectId);
    if (!select) return;
    
    const categories = getData(STORAGE_KEYS.CATEGORIES);
    select.innerHTML = '<option value="">Kategoriya tanlang</option>';
    categories.forEach(function(cat) {
        select.innerHTML += '<option value="' + escapeHtml(cat) + '">' + escapeHtml(cat) + '</option>';
    });
}

function initPostForm() {
    const form = document.getElementById('postForm');
    if (!form) return;
    
    loadCategorySelect('postCategory');
    
    form.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const newPost = {
            id: Date.now(),
            title: document.getElementById('postTitle').value,
            category: document.getElementById('postCategory').value,
            content: document.getElementById('postContent').value,
            mediaUrl: document.getElementById('postMediaUrl').value || '',
            mediaType: document.getElementById('postMediaType').value,
            date: new Date().toISOString(),
            views: 0
        };
        
        if (!newPost.title || !newPost.category || !newPost.content) {
            showToastMessage('Barcha maydonlarni to\'ldiring!', 'error');
            return;
        }
        
        const posts = getData(STORAGE_KEYS.POSTS);
        posts.unshift(newPost);
        saveData(STORAGE_KEYS.POSTS, posts);
        form.reset();
        loadPostsList();
        addActivity('Yangi post qo\'shildi: ' + newPost.title, 'post');
        showToastMessage('Post qo\'shildi!', 'success');
    });
}

function loadPostsList() {
    const posts = getData(STORAGE_KEYS.POSTS);
    const container = document.getElementById('postsList');
    if (!container) return;
    
    if (!posts || posts.length === 0) {
        container.innerHTML = '<div class="empty-state">📭 Hozircha hech qanday post yo\'q</div>';
        return;
    }
    
    container.innerHTML = posts.map(function(post) {
        return '<div class="list-item" data-id="' + post.id + '">' +
            '<div class="list-item-info">' +
                '<i class="fas ' + (post.mediaType === 'video' ? 'fa-video' : 'fa-image') + '" style="color: var(--primary)"></i>' +
                '<div>' +
                    '<h4>' + escapeHtml(post.title) + '</h4>' +
                    '<p>' + escapeHtml(post.category) + ' | ' + formatDate(post.date) + ' | ' + (post.views || 0) + ' ko\'rish</p>' +
                '</div>' +
            '</div>' +
            '<div class="list-item-actions">' +
                '<button class="delete-btn" onclick="deletePost(' + post.id + ')"><i class="fas fa-trash"></i></button>' +
            '</div>' +
        '</div>';
    }).join('');
    
    const postsBadge = document.getElementById('postsBadge');
    if (postsBadge) postsBadge.textContent = posts.length;
}

function deletePost(id) {
    if (confirm('Postni o\'chirmoqchimisiz?')) {
        let posts = getData(STORAGE_KEYS.POSTS);
        const deleted = posts.find(function(p) { return p.id === id; });
        posts = posts.filter(function(p) { return p.id !== id; });
        saveData(STORAGE_KEYS.POSTS, posts);
        loadPostsList();
        addActivity('Post o\'chirildi: ' + (deleted ? deleted.title : ''), 'delete');
        showToastMessage('Post o\'chirildi!', 'success');
    }
}

// ==================== CATEGORIES ====================
function initCategoryForm() {
    const form = document.getElementById('categoryForm');
    if (!form) return;
    
    form.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const newCategory = document.getElementById('categoryName').value.trim();
        if (!newCategory) {
            showToastMessage('Kategoriya nomini kiriting!', 'error');
            return;
        }
        
        let categories = getData(STORAGE_KEYS.CATEGORIES);
        if (!categories.includes(newCategory)) {
            categories.push(newCategory);
            saveData(STORAGE_KEYS.CATEGORIES, categories);
            loadCategoriesList();
            loadCategorySelect('postCategory');
            addActivity('Yangi kategoriya qo\'shildi: ' + newCategory, 'edit');
            showToastMessage('Kategoriya qo\'shildi!', 'success');
        } else {
            showToastMessage('Bu kategoriya allaqachon mavjud!', 'warning');
        }
        document.getElementById('categoryName').value = '';
    });
}

function loadCategoriesList() {
    let categories = getData(STORAGE_KEYS.CATEGORIES);
    const container = document.getElementById('categoriesList');
    if (!container) return;
    
    if (!categories || categories.length === 0) {
        container.innerHTML = '<div class="empty-state">📭 Kategoriyalar yo\'q. Yangi qo\'shing!</div>';
        return;
    }
    
    container.innerHTML = categories.map(function(cat) {
        return '<div class="list-item">' +
            '<div class="list-item-info">' +
                '<i class="fas fa-tag" style="color: var(--primary)"></i>' +
                '<span>' + escapeHtml(cat) + '</span>' +
            '</div>' +
            '<div class="list-item-actions">' +
                '<button class="delete-btn" onclick="deleteCategory(\'' + escapeHtml(cat) + '\')"><i class="fas fa-trash"></i></button>' +
            '</div>' +
        '</div>';
    }).join('');
}

function deleteCategory(category) {
    if (confirm('"' + category + '" kategoriyasini o\'chirmoqchimisiz?')) {
        let categories = getData(STORAGE_KEYS.CATEGORIES);
        categories = categories.filter(function(c) { return c !== category; });
        saveData(STORAGE_KEYS.CATEGORIES, categories);
        loadCategoriesList();
        loadCategorySelect('postCategory');
        addActivity('Kategoriya o\'chirildi: ' + category, 'delete');
        showToastMessage('Kategoriya o\'chirildi!', 'success');
    }
}

// ==================== MATCHES ====================
function initMatchForm() {
    const form = document.getElementById('matchForm');
    if (!form) return;
    
    form.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const newMatch = {
            id: Date.now(),
            team1: document.getElementById('matchTeam1').value,
            team2: document.getElementById('matchTeam2').value,
            league: document.getElementById('matchLeague').value,
            date: document.getElementById('matchDate').value
        };
        
        let matches = getData(STORAGE_KEYS.MATCHES);
        matches.push(newMatch);
        saveData(STORAGE_KEYS.MATCHES, matches);
        form.reset();
        loadMatchesList();
        addActivity('Yangi jang qo\'shildi: ' + newMatch.team1 + ' vs ' + newMatch.team2, 'post');
        showToastMessage('Jang qo\'shildi!', 'success');
    });
}

function loadMatchesList() {
    const matches = getData(STORAGE_KEYS.MATCHES);
    const container = document.getElementById('matchesList');
    if (!container) return;
    
    if (!matches || matches.length === 0) {
        container.innerHTML = '<div class="empty-state">📭 Hozircha janglar yo\'q</div>';
        return;
    }
    
    container.innerHTML = matches.map(function(match) {
        return '<div class="list-item">' +
            '<div class="list-item-info">' +
                '<i class="fas fa-trophy" style="color: var(--primary)"></i>' +
                '<div>' +
                    '<h4>' + escapeHtml(match.team1) + ' vs ' + escapeHtml(match.team2) + '</h4>' +
                    '<p>' + escapeHtml(match.league) + ' | ' + (match.date || 'Sana noaniq') + '</p>' +
                '</div>' +
            '</div>' +
            '<div class="list-item-actions">' +
                '<button class="delete-btn" onclick="deleteMatch(' + match.id + ')"><i class="fas fa-trash"></i></button>' +
            '</div>' +
        '</div>';
    }).join('');
}

function deleteMatch(id) {
    if (confirm('Jangni o\'chirmoqchimisiz?')) {
        let matches = getData(STORAGE_KEYS.MATCHES);
        matches = matches.filter(function(m) { return m.id !== id; });
        saveData(STORAGE_KEYS.MATCHES, matches);
        loadMatchesList();
        addActivity('Jang o\'chirildi', 'delete');
        showToastMessage('Jang o\'chirildi!', 'success');
    }
}

// ==================== PLAYERS ====================
function initPlayerForm() {
    const form = document.getElementById('playerForm');
    if (!form) return;
    
    form.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const newPlayer = {
            id: Date.now(),
            name: document.getElementById('playerName').value,
            team: document.getElementById('playerTeam').value,
            position: document.getElementById('playerPosition').value,
            stats: document.getElementById('playerStats').value
        };
        
        let players = getData(STORAGE_KEYS.PLAYERS);
        players.push(newPlayer);
        saveData(STORAGE_KEYS.PLAYERS, players);
        form.reset();
        loadPlayersList();
        addActivity('Yangi jangchi qo\'shildi: ' + newPlayer.name, 'post');
        showToastMessage('Jangchi qo\'shildi!', 'success');
    });
}

function loadPlayersList() {
    const players = getData(STORAGE_KEYS.PLAYERS);
    const container = document.getElementById('playersList');
    if (!container) return;
    
    if (!players || players.length === 0) {
        container.innerHTML = '<div class="empty-state">📭 Hozircha jangchilar yo\'q</div>';
        return;
    }
    
    container.innerHTML = players.map(function(player) {
        return '<div class="list-item">' +
            '<div class="list-item-info">' +
                '<i class="fas fa-user-fighter" style="color: var(--primary)"></i>' +
                '<div>' +
                    '<h4>' + escapeHtml(player.name) + '</h4>' +
                    '<p>' + escapeHtml(player.team) + ' | ' + escapeHtml(player.position) + ' | ' + escapeHtml(player.stats || 'statistika yo\'q') + '</p>' +
                '</div>' +
            '</div>' +
            '<div class="list-item-actions">' +
                '<button class="delete-btn" onclick="deletePlayer(' + player.id + ')"><i class="fas fa-trash"></i></button>' +
            '</div>' +
        '</div>';
    }).join('');
}

function deletePlayer(id) {
    if (confirm('Jangchini o\'chirmoqchimisiz?')) {
        let players = getData(STORAGE_KEYS.PLAYERS);
        players = players.filter(function(p) { return p.id !== id; });
        saveData(STORAGE_KEYS.PLAYERS, players);
        loadPlayersList();
        addActivity('Jangchi o\'chirildi', 'delete');
        showToastMessage('Jangchi o\'chirildi!', 'success');
    }
}

// ==================== USERS ====================
function loadUsersList() {
    let users = getData(STORAGE_KEYS.USERS);
    const container = document.getElementById('usersList');
    if (!container) return;
    
    if (!users || users.length === 0) {
        container.innerHTML = '<div class="empty-state">📭 Foydalanuvchilar yo\'q</div>';
        return;
    }
    
    container.innerHTML = users.map(function(user) {
        return '<div class="list-item">' +
            '<div class="list-item-info">' +
                '<i class="fas ' + (user.role === 'admin' ? 'fa-user-shield' : 'fa-user') + '" style="color: var(--primary)"></i>' +
                '<div>' +
                    '<h4>' + escapeHtml(user.name) + '</h4>' +
                    '<p>' + escapeHtml(user.email) + ' | ' + (user.role || 'user') + ' | ' + (user.status || 'active') + '</p>' +
                '</div>' +
            '</div>' +
            '<div class="list-item-actions">' +
                '<button class="delete-btn" onclick="deleteUser(' + user.id + ')"><i class="fas fa-trash"></i></button>' +
            '</div>' +
        '</div>';
    }).join('');
}

function deleteUser(id) {
    if (confirm('Foydalanuvchini o\'chirmoqchimisiz?')) {
        let users = getData(STORAGE_KEYS.USERS);
        users = users.filter(function(u) { return u.id !== id; });
        saveData(STORAGE_KEYS.USERS, users);
        loadUsersList();
        addActivity('Foydalanuvchi o\'chirildi', 'delete');
        showToastMessage('Foydalanuvchi o\'chirildi!', 'success');
    }
}

// ==================== COMMENTS ====================
function loadCommentsList() {
    let comments = getAllComments();
    const container = document.getElementById('commentsList');
    if (!container) return;
    
    if (!comments || comments.length === 0) {
        container.innerHTML = '<div class="empty-state">📭 Izohlar yo\'q</div>';
        return;
    }
    
    container.innerHTML = comments.map(function(comment) {
        return '<div class="list-item">' +
            '<div class="list-item-info">' +
                '<i class="fas fa-comment" style="color: var(--primary)"></i>' +
                '<div>' +
                    '<h4>' + escapeHtml(comment.name) + ' - ' + escapeHtml(comment.postTitle) + '</h4>' +
                    '<p>' + escapeHtml(comment.text) + '</p>' +
                    '<small>' + formatDate(comment.date) + '</small>' +
                '</div>' +
            '</div>' +
            '<div class="list-item-actions">' +
                '<button class="delete-btn" onclick="deleteComment(' + comment.postId + ', ' + comment.id + ')"><i class="fas fa-trash"></i></button>' +
            '</div>' +
        '</div>';
    }).join('');
}

function deleteComment(postId, commentId) {
    let comments = JSON.parse(localStorage.getItem('post_comments_' + postId) || '[]');
    comments = comments.filter(function(c) { return c.id !== commentId; });
    localStorage.setItem('post_comments_' + postId, JSON.stringify(comments));
    loadCommentsList();
    showToastMessage('Izoh o\'chirildi!', 'success');
}

// ==================== MEDIA ====================
function initMediaUpload() {
    const mediaInput = document.getElementById('mediaInput');
    const dropZone = document.getElementById('mediaDropZone');
    
    if (dropZone && mediaInput) {
        dropZone.addEventListener('click', function() { mediaInput.click(); });
    }
    
    if (mediaInput) {
        mediaInput.addEventListener('change', function(e) {
            const files = Array.from(e.target.files);
            files.forEach(function(file) {
                const reader = new FileReader();
                reader.onload = function(event) {
                    let media = getData(STORAGE_KEYS.MEDIA);
                    media.push({
                        id: Date.now(),
                        name: file.name,
                        type: file.type,
                        data: event.target.result,
                        date: new Date().toISOString()
                    });
                    saveData(STORAGE_KEYS.MEDIA, media);
                    loadMediaList();
                    showToastMessage(file.name + ' yuklandi!', 'success');
                };
                reader.readAsDataURL(file);
            });
        });
    }
    
    loadMediaList();
}

function loadMediaList() {
    const media = getData(STORAGE_KEYS.MEDIA);
    const container = document.getElementById('mediaPreview');
    if (!container) return;
    
    if (!media || media.length === 0) {
        container.innerHTML = '<div class="empty-state">📭 Hali media fayllar yo\'q</div>';
        return;
    }
    
    container.innerHTML = media.map(function(item) {
        return '<div class="media-item">' +
            (item.type.startsWith('image') ? 
                '<img src="' + item.data + '" alt="' + item.name + '">' : 
                '<video src="' + item.data + '" controls></video>') +
            '<p>' + item.name.substring(0, 20) + '</p>' +
            '<button class="delete-btn" onclick="deleteMedia(\'' + item.id + '\')"><i class="fas fa-trash"></i></button>' +
        '</div>';
    }).join('');
}

function deleteMedia(id) {
    let media = getData(STORAGE_KEYS.MEDIA);
    media = media.filter(function(m) { return m.id != id; });
    saveData(STORAGE_KEYS.MEDIA, media);
    loadMediaList();
    showToastMessage('Media o\'chirildi!', 'success');
}

// ==================== BACKUP & SETTINGS ====================
function initBackup() {
    const backupBtn = document.getElementById('backupAllData');
    const clearAllBtn = document.getElementById('clearAllData');
    const clearPostsBtn = document.getElementById('clearAllPosts');
    const resetSettingsBtn = document.getElementById('resetAllSettings');
    const exportMediaBtn = document.getElementById('exportMediaBtn');
    const exportMatchesBtn = document.getElementById('exportMatchesBtn');
    
    if (backupBtn) {
        backupBtn.addEventListener('click', function() {
            const allData = {};
            for (const key in STORAGE_KEYS) {
                allData[STORAGE_KEYS[key]] = getData(STORAGE_KEYS[key]);
            }
            const dataStr = JSON.stringify(allData, null, 2);
            const blob = new Blob([dataStr], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'sport_energy_backup_' + new Date().toISOString().split('T')[0] + '.json';
            a.click();
            URL.revokeObjectURL(url);
            showToastMessage('Zaxira olindi!', 'success');
        });
    }
    
    if (clearAllBtn) {
        clearAllBtn.addEventListener('click', function() {
            if (confirm('❗❗❗ BARCHA MA\'LUMOTLAR O\'CHIRILADI! Bu amal qaytarilmaydi. Davom etasizmi?')) {
                localStorage.clear();
                showToastMessage('Barcha ma\'lumotlar o\'chirildi!', 'success');
                setTimeout(function() { location.reload(); }, 1500);
            }
        });
    }
    
    if (clearPostsBtn) {
        clearPostsBtn.addEventListener('click', function() {
            if (confirm('Barcha postlarni o\'chirmoqchimisiz?')) {
                saveData(STORAGE_KEYS.POSTS, []);
                loadPostsList();
                addActivity('Barcha postlar o\'chirildi', 'delete');
                showToastMessage('Barcha postlar o\'chirildi!', 'success');
            }
        });
    }
    
    if (resetSettingsBtn) {
        resetSettingsBtn.addEventListener('click', function() {
            if (confirm('Barcha sozlamalarni tiklash kerakmi?')) {
                localStorage.removeItem(STORAGE_KEYS.SETTINGS);
                initSettings();
                showToastMessage('Sozlamalar tiklandi!', 'success');
            }
        });
    }
    
    if (exportMediaBtn) {
        exportMediaBtn.addEventListener('click', function() {
            const media = getData(STORAGE_KEYS.MEDIA);
            const dataStr = JSON.stringify(media, null, 2);
            const blob = new Blob([dataStr], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'media_export_' + new Date().toISOString().split('T')[0] + '.json';
            a.click();
            URL.revokeObjectURL(url);
            showToastMessage('Media eksport qilindi!', 'success');
        });
    }
    
    if (exportMatchesBtn) {
        exportMatchesBtn.addEventListener('click', function() {
            const matches = getData(STORAGE_KEYS.MATCHES);
            const dataStr = JSON.stringify(matches, null, 2);
            const blob = new Blob([dataStr], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'matches_export_' + new Date().toISOString().split('T')[0] + '.json';
            a.click();
            URL.revokeObjectURL(url);
            showToastMessage('Janglar eksport qilindi!', 'success');
        });
    }
}

function initSettings() {
    const settings = getData(STORAGE_KEYS.SETTINGS);
    
    const siteName = document.getElementById('siteName');
    const siteDescription = document.getElementById('siteDescription');
    const contactEmail = document.getElementById('contactEmail');
    const telegramUrl = document.getElementById('telegramUrl');
    const instagramUrl = document.getElementById('instagramUrl');
    const youtubeUrl = document.getElementById('youtubeUrl');
    
    if (siteName) siteName.value = settings.siteName || 'SPORT ENERGY';
    if (siteDescription) siteDescription.value = settings.siteDescription || '';
    if (contactEmail) contactEmail.value = settings.contactEmail || 'info@sportenergy.uz';
    if (telegramUrl) telegramUrl.value = settings.telegramUrl || 'https://t.me/sportenergy_uz';
    if (instagramUrl) instagramUrl.value = settings.instagramUrl || 'https://instagram.com/sportenergy.uz';
    if (youtubeUrl) youtubeUrl.value = settings.youtubeUrl || 'https://youtube.com/@sportenergy';
    
    const generalForm = document.getElementById('generalSettings');
    if (generalForm) {
        generalForm.addEventListener('submit', function(e) {
            e.preventDefault();
            const newSettings = { ...getData(STORAGE_KEYS.SETTINGS) };
            newSettings.siteName = document.getElementById('siteName').value;
            newSettings.siteDescription = document.getElementById('siteDescription').value;
            newSettings.contactEmail = document.getElementById('contactEmail').value;
            saveData(STORAGE_KEYS.SETTINGS, newSettings);
            showToastMessage('Sozlamalar saqlandi!', 'success');
        });
    }
    
    const socialForm = document.getElementById('socialSettings');
    if (socialForm) {
        socialForm.addEventListener('submit', function(e) {
            e.preventDefault();
            const newSettings = { ...getData(STORAGE_KEYS.SETTINGS) };
            newSettings.telegramUrl = document.getElementById('telegramUrl').value;
            newSettings.instagramUrl = document.getElementById('instagramUrl').value;
            newSettings.youtubeUrl = document.getElementById('youtubeUrl').value;
            saveData(STORAGE_KEYS.SETTINGS, newSettings);
            showToastMessage('Sozlamalar saqlandi!', 'success');
        });
    }
}

// ==================== GLOBAL QIDIRUV ====================
function initGlobalSearch() {
    const searchInput = document.getElementById('globalSearch');
    const searchResults = document.getElementById('searchResults');
    if (!searchInput || !searchResults) return;
    
    searchInput.addEventListener('input', function(e) {
        const term = e.target.value.toLowerCase().trim();
        
        if (term.length < 2) {
            searchResults.style.display = 'none';
            return;
        }
        
        const posts = getData(STORAGE_KEYS.POSTS);
        const matches = getData(STORAGE_KEYS.MATCHES);
        const players = getData(STORAGE_KEYS.PLAYERS);
        const results = [];
        
        posts.forEach(function(post) {
            if (post.title.toLowerCase().includes(term) || (post.content && post.content.toLowerCase().includes(term))) {
                results.push({ type: 'post', title: post.title, id: post.id, icon: 'fa-newspaper' });
            }
        });
        
        matches.forEach(function(match) {
            if (match.team1.toLowerCase().includes(term) || match.team2.toLowerCase().includes(term)) {
                results.push({ type: 'match', title: match.team1 + ' vs ' + match.team2, id: match.id, icon: 'fa-trophy' });
            }
        });
        
        players.forEach(function(player) {
            if (player.name.toLowerCase().includes(term)) {
                results.push({ type: 'player', title: player.name, id: player.id, icon: 'fa-user-fighter' });
            }
        });
        
        if (results.length === 0) {
            searchResults.innerHTML = '<div style="padding: 10px; text-align: center;">Hech narsa topilmadi</div>';
        } else {
            searchResults.innerHTML = results.slice(0, 5).map(function(r) {
                return '<div style="padding: 10px; border-bottom: 1px solid var(--border); cursor: pointer;" onclick="searchResultClick(\'' + r.type + '\', ' + r.id + ')">' +
                    '<i class="fas ' + r.icon + '" style="color: var(--primary); margin-right: 10px;"></i>' +
                    '<span>' + escapeHtml(r.title) + '</span>' +
                '</div>';
            }).join('');
        }
        
        searchResults.style.display = 'block';
    });
    
    document.addEventListener('click', function(e) {
        if (!searchInput.contains(e.target) && !searchResults.contains(e.target)) {
            searchResults.style.display = 'none';
        }
    });
}

function searchResultClick(type, id) {
    if (type === 'post') {
        window.open('../post.html?id=' + id, '_blank');
    } else {
        showToastMessage(type + ' ID: ' + id, 'info');
    }
    document.getElementById('searchResults').style.display = 'none';
}

function updateCurrentTime() {
    const timeEl = document.getElementById('currentTime');
    if (!timeEl) return;
    
    const now = new Date();
    timeEl.textContent = now.toLocaleTimeString('uz-UZ', { hour: '2-digit', minute: '2-digit' });
}

// ==================== ADMIN PANEL INIT ====================
function initAdminPanel() {
    initSidebar();
    initPostForm();
    initCategoryForm();
    initMatchForm();
    initPlayerForm();
    initBackup();
    initSettings();
    initMediaUpload();
    initGlobalSearch();
    loadDashboard();
    
    setInterval(updateCurrentTime, 1000);
    updateCurrentTime();
    
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) logoutBtn.addEventListener('click', logout);
}

// ==================== SAHIFA YUKLANGANDA ====================
document.addEventListener('DOMContentLoaded', function() {
    initAdminLogin();
    checkAdminAuth();
});

// Global funksiyalar (onclick uchun)
window.deletePost = deletePost;
window.deleteCategory = deleteCategory;
window.deleteMatch = deleteMatch;
window.deletePlayer = deletePlayer;
window.deleteUser = deleteUser;
window.deleteComment = deleteComment;
window.deleteMedia = deleteMedia;
window.searchResultClick = searchResultClick;
window.showToastMessage = showToastMessage;
window.logout = logout;