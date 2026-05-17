document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('registerForm');
    const nameInput = document.getElementById('reg-name');
    const phoneInput = document.getElementById('reg-phone');
    const emailInput = document.getElementById('reg-email');
    const passwordInput = document.getElementById('reg-password');
    const confirmInput = document.getElementById('confirm-password');
    const successDiv = document.getElementById('successMessage');
    const strengthBar = document.getElementById('passwordStrengthBar');
    
    // Phone formatting
    phoneInput?.addEventListener('input', function(e) {
        let value = e.target.value.replace(/\D/g, '');
        if (value.length > 0 && !value.startsWith('998')) value = '998' + value;
        if (value.startsWith('998')) value = value.slice(3);
        
        let formatted = '+998 ';
        if (value.length > 0) formatted += '(' + value.substring(0, 2);
        if (value.length >= 2) formatted += ') ' + value.substring(2, 5);
        if (value.length >= 5) formatted += '-' + value.substring(5, 7);
        if (value.length >= 7) formatted += '-' + value.substring(7, 9);
        e.target.value = formatted;
    });
    
    // Password strength
    passwordInput?.addEventListener('input', function() {
        const password = this.value;
        let strength = 0;
        if (password.length >= 6) strength++;
        if (password.length >= 10) strength++;
        if (/[A-Z]/.test(password)) strength++;
        if (/[0-9]/.test(password)) strength++;
        if (/[^A-Za-z0-9]/.test(password)) strength++;
        
        const width = (strength / 5) * 100;
        strengthBar.style.width = width + '%';
        strengthBar.style.background = strength <= 2 ? '#ef4444' : strength <= 4 ? '#f59e0b' : '#10b981';
    });
    
    form?.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const name = nameInput.value.trim();
        const phone = phoneInput.value;
        const email = emailInput.value;
        const password = passwordInput.value;
        const confirm = confirmInput.value;
        
        // Validation
        if (!name || name.length < 3) {
            showToast('Ism kamida 3 harf bo\'lishi kerak', 'error');
            return;
        }
        
        const phoneRegex = /^\+998 \(\d{2}\) \d{3}-\d{2}-\d{2}$/;
        if (!phoneRegex.test(phone)) {
            showToast('Telefon raqam noto\'g\'ri formatda', 'error');
            return;
        }
        
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            showToast('Email noto\'g\'ri formatda', 'error');
            return;
        }
        
        if (password.length < 6) {
            showToast('Parol kamida 6 belgidan iborat bo\'lishi kerak', 'error');
            return;
        }
        
        if (password !== confirm) {
            showToast('Parollar mos kelmadi', 'error');
            return;
        }
        
        // Save user
        let users = JSON.parse(localStorage.getItem('sport_users') || '[]');
        if (users.some(u => u.email === email)) {
            showToast('Bu email allaqachon ro\'yxatdan o\'tgan', 'error');
            return;
        }
        
        const newUser = {
            id: Date.now(),
            name: name,
            phone: phone,
            email: email,
            password: password,
            role: 'user',
            status: 'active',
            createdAt: new Date().toISOString()
        };
        
        users.push(newUser);
        localStorage.setItem('sport_users', JSON.stringify(users));
        
        successDiv.style.display = 'block';
        setTimeout(() => {
            window.location.href = 'login.html';
        }, 2000);
    });
});