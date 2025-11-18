// Check authentication and load profile
async function checkAuth() {
  try {
    const response = await fetch("/api/auth/check");
    const data = await response.json();

    if (!data.authenticated) {
      window.location.href = "/signin.html";
      return;
    }

    loadProfile(data.user);
  } catch (error) {
    console.error("Auth check error:", error);
    window.location.href = "/signin.html";
  }
}

// Load profile data
function loadProfile(user) {
  // Update navbar
  document.getElementById("userName").textContent = `Hello, ${user.fullname}`;

  // Update profile header
  const initials = user.fullname
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .substring(0, 2);
  document.getElementById("avatarInitials").textContent = initials;
  document.getElementById("profileName").textContent = user.fullname;
  document.getElementById("profileEmail").textContent = user.email;

  // Update profile info
  document.getElementById("displayName").textContent = user.fullname;
  document.getElementById("displayEmail").textContent = user.email;

  // Format member since date (you'll need to add this to the user data)
  const memberSince = new Date().toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
  document.getElementById("displayDate").textContent = memberSince;
}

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

// Show edit profile modal
document
  .getElementById("editProfileBtn")
  .addEventListener("click", async () => {
    try {
      const response = await fetch("/api/auth/check");
      const data = await response.json();

      if (data.authenticated) {
        document.getElementById("editFullname").value = data.user.fullname;
        document.getElementById("editEmail").value = data.user.email;
        document.getElementById("editProfileModal").classList.add("active");
      }
    } catch (error) {
      console.error("Error loading profile:", error);
      showToast("Error loading profile data", "error");
    }
  });

// Hide edit profile modal
function hideEditProfileModal() {
  document.getElementById("editProfileModal").classList.remove("active");
  document.getElementById("editProfileForm").reset();
}

document
  .getElementById("cancelEditProfile")
  .addEventListener("click", hideEditProfileModal);

// Handle profile update
document
  .getElementById("editProfileForm")
  .addEventListener("submit", async (e) => {
    e.preventDefault();

    const fullname = document.getElementById("editFullname").value.trim();
    const email = document.getElementById("editEmail").value.trim();
    const currentPassword = document.getElementById("currentPassword").value;
    const newPassword = document.getElementById("newPassword").value;
    const confirmNewPassword =
      document.getElementById("confirmNewPassword").value;

    // Validate new password if provided
    if (newPassword || confirmNewPassword) {
      if (newPassword !== confirmNewPassword) {
        showToast("New passwords do not match!", "error");
        return;
      }

      if (newPassword.length < 6) {
        showToast("New password must be at least 6 characters long", "error");
        return;
      }
    }

    try {
      const response = await fetch("/api/auth/profile", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          fullname,
          email,
          currentPassword,
          newPassword: newPassword || undefined,
        }),
      });

      const data = await response.json();

      if (data.success) {
        hideEditProfileModal();
        showToast("Profile updated successfully!", "success");
        // Reload profile
        setTimeout(() => {
          window.location.reload();
        }, 1000);
      } else {
        showToast(data.message || "Failed to update profile", "error");
      }
    } catch (error) {
      console.error("Error updating profile:", error);
      showToast("An error occurred while updating profile", "error");
    }
  });

// Dashboard button
document.getElementById("dashboardBtn").addEventListener("click", () => {
  window.location.href = "/index.html";
});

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

// Initialize
checkAuth();
