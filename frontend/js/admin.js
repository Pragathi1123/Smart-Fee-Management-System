const API = "http://localhost:8080/api";
let allStudents = [];
let currentRequest = null;
let currentStudent = null;
let editingFeeUSN = null;

if (!sessionStorage.getItem("role") || sessionStorage.getItem("role") !== "admin") {
    window.location.href = "index.html";
}

window.onload = () => {
    loadStudents();
    loadRequests();
};

// ── LOAD STUDENTS ─────────────────────────────────────────
function loadStudents() {
    fetch(`${API}/students`)
    .then(res => res.json())
    .then(data => {
        allStudents = data;
        updateStats(data);
        renderTable(data);
    })
    .catch(() => {
        document.getElementById("student-body").innerHTML =
            "<tr><td colspan='10' style='color:#f4617a;text-align:center;padding:40px;'>❌ Cannot connect to server!</td></tr>";
    });
}

function updateStats(data) {
    const paid    = data.filter(s => s.status === "Paid").length;
    const pending = data.filter(s => s.status === "Pending").length;
    const total   = data.reduce((sum, s) => sum + (s.paid_amount || 0), 0);
    document.getElementById("total-students").innerText = data.length;
    document.getElementById("paid-count").innerText     = paid;
    document.getElementById("pending-count").innerText  = pending;
    document.getElementById("total-amount").innerText   = "₹" + total.toLocaleString();
}

function renderTable(data) {
    const tbody = document.getElementById("student-body");
    if (data.length === 0) {
        tbody.innerHTML = "<tr><td colspan='10' style='text-align:center;color:#8892a4;padding:40px;'>No students found</td></tr>";
        return;
    }
    tbody.innerHTML = data.map(s => {
        const total  = s.total_amount || 0;
        const paid   = s.paid_amount  || 0;
        const due    = s.due_amount   || 0;
        const dueClass = due > 0 ? 'due-amount' : 'due-zero';
        return `
        <tr class="clickable-row" onclick="viewStudent('${s.usn}')">
            <td><span style="color:#e8c97a;font-weight:500;">${s.usn}</span></td>
            <td>${s.name}</td>
            <td>${s.branch}</td>
            <td>${s.sem}</td>
            <td>₹${total.toLocaleString()}</td>
            <td style="color:#2dd4a0;">₹${paid.toLocaleString()}</td>
            <td class="${dueClass}">₹${due.toLocaleString()}</td>
            <td><span class="status ${(s.status||'pending').toLowerCase()}">${s.status || 'Not Set'}</span></td>
            <td style="color:#8892a4;">${s.due_date || '-'}</td>
            <td onclick="event.stopPropagation()">
                <button class="edit-btn" onclick="openEditFee('${s.usn}',${total},${paid},'${s.status}','${s.due_date}')">Edit</button>
                <button class="delete-btn" onclick="deleteFee('${s.usn}')">Delete</button>
            </td>
        </tr>`;
    }).join("");
}

function searchStudents() {
    const q = document.getElementById("search-input").value.toLowerCase();
    renderTable(allStudents.filter(s =>
        s.name.toLowerCase().includes(q) || s.usn.toLowerCase().includes(q)
    ));
}

// ── DUE CALCULATOR ────────────────────────────────────────
function calcDue() {
    const total = parseFloat(document.getElementById("fee-total").value) || 0;
    const paid  = parseFloat(document.getElementById("fee-paid").value)  || 0;
    const due   = Math.max(0, total - paid);
    document.getElementById("due-preview").innerText = "₹" + due.toLocaleString();
    document.getElementById("due-preview").style.color = due > 0 ? "#f4617a" : "#2dd4a0";

    // Auto set status
    if (total > 0 && paid >= total) {
        document.getElementById("fee-status").value = "Paid";
    } else {
        document.getElementById("fee-status").value = "Pending";
    }
}

