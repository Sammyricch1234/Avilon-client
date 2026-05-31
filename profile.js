// FarmGuard Profile Management Script

document.addEventListener("DOMContentLoaded", () => {
  loadProfileData();
  
  // Notification Bell Handler
  const bell = document.querySelector(".topbar-icons i");
  if (bell) {
    bell.addEventListener("click", () => {
      bell.classList.toggle("active");
      alert("No new notifications.");
    });
  }
});

let currentUserData = null;

// LOAD PROFILE DATA FROM API
async function loadProfileData() {
  try {
    const data = await apiFetch("/auth/me/");
    currentUserData = data;
    
    // Fill form inputs
    document.getElementById("profileUsername").value = data.username || "";
    document.getElementById("profileFullName").value = data.full_name || "";
    document.getElementById("profileEmail").value = data.email || "";
    
    // Update profile card details
    const nameText = data.full_name || data.username || "Farmer John";
    document.getElementById("userNameHeader").textContent = nameText;
    document.getElementById("userEmailHeader").textContent = data.email || "";
    
    // Set initials badge
    document.getElementById("avatarInitials").textContent = getInitials(nameText);
    
    // Update local storage just to keep it in sync
    localStorage.setItem("user", JSON.stringify(data));
    
  } catch (error) {
    console.error("Failed to load profile data:", error);
    showStatus("Failed to retrieve profile. Please reload.", "red");
  }
}

// SAVE PROFILE SETTINGS
async function saveProfile(e) {
  e.preventDefault();
  
  const statusMsg = document.getElementById("statusMessage");
  statusMsg.style.display = "none";
  statusMsg.textContent = "";
  
  const fullName = document.getElementById("profileFullName").value;
  const email = document.getElementById("profileEmail").value;
  const password = document.getElementById("profilePassword").value;
  const confirmPassword = document.getElementById("profileConfirmPassword").value;
  const saveBtn = document.getElementById("saveProfileBtn");
  
  // Verify passwords match
  if (password) {
    if (password.length < 6) {
      showStatus("Password must be at least 6 characters long.", "red");
      return;
    }
    if (password !== confirmPassword) {
      showStatus("Passwords do not match.", "red");
      return;
    }
  }

  saveBtn.disabled = true;
  saveBtn.innerHTML = `<i class="fa-solid fa-circle-notch fa-spin"></i> Saving Settings...`;

  const payload = {
    full_name: fullName,
    email: email
  };

  if (password) {
    payload.password = password;
  }

  try {
    const data = await apiFetch("/auth/me/", {
      method: "PATCH",
      body: JSON.stringify(payload)
    });
    
    showStatus("Profile updated successfully!", "#2e7d32");
    
    // Reset password fields
    document.getElementById("profilePassword").value = "";
    document.getElementById("profileConfirmPassword").value = "";
    
    // Reload updated data
    loadProfileData();
    
    // Dynamically update Topbar profile text and initials if present
    const nameText = data.full_name || data.username || "Farmer John";
    const topbarSpan = document.querySelector(".topbar .profile span");
    if (topbarSpan) {
      topbarSpan.textContent = nameText;
    }
    const topbarBadge = document.querySelector(".topbar-initials-badge");
    if (topbarBadge) {
      topbarBadge.textContent = getInitials(nameText);
    }
  } catch (err) {
    console.error("Error updating profile:", err);
    if (typeof err === "object") {
      let errors = [];
      for (const [key, value] of Object.entries(err)) {
        errors.push(`${key}: ${value}`);
      }
      showStatus(errors.join(" | "), "red");
    } else {
      showStatus(err.message || "Failed to update profile.", "red");
    }
  } finally {
    saveBtn.disabled = false;
    saveBtn.innerHTML = `<i class="fa-solid fa-floppy-disk"></i> Save Profile Settings`;
  }
}

// HELPERS
function getInitials(name) {
  if (!name) return "FG";
  const parts = name.trim().split(" ");
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }
  return name.slice(0, 2).toUpperCase();
}

function showStatus(text, color) {
  const statusMsg = document.getElementById("statusMessage");
  statusMsg.style.display = "block";
  statusMsg.style.color = color;
  statusMsg.textContent = text;
}
