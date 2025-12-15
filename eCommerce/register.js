document.addEventListener('DOMContentLoaded', function() {
    const registerForm = document.getElementById('registerForm');
    if (registerForm) {
        registerForm.addEventListener('submit', function(e) {
            e.preventDefault();
            const password = document.getElementById('password').value;
            const confirmPassword = document.getElementById('confirmPassword').value;
            
            if (password !== confirmPassword) {
                alert('Şifrələr uyğun gəlmir!');
                return;
            }
            
            alert('Qeydiyyat uğurla tamamlandı! (Demo versiya)');
        });
    }
});

