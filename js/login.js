document.getElementById('login-form').addEventListener('submit', function(e) {
    e.preventDefault();
    const password = document.getElementById('password').value;
    
    // Check if the password is correct
    if (password === '0417') {
        window.location.href = 'app.html';
    } else {
        alert('パスワードが違います。');
        document.getElementById('password').value = ''; // Clear the input
    }
});