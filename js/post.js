// ==================== POST DETAIL PAGE ====================

// URL dan post ID ni olish
function getPostIdFromUrl() {
    const urlParams = new URLSearchParams(window.location.search);
    return urlParams.get('id');
}

// ID bo'yicha postni topish
function getPostById(postId) {
    const posts = getPosts();
    return posts.find(post => post.id == postId);
}

// Ko'rishlar sonini oshirish
function incrementViews(postId) {
    const posts = getPosts();
    const postIndex = posts.findIndex(p => p.id == postId);
    if (postIndex !== -1) {
        posts[postIndex].views = (posts[postIndex].views || 0) + 1;
        localStorage.setItem(STORAGE_KEY, JSON.stringify(posts));
    }
}

// YouTube ID ni olish
function getYouTubeId(url) {
    if (!url) return null;
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
    const match = url.match(regExp);
    return (match && match[2].length === 11) ? match[2] : null;
}

// ==================== ORQAGA QAYTISH (TO'G'RILANGAN) ====================
function goBack() {
    // Oldingi sahifa mavjudligini tekshirish
    if (document.referrer && document.referrer !== "") {
        window.history.back();
    } else {
        // Agar oldingi sahifa bo'lmasa, bosh sahifaga o'tish
        window.location.href = 'index.html';
    }
}

// ==================== POSTNI RENDER QILISH ====================
function renderPostDetail() {
    const container = document.getElementById('postDetail');
    if (!container) return;
    
    const postId = getPostIdFromUrl();
    
    if (!postId) {
        container.innerHTML = `
            <div class="no-posts">
                <i class="fas fa-exclamation-triangle"></i>
                <h3>Post topilmadi</h3>
                <p>Noto'g'ri havola.</p>
                <a href="index.html" class="btn-red">🏠 Bosh sahifaga qaytish</a>
            </div>
        `;
        return;
    }
    
    const post = getPostById(parseInt(postId));
    
    if (!post) {
        container.innerHTML = `
            <div class="no-posts">
                <i class="fas fa-newspaper"></i>
                <h3>Post topilmadi</h3>
                <p>Ushbu post mavjud emas yoki o'chirilgan.</p>
                <a href="index.html" class="btn-red">🏠 Bosh sahifaga qaytish</a>
            </div>
        `;
        return;
    }
    
    // Ko'rishlar sonini oshirish
    incrementViews(parseInt(postId));
    
    // Media turini aniqlash
    const isVideo = post.mediaType === 'video' || 
                    (post.mediaUrl && (post.mediaUrl.includes('youtube') || post.mediaUrl.includes('youtu.be')));
    
    let mediaSource = post.mediaUrl || post.image || '';
    let mediaHtml = '';
    
    if (isVideo && mediaSource) {
        let embedUrl = mediaSource;
        const youtubeId = getYouTubeId(mediaSource);
        if (youtubeId) {
            embedUrl = `https://www.youtube.com/embed/${youtubeId}`;
        }
        mediaHtml = `
            <div class="post-detail-media">
                <iframe src="${embedUrl}" frameborder="0" allowfullscreen></iframe>
            </div>
        `;
    } else {
        const imgUrl = fixMediaUrl(mediaSource, post.mediaType);
        mediaHtml = `
            <div class="post-detail-media">
                <img src="${imgUrl}" alt="${escapeHtml(post.title)}" onerror="this.src='https://placehold.co/800x500/e31e24/white?text=Sport+News'">
            </div>
        `;
    }
    
    // Matnni paragraflarga ajratish
    let contentHtml = '';
    if (post.content) {
        contentHtml = post.content.split('\n').map(para => {
            if (para.trim()) return `<p>${escapeHtml(para)}</p>`;
            return '';
        }).join('');
    } else {
        contentHtml = '<p>Ma\'lumot mavjud emas.</p>';
    }
    
    const catColor = getCategoryColor(post.category);
    const catName = getCategoryName(post.category);
    
    container.innerHTML = `
        ${mediaHtml}
        <div class="post-detail-content">
            <span class="post-detail-category" style="background: ${catColor}; color: ${post.category === 'Intervyu' ? '#000' : '#fff'}">
                ${catName}
            </span>
            <h1 class="post-detail-title">${escapeHtml(post.title)}</h1>
            <div class="post-detail-meta">
                <span><i class="far fa-calendar-alt"></i> ${formatDate(post.date)}</span>
                <span><i class="far fa-eye"></i> ${post.views || 0} ko'rildi</span>
                <span><i class="far fa-comment"></i> <span id="detailCommentCount">0</span> izoh</span>
            </div>
            <div class="post-detail-text">
                ${contentHtml}
            </div>
        </div>
    `;
    
    // Izohlar bo'limini ko'rsatish
    const commentsSection = document.getElementById('commentsSection');
    if (commentsSection) {
        commentsSection.style.display = 'block';
        loadComments(parseInt(postId));
    }
}

// ==================== IZOHLAR FUNKSIYALARI ====================

function getCommentKey(postId) {
    return `post_comments_${postId}`;
}

