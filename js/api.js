// ==================== BACKEND API CALLS ====================

const API_URL = '/api';  // Localhost uchun

// ==================== POSTLAR ====================
async function fetchPosts(limit = 20, category = null) {
    let url = `${API_URL}/posts.php?limit=${limit}`;
    if (category) url += `&category=${encodeURIComponent(category)}`;
    
    const response = await fetch(url);
    return await response.json();
}

async function fetchPostById(id) {
    const response = await fetch(`${API_URL}/posts.php?id=${id}`);
    return await response.json();
}

async function createPost(postData) {
    const response = await fetch(`${API_URL}/posts.php`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(postData)
    });
    return await response.json();
}

async function deletePost(id) {
    const response = await fetch(`${API_URL}/posts.php?id=${id}`, {
        method: 'DELETE'
    });
    return await response.json();
}

// ==================== FOYDALANUVCHILAR ====================
async function login(email, password) {
    const response = await fetch(`${API_URL}/users.php?action=login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
    });
    return await response.json();
}

async function register(userData) {
    const response = await fetch(`${API_URL}/users.php?action=register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(userData)
    });
    return await response.json();
}

async function logout() {
    const response = await fetch(`${API_URL}/logout.php`);
    return await response.json();
}

// ==================== IZOHLAR ====================
async function fetchComments(postId) {
    const response = await fetch(`${API_URL}/comments.php?post_id=${postId}`);
    return await response.json();
}

async function addComment(commentData) {
    const response = await fetch(`${API_URL}/comments.php`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(commentData)
    });
    return await response.json();
}

// ==================== JANGLAR ====================
async function fetchMatches(status = 'upcoming') {
    const response = await fetch(`${API_URL}/matches.php?status=${status}`);
    return await response.json();
}

async function createMatch(matchData) {
    const response = await fetch(`${API_URL}/matches.php`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(matchData)
    });
    return await response.json();
}

// ==================== KATEGORIYALAR ====================
async function fetchCategories() {
    const response = await fetch(`${API_URL}/categories.php`);
    return await response.json();
}

async function createCategory(name) {
    const response = await fetch(`${API_URL}/categories.php`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name })
    });
    return await response.json();
}

async function deleteCategory(id) {
    const response = await fetch(`${API_URL}/categories.php?id=${id}`, {
        method: 'DELETE'
    });
    return await response.json();
}