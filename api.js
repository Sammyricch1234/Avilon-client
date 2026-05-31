// FarmGuard Client API Configuration and Helper Functions
const API_URL = "http://127.0.0.1:8000/api";

/**
 * Base apiFetch wrapper to append token headers and handle 401s
 */
async function apiFetch(endpoint, options = {}) {
  const token = localStorage.getItem("token");
  
  options.headers = options.headers || {};
  if (token) {
    options.headers["Authorization"] = `Token ${token}`;
  }
  
  if (!(options.body instanceof FormData) && !options.headers["Content-Type"]) {
    options.headers["Content-Type"] = "application/json";
  }

  try {
    const response = await fetch(`${API_URL}${endpoint}`, options);
    
    if (response.status === 401) {
      // Unauthorized, redirect to auth.html
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      if (!window.location.pathname.endsWith("auth.html")) {
        window.location.href = "auth.html";
      }
      throw new Error("Session expired. Please log in again.");
    }
    
    if (response.status === 204) {
      return null;
    }

    const data = await response.json();
    
    if (!response.ok) {
      throw data;
    }
    
    return data;
  } catch (error) {
    console.error(`API Error on ${endpoint}:`, error);
    throw error;
  }
}

/**
 * Checks if the user is authenticated; if not, redirects to auth.html
 */
function checkAuth() {
  const token = localStorage.getItem("token");
  if (!token && !window.location.pathname.endsWith("auth.html")) {
    window.location.href = "auth.html";
  }
}

/**
 * Logs out the user and redirects to login page
 */
function logout() {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
  window.location.href = "auth.html";
}

// Automatically check auth on loaded pages (except auth.html)
if (!window.location.pathname.endsWith("auth.html")) {
  checkAuth();
  
  // Set up profile name dynamically on load if present
  document.addEventListener("DOMContentLoaded", () => {
    const userStr = localStorage.getItem("user");
    if (userStr) {
      try {
        const user = JSON.parse(userStr);
        const nameText = user.full_name || user.first_name || user.username || "Farmer John";
        
        // 1. Update Name Text
        const profileSpan = document.querySelector(".profile span");
        if (profileSpan) {
          profileSpan.textContent = nameText;
        }
        
        // 2. Replace broken image with gorgeous circular initials badge in topbar
        const profileImg = document.querySelector(".profile img");
        if (profileImg) {
          const initials = getInitials(nameText);
          const initialsBadge = document.createElement("div");
          initialsBadge.className = "topbar-initials-badge";
          initialsBadge.textContent = initials;
          
          // Style initialsBadge matching our theme
          initialsBadge.style.width = "40px";
          initialsBadge.style.height = "40px";
          initialsBadge.style.borderRadius = "50%";
          initialsBadge.style.background = "#0d5c2f";
          initialsBadge.style.color = "#ffffff";
          initialsBadge.style.display = "flex";
          initialsBadge.style.justifyContent = "center";
          initialsBadge.style.alignItems = "center";
          initialsBadge.style.fontSize = "14px";
          initialsBadge.style.fontWeight = "bold";
          initialsBadge.style.boxShadow = "0 2px 5px rgba(0,0,0,0.15)";
          
          profileImg.parentNode.replaceChild(initialsBadge, profileImg);
        }
      } catch (e) {
        console.error("Error parsing user profile:", e);
      }
    }
    
    // Bind Logout event listener to any logout buttons in sidebars
    const logoutBtn = document.querySelector("a[href='#'] i.fa-right-from-bracket")?.parentElement || 
                      Array.from(document.querySelectorAll("a")).find(a => a.textContent.includes("Logout"));
    if (logoutBtn) {
      logoutBtn.addEventListener("click", (e) => {
        e.preventDefault();
        logout();
      });
    }
  });
}

/**
 * Global helper to extract uppercase initials from full name or email/username
 */
function getInitials(name) {
  if (!name) return "FG";
  // Remove email domain if it's an email
  if (name.includes("@")) {
    name = name.split("@")[0];
  }
  const parts = name.trim().replace(/[^a-zA-Z0-9\s]/g, " ").split(/\s+/);
  if (parts.length >= 2 && parts[0] && parts[1]) {
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }
  if (name.length > 0) {
    return name.slice(0, 2).toUpperCase();
  }
  return "FG";
}
