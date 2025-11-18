// Toggle password visibility
function togglePassword(inputId) {
  const input = document.getElementById(inputId);
  const button = input.parentElement.querySelector(".toggle-password");
  const icon = button.querySelector(".eye-icon");

  if (input.type === "password") {
    input.type = "text";
    icon.textContent = "🙈";
  } else {
    input.type = "password";
    icon.textContent = "👁️";
  }
}

document.getElementById("signupForm").addEventListener("submit", async (e) => {
  e.preventDefault();

  const fullname = document.getElementById("fullname").value.trim();
  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value;
  const confirmPassword = document.getElementById("confirmPassword").value;

  // Validate passwords match
  if (password !== confirmPassword) {
    showToast("Passwords do not match!", "error");
    return;
  }

  // Validate password length
  if (password.length < 6) {
    showToast("Password must be at least 6 characters long", "error");
    return;
  }

  try {
    const response = await fetch("/api/auth/signup", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ fullname, email, password }),
    });

    const data = await response.json();

    if (data.success) {
      showToast("Account created successfully!", "success");
      setTimeout(() => {
        window.location.href = "/index.html"; // Redirect to dashboard
      }, 1000);
    } else {
      showToast(data.message || "Signup failed", "error");
    }
  } catch (error) {
    console.error("Error:", error);
    showToast("An error occurred during signup", "error");
  }
});