// ── ADD STUDENT ───────────────────────────────────────────
function openAddStudentModal() {
    document.getElementById("add-usn").value = "";
    document.getElementById("add-name").value = "";
    document.getElementById("add-branch").value = "";
    document.getElementById("add-sem").value = "";
    document.getElementById("add-username").value = "";
    document.getElementById("add-password").value = "";
    document.getElementById("add-student-msg").innerText = "";
    document.getElementById("student-add-modal").style.display = "flex";
}

function closeAddStudentModal() {
    document.getElementById("student-add-modal").style.display = "none";
}

function saveNewStudent() {
    const usn      = document.getElementById("add-usn").value.trim();
    const name     = document.getElementById("add-name").value.trim();
    const branch   = document.getElementById("add-branch").value;
    const sem      = document.getElementById("add-sem").value;
    const username = document.getElementById("add-username").value.trim();
    const password = document.getElementById("add-password").value.trim();
    const msg      = document.getElementById("add-student-msg");

    if (!usn || !name || !branch || !sem || !username || !password) {
        msg.style.color = "#f4617a";
        msg.innerText = "Please fill all fields!"; return;
    }
    if (!/^[a-zA-Z\s]+$/.test(name)) {
        msg.style.color = "#f4617a";
        msg.innerText = "Name must contain letters only!"; return;
    }
    if (password.length < 6) {
        msg.style.color = "#f4617a";
        msg.innerText = "Password must be at least 6 characters!"; return;
    }

    msg.style.color = "#8892a4";
    msg.innerText = "Adding student...";

    fetch(`${API}/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ usn, name, branch, sem: parseInt(sem), username, password })
    })
    .then(res => res.json())
    .then(data => {
        if (data.success) {
            msg.style.color = "#2dd4a0";
            msg.innerText = "✓ Student added successfully!";
            setTimeout(() => { closeAddStudentModal(); loadStudents(); }, 800);
        } else {
            msg.style.color = "#f4617a";
            msg.innerText = data.message;
        }
    });
}

// ── VIEW STUDENT ──────────────────────────────────────────
function viewStudent(usn) {
    fetch(`${API}/students?usn=${usn}`)
    .then(res => res.json())
    .then(s => {
        currentStudent = s;
        const due = s.due_amount || 0;
        document.getElementById("student-detail-content").innerHTML = `
            <table class="detail-table">
                <tr><td>USN</td><td><strong style="color:#e8c97a;">${s.usn}</strong></td></tr>
                <tr><td>Name</td><td><strong>${s.name}</strong></td></tr>
                <tr><td>Branch</td><td>${s.branch}</td></tr>
                <tr><td>Semester</td><td>${s.sem}</td></tr>
                <tr><td>Total Fees</td><td>₹${(s.total_amount||0).toLocaleString()}</td></tr>
                <tr><td>Amount Paid</td><td style="color:#2dd4a0;">₹${(s.paid_amount||0).toLocaleString()}</td></tr>
                <tr><td>Due Amount</td><td style="color:${due>0?'#f4617a':'#2dd4a0'};">₹${due.toLocaleString()}</td></tr>
                <tr><td>Status</td><td><span class="status ${(s.status||'pending').toLowerCase()}">${s.status||'Not Set'}</span></td></tr>
                <tr><td>Due Date</td><td>${s.due_date||'-'}</td></tr>
            </table>`;
        document.getElementById("student-modal").style.display = "flex";
    });
}

function closeStudentModal() {
    document.getElementById("student-modal").style.display = "none";
    currentStudent = null;
}

// ── ADD / EDIT FEE ────────────────────────────────────────
function openAddFee() {
    editingFeeUSN = null;
    document.getElementById("fee-modal-title").innerText = "Add Fee Record";
    document.getElementById("fee-usn").value = "";
    document.getElementById("fee-usn").disabled = false;
    document.getElementById("fee-total").value = "";
    document.getElementById("fee-paid").value = "";
    document.getElementById("fee-status").value = "Pending";
    document.getElementById("fee-due").value = "";
    document.getElementById("due-preview").innerText = "₹0";
    document.getElementById("fee-msg").innerText = "";
    document.getElementById("fee-modal").style.display = "flex";
}

function openEditFee(usn, total, paid, status, dueDate) {
    editingFeeUSN = usn;
    document.getElementById("fee-modal-title").innerText = "Edit Fee Record";
    document.getElementById("fee-usn").value = usn;
    document.getElementById("fee-usn").disabled = true;
    document.getElementById("fee-total").value = total;
    document.getElementById("fee-paid").value = paid;
    document.getElementById("fee-status").value = status;
    document.getElementById("fee-due").value = dueDate !== 'null' ? dueDate : '';
    document.getElementById("fee-msg").innerText = "";
    calcDue();
    document.getElementById("fee-modal").style.display = "flex";
}

function closeFeeModal() {
    document.getElementById("fee-modal").style.display = "none";
}

function saveFee() {
    const usn        = document.getElementById("fee-usn").value.trim();
    const total      = parseFloat(document.getElementById("fee-total").value) || 0;
    const paid       = parseFloat(document.getElementById("fee-paid").value)  || 0;
    const status     = document.getElementById("fee-status").value;
    const due_date   = document.getElementById("fee-due").value;
    const due_amount = Math.max(0, total - paid);
    const msg        = document.getElementById("fee-msg");

    if (!usn) {
        msg.style.color = "#f4617a";
        msg.innerText = "Please enter a USN!"; return;
    }
    if (total <= 0) {
        msg.style.color = "#f4617a";
        msg.innerText = "Please enter a valid total amount!"; return;
    }
    if (paid > total) {
        msg.style.color = "#f4617a";
        msg.innerText = "Paid amount cannot exceed total fees!"; return;
    }
    if (!due_date) {
        msg.style.color = "#f4617a";
        msg.innerText = "Please select a due date!"; return;
    }

    const method = editingFeeUSN ? "PUT" : "POST";
    msg.style.color = "#8892a4";
    msg.innerText = "Saving...";

    fetch(`${API}/fees`, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ usn, amount: total, total_amount: total, paid_amount: paid, due_amount, status, due_date })
    })
    .then(res => res.json())
    .then(data => {
        if (data.success) {
            msg.style.color = "#2dd4a0";
            msg.innerText = "✓ Saved!";
            setTimeout(() => { closeFeeModal(); loadStudents(); }, 700);
        } else {
            msg.style.color = "#f4617a";
            msg.innerText = data.message;
        }
    });
}

function deleteFee(usn) {
    if (!confirm(`Delete fee record for ${usn}?`)) return;
    fetch(`${API}/fees?usn=${usn}`, { method: "DELETE" })
    .then(() => loadStudents());
}

// ── NOTIFICATIONS ─────────────────────────────────────────
function loadRequests() {
    fetch(`${API}/requests`)
    .then(res => res.json())
    .then(data => {
        const pending = data.filter(r => r.status === "pending");
        document.getElementById("notif-count").innerText = pending.length;
        if (data.length === 0) {
            document.getElementById("notif-list").innerHTML =
                "<p style='color:#8892a4;padding:12px;'>No requests yet.</p>";
            return;
        }
        document.getElementById("notif-list").innerHTML = data.map(r => `
            <div class="request-card ${r.status === 'resolved' ? 'resolved' : ''}">
                <div class="request-top">
                    <strong>${r.name}</strong>
                    <span class="usn-tag">${r.usn}</span>
                    <span class="req-status ${r.status}">${r.status}</span>
                </div>
                <p class="req-msg">${r.message}</p>
                <div class="req-footer">
                    <span>${r.date}</span>
                    ${r.status === 'pending'
                        ? `<button class="reply-btn" onclick="openReplyModal(${r.id},'${r.usn}','${r.name}',\`${r.message}\`)">Reply</button>`
                        : '<span style="color:#2dd4a0;">✓ Replied</span>'
                    }
                </div>
            </div>`).join("");
    });
}

function toggleNotifications() {
    const panel = document.getElementById("notif-panel");
    panel.style.display = panel.style.display === "none" ? "block" : "none";
    if (panel.style.display === "block") loadRequests();
}

function openReplyModal(id, usn, name, message) {
    currentRequest = { id, usn, name };
    document.getElementById("modal-request-msg").innerText =
        `From ${name} (${usn}): "${message}"`;
    document.getElementById("reply-text").value = "";
    document.getElementById("reply-msg").innerText = "";
    document.getElementById("reply-modal").style.display = "flex";
}

function closeReplyModal() {
    document.getElementById("reply-modal").style.display = "none";
}

function sendReply() {
    const reply = document.getElementById("reply-text").value.trim();
    const msg   = document.getElementById("reply-msg");
    if (!reply) {
        msg.style.color = "#f4617a";
        msg.innerText = "Please type a reply!"; return;
    }
    fetch(`${API}/requests`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ admin_reply: reply, usn: currentRequest.usn, request_id: currentRequest.id })
    })
    .then(res => res.json())
    .then(data => {
        if (data.success) {
            msg.style.color = "#2dd4a0";
            msg.innerText = "✓ Reply sent!";
            setTimeout(() => { closeReplyModal(); loadRequests(); }, 700);
        }
    });
}

// ── RECEIPT ───────────────────────────────────────────────
function downloadReceipt() {
    const s = currentStudent;
    if (!s) return;
    const due = s.due_amount || 0;
    const html = `<html><head><title>Fee Receipt - ${s.usn}</title>
    <style>
        body{font-family:Arial,sans-serif;padding:48px;max-width:600px;margin:auto;}
        h2{text-align:center;color:#1a2235;margin-bottom:4px;}
        .sub{text-align:center;color:#888;margin-bottom:32px;font-size:13px;}
        table{width:100%;border-collapse:collapse;margin-top:16px;}
        td{padding:13px 16px;border-bottom:1px solid #eee;}
        td:first-child{font-weight:600;background:#f8f9fa;width:40%;color:#555;}
        .paid{color:#0a7a52;font-weight:700;}
        .pending{color:#b8860b;font-weight:700;}
        .due{color:#c0392b;font-weight:700;}
        .footer{margin-top:48px;text-align:center;color:#aaa;font-size:12px;border-top:1px solid #eee;padding-top:20px;}
    </style></head><body>
    <h2>🎓 Smart Fee Management System</h2>
    <p class="sub">BGSCET College — Official Fee Receipt</p>
    <table>
        <tr><td>USN</td><td><strong>${s.usn}</strong></td></tr>
        <tr><td>Student Name</td><td>${s.name}</td></tr>
        <tr><td>Branch</td><td>${s.branch}</td></tr>
        <tr><td>Semester</td><td>${s.sem}</td></tr>
        <tr><td>Total Fees</td><td>₹${(s.total_amount||0).toLocaleString()}</td></tr>
        <tr><td>Amount Paid</td><td class="paid">₹${(s.paid_amount||0).toLocaleString()}</td></tr>
        <tr><td>Due Amount</td><td class="${due>0?'due':'paid'}">₹${due.toLocaleString()}</td></tr>
        <tr><td>Payment Status</td><td class="${(s.status||'').toLowerCase()}">${s.status||'-'}</td></tr>
        <tr><td>Due Date</td><td>${s.due_date||'-'}</td></tr>
        <tr><td>Generated On</td><td>${new Date().toLocaleString()}</td></tr>
    </table>
    <div class="footer">This is a computer generated receipt. No signature required.</div>
    </body></html>`;
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([html], {type:"text/html"}));
    a.download = `receipt_${s.usn}.html`;
    a.click();
}

function logout() {
    sessionStorage.clear();
    window.location.href = "index.html";
}