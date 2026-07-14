const API = "http://localhost:8080/api/fees";

// Load fees when page opens
window.onload = loadFees;

function loadFees() {
    fetch(API)
    .then(res => res.json())
    .then(fees => {
        const tbody = document.getElementById("feeBody");

        if (fees.length === 0) {
            tbody.innerHTML = "<tr><td colspan='6'>No records found</td></tr>";
            return;
        }

        tbody.innerHTML = "";
        fees.forEach(fee => {
            tbody.innerHTML += `
                <tr>
                    <td>${fee.id}</td>
                    <td>${fee.student_name}</td>
                    <td>₹${fee.amount}</td>
                    <td><span class="status ${fee.status.toLowerCase()}">${fee.status}</span></td>
                    <td>${fee.due_date}</td>
                    <td>
                        <button class="delete-btn" onclick="deleteFee(${fee.id})">Delete</button>
                    </td>
                </tr>`;
        });
    })
    .catch(() => {
        document.getElementById("feeBody").innerHTML =
            "<tr><td colspan='6' style='color:red'>❌ Cannot connect to server!</td></tr>";
    });
}

function addFee() {
    const student_name = document.getElementById("studentName").value.trim();
    const amount = document.getElementById("amount").value.trim();
    const due_date = document.getElementById("dueDate").value;
    const formMsg = document.getElementById("formMsg");

    if (!student_name || !amount || !due_date) {
        formMsg.style.color = "red";
        formMsg.innerText = "Please fill all fields!";
        return;
    }

    fetch(API, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ student_name, amount: parseFloat(amount), due_date })
    })
    .then(res => res.json())
    .then(data => {
        if (data.success) {
            formMsg.style.color = "green";
            formMsg.innerText = "✅ Fee added successfully!";
            document.getElementById("studentName").value = "";
            document.getElementById("amount").value = "";
            document.getElementById("dueDate").value = "";
            loadFees(); // Refresh table
        }
    })
    .catch(() => {
        formMsg.style.color = "red";
        formMsg.innerText = "❌ Failed to add fee!";
    });
}

function deleteFee(id) {
    if (!confirm("Are you sure you want to delete this record?")) return;

    fetch(`${API}?id=${id}`, { method: "DELETE" })
    .then(res => res.json())
    .then(data => {
        if (data.success) loadFees(); // Refresh table
    })
    .catch(() => alert("❌ Failed to delete!"));
}