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

document.getElementById("signinForm").addEventListener("submit", async (e) => {
  e.preventDefault();

  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value;

  if (!email || !password) {
    showToast("Please enter both email and password", "error");
    return;
  }

  try {
    const response = await fetch("/api/auth/signin", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ email, password }),
    });

    const data = await response.json();

    if (data.success) {
      showToast("Signed in successfully!", "success");
      setTimeout(() => {
        window.location.href = "/index.html"; // Redirect to dashboard
      }, 1000);
    } else {
      showToast(data.message || "Sign in failed", "error");
    }
  } catch (error) {
    console.error("Error:", error);
    showToast("An error occurred during sign in", "error");
  }
});
