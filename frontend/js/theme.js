function toggleTheme() {
    const isLight = document.body.classList.toggle('light');
    localStorage.setItem('theme', isLight ? 'light' : 'dark');
    updateThemeBtn(isLight);
}

function updateThemeBtn(isLight) {
    const btn = document.getElementById('theme-btn');
    if (btn) btn.innerText = isLight ? '☀️' : '🌙';
}

function applyTheme() {
    const saved = localStorage.getItem('theme');
    if (saved === 'light') {
        document.body.classList.add('light');
        updateThemeBtn(true);
    } else {
        document.body.classList.remove('light');
        updateThemeBtn(false);
    }
}

applyTheme();