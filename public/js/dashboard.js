// Categories
const categories = {
  income: ["Employment", "Freelance", "Investment", "Gift", "Other Income"],
  expense: [
    "Food",
    "Transportation",
    "Housing",
    "Utilities",
    "Entertainment",
    "Healthcare",
    "Shopping",
    "Other Expense",
  ],
};

let deleteTransactionId = null;

// Check authentication on page load
async function checkAuth() {
  try {
    const response = await fetch("/api/auth/check");
    const data = await response.json();

    if (!data.authenticated) {
      window.location.href = "/signin.html";
      return;
    }

    // Display user name
    document.getElementById(
      "userName"
    ).textContent = `Hello, ${data.user.fullname}`;

    // Load dashboard data
    loadDashboard();
  } catch (error) {
    console.error("Auth check error:", error);
    window.location.href = "/signin.html";
  }
}

// Load dashboard data
async function loadDashboard() {
  await loadBalance();
  await loadTransactions();
}

// Load balance
async function loadBalance() {
  try {
    const response = await fetch("/api/transactions/balance");
    const data = await response.json();

    if (data.success) {
      document.getElementById(
        "currentBalance"
      ).textContent = `$${data.balance.toFixed(2)}`;
      document.getElementById(
        "totalIncome"
      ).textContent = `$${data.totalIncome.toFixed(2)}`;
      document.getElementById(
        "totalExpenses"
      ).textContent = `$${data.totalExpenses.toFixed(2)}`;
    }
  } catch (error) {
    console.error("Error loading balance:", error);
  }
}

// Load transactions
async function loadTransactions() {
  try {
    const response = await fetch("/api/transactions");
    const data = await response.json();

    if (data.success) {
      displayTransactions(data.transactions);
    }
  } catch (error) {
    console.error("Error loading transactions:", error);
  }
}

// Display transactions
function displayTransactions(transactions) {
  const container = document.getElementById("transactionsList");

  if (!transactions || transactions.length === 0) {
    container.innerHTML =
      '<p class="no-transactions">No transactions yet. Add your first transaction above!</p>';
    return;
  }

  container.innerHTML = transactions
    .map((transaction) => {
      const date = new Date(transaction.date).toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
      });

      const icon = transaction.type === "income" ? "💼" : "🛒";
      const amountClass = transaction.type === "income" ? "income" : "expense";
      const amountPrefix = transaction.type === "income" ? "+" : "-";
      const amount = parseFloat(transaction.amount);

      return `
            <div class="transaction-item">
                <div class="transaction-left">
                    <div class="transaction-icon">${icon}</div>
                    <div class="transaction-details">
                        <span class="transaction-description">${
                          transaction.description
                        }</span>
                        <div class="transaction-meta">
                            <span>${transaction.category}</span>
                            <span>•</span>
                            <span>${date}</span>
                        </div>
                    </div>
                </div>
                <div class="transaction-right">
                    <span class="transaction-amount ${amountClass}">${amountPrefix}$${amount.toFixed(
        2
      )}</span>
                    <button class="btn-delete-transaction" onclick="showDeleteModal(${
                      transaction.id
                    })">Delete</button>
                </div>
            </div>
        `;
    })
    .join("");
}

// Populate categories based on type
function populateCategories() {
  const typeSelect = document.getElementById("type");
  const categorySelect = document.getElementById("category");
  const selectedType = typeSelect.value;

  categorySelect.innerHTML = categories[selectedType]
    .map((cat) => `<option value="${cat}">${cat}</option>`)
    .join("");
}

// Handle transaction form submission
document
  .getElementById("transactionForm")
  .addEventListener("submit", async (e) => {
    e.preventDefault();

    const formData = {
      type: document.getElementById("type").value,
      amount: parseFloat(document.getElementById("amount").value),
      description: document.getElementById("description").value.trim(),
      category: document.getElementById("category").value,
    };

    try {
      const response = await fetch("/api/transactions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (data.success) {
        // Reset form
        document.getElementById("transactionForm").reset();

        // Reload dashboard
        await loadDashboard();

        showToast("Transaction added successfully!", "success");
      } else {
        showToast(data.message || "Failed to add transaction", "error");
      }
    } catch (error) {
      console.error("Error adding transaction:", error);
      showToast("An error occurred while adding transaction", "error");
    }
  });

// Show delete modal
function showDeleteModal(transactionId) {
  deleteTransactionId = transactionId;
  document.getElementById("deleteModal").classList.add("active");
}

// Hide delete modal
function hideDeleteModal() {
  deleteTransactionId = null;
  document.getElementById("deleteModal").classList.remove("active");
}

// Confirm delete
document.getElementById("confirmDelete").addEventListener("click", async () => {
  if (!deleteTransactionId) return;

  try {
    const response = await fetch(`/api/transactions/${deleteTransactionId}`, {
      method: "DELETE",
    });

    const data = await response.json();

    if (data.success) {
      hideDeleteModal();
      await loadDashboard();
      showToast("Transaction deleted successfully!", "success");
    } else {
      showToast(data.message || "Failed to delete transaction", "error");
    }
  } catch (error) {
    console.error("Error deleting transaction:", error);
    showToast("An error occurred while deleting transaction", "error");
  }
});

// Cancel delete
document
  .getElementById("cancelDelete")
  .addEventListener("click", hideDeleteModal);

// Sign out
document.getElementById("signoutBtn").addEventListener("click", async () => {
  try {
    const response = await fetch("/api/auth/signout", {
      method: "POST",
    });

    const data = await response.json();

    if (data.success) {
      window.location.href = "/landing.html";
    }
  } catch (error) {
    console.error("Error signing out:", error);
    window.location.href = "/landing.html";
  }
});

// Type change handler
document.getElementById("type").addEventListener("change", populateCategories);

// Initialize
checkAuth();
populateCategories();
