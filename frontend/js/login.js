function switchTab(tab) {
    document.getElementById('login-form').style.display = tab === 'login' ? 'block' : 'none';
    document.getElementById('register-form').style.display = tab === 'register' ? 'block' : 'none';
    document.querySelectorAll('.tab-btn').forEach((btn, i) => {
        btn.classList.toggle('active', (i === 0 && tab === 'login') || (i === 1 && tab === 'register'));
    });
}

// ── VALIDATORS ──────────────────────────────────────────
function validateUSN(input) {
    const val = input.value;
    // Remove anything not alphanumeric
    input.value = val.replace(/[^a-zA-Z0-9]/g, '').toUpperCase();
    const err = document.getElementById('err-usn');
    if (input.value.length > 0 && input.value.length < 5) {
        input.classList.add('input-error');
        err.style.display = 'block';
    } else {
        input.classList.remove('input-error');
        err.style.display = 'none';
    }
}

function validateName(input) {
    // Allow only letters and spaces
    input.value = input.value.replace(/[^a-zA-Z\s]/g, '');
    const err = document.getElementById('err-name');
    if (input.value.trim().length > 0 && input.value.trim().length < 2) {
        input.classList.add('input-error');
        err.style.display = 'block';
    } else {
        input.classList.remove('input-error');
        err.style.display = 'none';
    }
}

function validateUsername(input) {
    input.value = input.value.replace(/[^a-zA-Z0-9_]/g, '');
    const err = document.getElementById('err-username');
    if (input.value.length > 0 && input.value.length < 3) {
        input.classList.add('input-error');
        err.style.display = 'block';
    } else {
        input.classList.remove('input-error');
        err.style.display = 'none';
    }
}

function validatePassword(input) {
    const err = document.getElementById('err-password');
    if (input.value.length > 0 && input.value.length < 6) {
        input.classList.add('input-error');
        err.style.display = 'block';
    } else {
        input.classList.remove('input-error');
        err.style.display = 'none';
    }
}

// ── LOGIN ────────────────────────────────────────────────
function login() {
    const username = document.getElementById("username").value.trim();
    const password = document.getElementById("password").value.trim();
    const msg = document.getElementById("login-msg");

    if (!username || !password) {
        msg.style.color = "#f4617a";
        msg.innerText = "Please enter username and password!";
        return;
    }

    msg.style.color = "#8892a4";
    msg.innerText = "Signing in...";

    fetch("http://localhost:8080/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password })
    })
    .then(res => res.json())
    .then(data => {
        if (data.success) {
            sessionStorage.setItem("username", username);
            sessionStorage.setItem("role", data.role);
            sessionStorage.setItem("usn", data.usn || "");
            sessionStorage.setItem("name", data.name || "");
            msg.style.color = "#2dd4a0";
            msg.innerText = "✓ Login successful! Redirecting...";
            setTimeout(() => {
                window.location.href = data.role === "admin" ? "admin-dashboard.html" : "student-dashboard.html";
            }, 800);
        } else {
            msg.style.color = "#f4617a";
            msg.innerText = data.message;
        }
    })
    .catch(() => {
        msg.style.color = "#f4617a";
        msg.innerText = "❌ Cannot connect to server!";
    });
}

// ── REGISTER ─────────────────────────────────────────────
function register() {
    const usn      = document.getElementById("reg-usn").value.trim();
    const name     = document.getElementById("reg-name").value.trim();
    const branch   = document.getElementById("reg-branch").value;
    const sem      = document.getElementById("reg-sem").value;
    const username = document.getElementById("reg-username").value.trim();
    const password = document.getElementById("reg-password").value.trim();
    const msg      = document.getElementById("register-msg");

    // Validations
    if (!usn || usn.length < 5) {
        msg.style.color = "#f4617a";
        msg.innerText = "Please enter a valid USN!"; return;
    }
    if (!name || name.length < 2) {
        msg.style.color = "#f4617a";
        msg.innerText = "Please enter a valid full name!"; return;
    }
    if (!/^[a-zA-Z\s]+$/.test(name)) {
        msg.style.color = "#f4617a";
        msg.innerText = "Name must contain letters only!"; return;
    }
    if (!branch) {
        msg.style.color = "#f4617a";
        msg.innerText = "Please select a branch!"; return;
    }
    if (!sem) {
        msg.style.color = "#f4617a";
        msg.innerText = "Please select a semester!"; return;
    }
    if (!username || username.length < 3) {
        msg.style.color = "#f4617a";
        msg.innerText = "Username must be at least 3 characters!"; return;
    }
    if (!password || password.length < 6) {
        msg.style.color = "#f4617a";
        msg.innerText = "Password must be at least 6 characters!"; return;
    }

    msg.style.color = "#8892a4";
    msg.innerText = "Creating account...";

    fetch("http://localhost:8080/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ usn, name, branch, sem: parseInt(sem), username, password })
    })
    .then(res => res.json())
    .then(data => {
        if (data.success) {
            msg.style.color = "#2dd4a0";
            msg.innerText = "✓ Account created! Please login.";
            setTimeout(() => switchTab('login'), 1500);
        } else {
            msg.style.color = "#f4617a";
            msg.innerText = data.message;
        }
    })
    .catch(() => {
        msg.style.color = "#f4617a";
        msg.innerText = "❌ Cannot connect to server!";
    });
}