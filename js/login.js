document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('loginForm');
    const emailInput = document.getElementById('loginEmail');
    const passwordInput = document.getElementById('loginPassword');
    const errorDiv = document.getElementById('errorMessage');
    const errorText = document.getElementById('errorText');
    
    function showError(message) {
        errorText.textContent = message;
        errorDiv.style.display = 'block';
        setTimeout(() => {
            errorDiv.style.display = 'none';
        }, 3000);
    }
    
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const email = emailInput.value;
        const password = passwordInput.value;
        
        // Admin login
        if (email === 'admin@sportenergy.uz' && password === 'admin123') {
            localStorage.setItem('sport_admin_logged_in', 'true');
            localStorage.setItem('sport_admin_user', JSON.stringify({
                username: 'admin',
                email: email,
                role: 'admin'
            }));
            window.location.href = 'admin.html';
            return;
        }
        
        // Regular user login
        const users = JSON.parse(localStorage.getItem('sport_users') || '[]');
        const user = users.find(u => u.email === email && u.password === password);
        
        if (user) {
            localStorage.setItem('sport_logged_in', 'true');
            localStorage.setItem('sport_current_user', JSON.stringify(user));
            showToast('Xush kelibsiz!');
            window.location.href = 'index.html';
        } else {
            showError('Email yoki parol noto\'g\'ri!');
        }
    });
});