const API = "http://localhost:8080/api";
let studentData = null;

// Check login
const role = sessionStorage.getItem("role");
const usn  = sessionStorage.getItem("usn");
const name = sessionStorage.getItem("name");

if (!role || role !== "student" || !usn) {
    window.location.href = "index.html";
}

window.onload = () => {
    document.getElementById("student-name-display").innerText = name;
    document.getElementById("welcome-msg").innerText = `Welcome, ${name}!`;
    loadMyFees();
    checkUnreadMessages();
};

// ─── LOAD MY FEES ─────────────────────────────────────────
function loadMyFees() {
    fetch(`${API}/students?usn=${usn}`)
    .then(res => res.json())
    .then(s => {
        studentData = s;
        const statusClass = (s.status || "pending").toLowerCase();
        document.getElementById("fee-card").innerHTML = `
            <div class="fee-card-grid">
                <div class="fee-info-item">
                    <span class="fee-label">USN</span>
                    <span class="fee-value">${s.usn}</span>
                </div>
                <div class="fee-info-item">
                    <span class="fee-label">Full Name</span>
                    <span class="fee-value">${s.name}</span>
                </div>
                <div class="fee-info-item">
                    <span class="fee-label">Branch</span>
                    <span class="fee-value">${s.branch}</span>
                </div>
                <div class="fee-info-item">
                    <span class="fee-label">Semester</span>
                    <span class="fee-value">${s.sem}</span>
                </div>
                <div class="fee-info-item">
                    <span class="fee-label">Fee Amount</span>
                    <span class="fee-value">₹${s.amount || 'Not Set'}</span>
                </div>
                <div class="fee-info-item">
                    <span class="fee-label">Payment Status</span>
                    <span class="fee-value">
                        <span class="status ${statusClass}">${s.status || 'Not Set'}</span>
                    </span>
                </div>
                <div class="fee-info-item">
                    <span class="fee-label">Due Date</span>
                    <span class="fee-value">${s.due_date || '-'}</span>
                </div>
            </div>
        `;
    })
    .catch(() => {
        document.getElementById("fee-card").innerHTML =
            "<p style='color:red;padding:20px;'>❌ Cannot connect to server!</p>";
    });
}

// ─── CHECK UNREAD MESSAGES ───────────────────────────────
function checkUnreadMessages() {
    fetch(`${API}/requests?usn=${usn}`)
    .then(res => res.json())
    .then(data => {
        const unread = data.filter(m => m.is_read === 0);
        if (unread.length > 0) {
            document.getElementById("msg-badge").style.display = "inline-block";
        }
    });
}

// ─── VIEW REPLIES ────────────────────────────────────────
function checkReplies() {
    fetch(`${API}/requests?usn=${usn}`)
    .then(res => res.json())
    .then(data => {
        document.getElementById("msg-badge").style.display = "none";

        if (data.length === 0) {
            document.getElementById("reply-list").innerHTML =
                "<p style='color:#888;'>No messages from admin yet.</p>";
        } else {
            document.getElementById("reply-list").innerHTML = data.map(m => `
                <div class="request-card" style="margin-bottom:12px;">
                    <p style="color:#888;font-size:13px;">Your request: <em>${m.original}</em></p>
                    <p style="margin-top:8px;"><strong>Admin reply:</strong> ${m.reply}</p>
                    <p style="color:#aaa;font-size:12px;margin-top:6px;">${m.date}</p>
                </div>
            `).join("");
        }

        document.getElementById("reply-notif-modal").style.display = "flex";
    });
}

function closeReplyNotif() {
    document.getElementById("reply-notif-modal").style.display = "none";
}

// ─── SEND REQUEST ────────────────────────────────────────
function openRequestModal() {
    document.getElementById("request-msg").value = "";
    document.getElementById("request-status-msg").innerText = "";
    document.getElementById("request-modal").style.display = "flex";
}

function closeRequestModal() {
    document.getElementById("request-modal").style.display = "none";
}

function sendRequest() {
    const message = document.getElementById("request-msg").value.trim();
    const statusMsg = document.getElementById("request-status-msg");

    if (!message) {
        statusMsg.style.color = "red";
        statusMsg.innerText = "Please type your request!";
        return;
    }

    statusMsg.style.color = "blue";
    statusMsg.innerText = "Sending...";

    fetch(`${API}/requests`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ usn, name, message })
    })
    .then(res => res.json())
    .then(data => {
        if (data.success) {
            statusMsg.style.color = "green";
            statusMsg.innerText = "✅ Request sent! Admin will reply soon.";
            setTimeout(() => closeRequestModal(), 1500);
        } else {
            statusMsg.style.color = "red";
            statusMsg.innerText = data.message;
        }
    })
    .catch(() => {
        statusMsg.style.color = "red";
        statusMsg.innerText = "❌ Failed to send request!";
    });
}

// ─── DOWNLOAD RECEIPT ────────────────────────────────────
function downloadMyReceipt() {
    const s = studentData;
    if (!s) {
        alert("Please wait for your details to load!");
        return;
    }

    const html = `
        <html><head><title>Fee Receipt</title>
        <style>
            body { font-family: Arial, sans-serif; padding: 40px; max-width: 600px; margin: auto; }
            h2 { text-align: center; color: #2c3e50; }
            .subtitle { text-align:center; color:#888; margin-bottom:30px; }
            table { width: 100%; border-collapse: collapse; margin-top: 20px; }
            td { padding: 12px 16px; border: 1px solid #ddd; }
            td:first-child { font-weight: bold; background: #f5f5f5; width: 40%; }
            .footer { margin-top: 40px; text-align: center; color: #aaa; font-size: 12px; }
            .paid { color: #155724; font-weight: bold; }
            .pending { color: #856404; font-weight: bold; }
        </style></head>
        <body>
        <h2>🎓 Smart Fee Management System</h2>
        <p class="subtitle">BGSCET College - Official Fee Receipt</p>
        <table>
            <tr><td>USN</td><td>${s.usn}</td></tr>
            <tr><td>Student Name</td><td>${s.name}</td></tr>
            <tr><td>Branch</td><td>${s.branch}</td></tr>
            <tr><td>Semester</td><td>${s.sem}</td></tr>
            <tr><td>Fee Amount</td><td>₹${s.amount}</td></tr>
            <tr><td>Payment Status</td>
                <td class="${(s.status||'pending').toLowerCase()}">${s.status || 'Not Set'}</td></tr>
            <tr><td>Due Date</td><td>${s.due_date || '-'}</td></tr>
            <tr><td>Receipt Generated</td><td>${new Date().toLocaleString()}</td></tr>
        </table>
        <div class="footer">This is a computer generated receipt. No signature required.</div>
        </body></html>
    `;

    const blob = new Blob([html], { type: "text/html" });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement("a");
    a.href     = url;
    a.download = `my_receipt_${usn}.html`;
    a.click();
    URL.revokeObjectURL(url);
}

function logout() {
    sessionStorage.clear();
    window.location.href = "index.html";
}