function loadComments(postId) {
    const comments = JSON.parse(localStorage.getItem(getCommentKey(postId))) || [];
    const commentList = document.getElementById('commentList');
    const commentCount = document.getElementById('commentCount');
    const detailCommentCount = document.getElementById('detailCommentCount');
    
    if (commentCount) {
        commentCount.textContent = comments.length;
    }
    if (detailCommentCount) {
        detailCommentCount.textContent = comments.length;
    }
    
    if (!commentList) return;
    
    if (comments.length === 0) {
        commentList.innerHTML = `
            <div style="text-align: center; padding: 30px; color: var(--text-muted);">
                <i class="fas fa-comment-slash" style="font-size: 40px; margin-bottom: 10px; display: block;"></i>
                <p>Hozircha sharhlar yo'q. Birinchi sharh qoldiring!</p>
            </div>
        `;
        return;
    }
    
    const sortedComments = [...comments].reverse();
    
    commentList.innerHTML = sortedComments.map(comment => `
        <div class="comment-item">
            <div class="comment-header">
                <strong><i class="fas fa-user-circle"></i> ${escapeHtml(comment.name)}</strong>
                <small><i class="far fa-clock"></i> ${formatDate(comment.date)}</small>
            </div>
            <p>${escapeHtml(comment.text)}</p>
            <div class="comment-actions">
                <button class="comment-like" onclick="likeComment(${postId}, ${comment.id})">
                    <i class="far fa-heart"></i> ${comment.likes || 0}
                </button>
            </div>
        </div>
    `).join('');
}

function addComment() {
    const postId = getPostIdFromUrl();
    if (!postId) return;
    
    const nameInput = document.getElementById('commentName');
    const textInput = document.getElementById('commentText');
    
    const name = nameInput?.value?.trim() || 'Mehmon';
    const text = textInput?.value?.trim();
    
    if (!text) {
        showToast('Iltimos, sharh yozing!', 'error');
        return;
    }
    
    const comments = JSON.parse(localStorage.getItem(getCommentKey(parseInt(postId)))) || [];
    
    const newComment = {
        id: Date.now(),
        name: name,
        text: text,
        date: new Date().toISOString(),
        likes: 0
    };
    
    comments.push(newComment);
    localStorage.setItem(getCommentKey(parseInt(postId)), JSON.stringify(comments));
    
    if (textInput) textInput.value = '';
    
    loadComments(parseInt(postId));
    showToast('Sharh qo\'shildi!', 'success');
}

function likeComment(postId, commentId) {
    const comments = JSON.parse(localStorage.getItem(getCommentKey(postId))) || [];
    const commentIndex = comments.findIndex(c => c.id === commentId);
    
    if (commentIndex !== -1) {
        comments[commentIndex].likes = (comments[commentIndex].likes || 0) + 1;
        localStorage.setItem(getCommentKey(postId), JSON.stringify(comments));
        loadComments(postId);
    }
}

// ==================== ULASHISH FUNKSIYALARI ====================

function shareOnTelegram() {
    const url = encodeURIComponent(window.location.href);
    const title = encodeURIComponent(document.title);
    window.open(`https://t.me/share/url?url=${url}&text=${title}`, '_blank');
}

function shareOnWhatsApp() {
    const url = encodeURIComponent(window.location.href);
    window.open(`https://wa.me/?text=${url}`, '_blank');
}

function copyLink() {
    navigator.clipboard.writeText(window.location.href);
    showToast('Havola nusxalandi!', 'success');
}

function showToast(message, type = 'success') {
    let toast = document.getElementById('customToast');
    if (!toast) {
        toast = document.createElement('div');
        toast.id = 'customToast';
        toast.style.cssText = `
            position: fixed;
            bottom: 30px;
            left: 50%;
            transform: translateX(-50%) translateY(100px);
            background: var(--bg-card);
            color: var(--text-primary);
            padding: 12px 24px;
            border-radius: 50px;
            display: flex;
            align-items: center;
            gap: 10px;
            z-index: 10000;
            transition: 0.3s;
            box-shadow: 0 5px 20px var(--shadow);
            border-left: 4px solid var(--accent);
            opacity: 0;
            pointer-events: none;
        `;
        document.body.appendChild(toast);
    }
    
    const icon = type === 'success' ? '✅' : (type === 'error' ? '❌' : 'ℹ️');
    toast.innerHTML = `${icon} ${message}`;
    toast.style.transform = 'translateX(-50%) translateY(0)';
    toast.style.opacity = '1';
    
    setTimeout(() => {
        toast.style.transform = 'translateX(-50%) translateY(100px)';
        toast.style.opacity = '0';
    }, 3000);
}

// ==================== SAHIFA YUKLANGANDA ====================
document.addEventListener('DOMContentLoaded', () => {
    renderPostDetail();
    
    const submitBtn = document.getElementById('submitComment');
    if (submitBtn) {
        submitBtn.addEventListener('click', addComment);
    }
    
    const commentText = document.getElementById('commentText');
    if (commentText) {
        commentText.addEventListener('keypress', (e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                addComment();
            }
        });
    }
});
// Dinamik Open Graph teglarni yangilash
function updateOpenGraph(post) {
    const ogTitle = document.getElementById('ogTitle');
    const ogDesc = document.getElementById('ogDesc');
    const ogImage = document.getElementById('ogImage');
    const ogUrl = document.getElementById('ogUrl');
    
    if (ogTitle) ogTitle.setAttribute('content', post.title + ' | SPORT ENERGY');
    if (ogDesc) ogDesc.setAttribute('content', (post.content || '').substring(0, 200));
    if (ogImage) ogImage.setAttribute('content', post.mediaUrl || 'https://sportenergy.uz/rasm/logo.png');
    if (ogUrl) ogUrl.setAttribute('content', window.location.href);
    
    // Title ni ham yangilash
    document.title = post.title + ' | SPORT ENERGY';
}

