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

// ==========================================
// CUSTOM TOAST & MODERN CONFIRM MODAL ENGINE
// ==========================================

// Inject CSS styles dynamically
(function injectStyles() {
  const css = `
    /* Toast Container */
    .fg-toast-container {
      position: fixed;
      top: 25px;
      right: 25px;
      z-index: 11000;
      display: flex;
      flex-direction: column;
      gap: 12px;
      pointer-events: none;
      font-family: 'Poppins', 'Inter', 'Roboto', sans-serif;
    }

    /* Toast Card */
    .fg-toast {
      pointer-events: auto;
      min-width: 320px;
      max-width: 420px;
      background: rgba(255, 255, 255, 0.95);
      backdrop-filter: blur(12px);
      -webkit-backdrop-filter: blur(12px);
      border-left: 5px solid #0d5c2f;
      border-radius: 10px;
      box-shadow: 0 15px 35px rgba(0, 0, 0, 0.08), 0 5px 15px rgba(0, 0, 0, 0.03);
      padding: 16px 20px;
      display: flex;
      align-items: flex-start;
      gap: 15px;
      transform: translateX(130%);
      transition: transform 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.255), opacity 0.4s ease;
      opacity: 0;
    }

    .fg-toast.show {
      transform: translateX(0);
      opacity: 1;
    }

    .fg-toast-icon {
      font-size: 22px;
      line-height: 1;
      margin-top: 2px;
    }

    .fg-toast-content {
      flex: 1;
    }

    .fg-toast-title {
      font-weight: 700;
      font-size: 14px;
      color: #1a1a1a;
      margin-bottom: 3px;
    }

    .fg-toast-message {
      font-size: 13px;
      color: #555;
      line-height: 1.4;
    }

    .fg-toast-close {
      cursor: pointer;
      color: #bbb;
      transition: color 0.2s, transform 0.2s;
      font-size: 16px;
      margin-top: 2px;
    }

    .fg-toast-close:hover {
      color: #666;
      transform: scale(1.15);
    }

    /* Toast Types with Forest Green & Harmonies */
    .fg-toast-success { border-left-color: #2ecc71; }
    .fg-toast-success .fg-toast-icon { color: #2ecc71; }

    .fg-toast-error { border-left-color: #e74c3c; }
    .fg-toast-error .fg-toast-icon { color: #e74c3c; }

    .fg-toast-warning { border-left-color: #f39c12; }
    .fg-toast-warning .fg-toast-icon { color: #f39c12; }

    .fg-toast-info { border-left-color: #0d5c2f; }
    .fg-toast-info .fg-toast-icon { color: #0d5c2f; }

    /* Modal Backdrop with Blur */
    .fg-modal-backdrop {
      position: fixed;
      top: 0;
      left: 0;
      width: 100vw;
      height: 100vh;
      background: rgba(13, 25, 18, 0.45);
      backdrop-filter: blur(8px);
      -webkit-backdrop-filter: blur(8px);
      z-index: 12000;
      display: flex;
      justify-content: center;
      align-items: center;
      opacity: 0;
      transition: opacity 0.3s cubic-bezier(0.25, 0.46, 0.45, 0.94);
      font-family: 'Poppins', 'Inter', 'Roboto', sans-serif;
    }

    .fg-modal-backdrop.show {
      opacity: 1;
    }

    /* Modal Container */
    .fg-modal-container {
      background: #ffffff;
      border-radius: 16px;
      width: 90%;
      max-width: 440px;
      box-shadow: 0 25px 60px rgba(0, 0, 0, 0.15), 0 10px 20px rgba(0, 0, 0, 0.05);
      transform: scale(0.9);
      opacity: 0;
      transition: transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1), opacity 0.3s ease;
      overflow: hidden;
    }

    .fg-modal-backdrop.show .fg-modal-container {
      transform: scale(1);
      opacity: 1;
    }

    .fg-modal-body {
      padding: 35px 30px 25px;
      text-align: center;
    }

    .fg-modal-icon-wrapper {
      width: 64px;
      height: 64px;
      border-radius: 50%;
      background: rgba(231, 76, 60, 0.1);
      color: #e74c3c;
      display: flex;
      justify-content: center;
      align-items: center;
      font-size: 32px;
      margin: 0 auto 22px;
    }

    .fg-modal-icon-wrapper.warning {
      background: rgba(243, 156, 18, 0.1);
      color: #f39c12;
    }

    .fg-modal-icon-wrapper.info {
      background: rgba(13, 92, 47, 0.1);
      color: #0d5c2f;
    }

    .fg-modal-title {
      font-size: 18px;
      font-weight: 700;
      color: #1a1a1a;
      margin-bottom: 12px;
    }

    .fg-modal-text {
      font-size: 14px;
      color: #555;
      line-height: 1.55;
    }

    .fg-modal-footer {
      background: #fcfdfc;
      padding: 18px 30px;
      display: flex;
      justify-content: flex-end;
      gap: 12px;
      border-top: 1px solid #f0f3f1;
    }

    /* Modal Buttons */
    .fg-modal-btn {
      padding: 11px 22px;
      border-radius: 8px;
      font-size: 14px;
      font-weight: 600;
      cursor: pointer;
      border: none;
      transition: background-color 0.2s, transform 0.1s, box-shadow 0.2s;
    }

    .fg-modal-btn:active {
      transform: scale(0.97);
    }

    .fg-modal-btn-cancel {
      background: #eaeee3;
      color: #4b5a4d;
    }

    .fg-modal-btn-cancel:hover {
      background: #dee3d4;
    }

    .fg-modal-btn-confirm {
      background: #e74c3c;
      color: #fff;
      box-shadow: 0 4px 10px rgba(231, 76, 60, 0.25);
    }

    .fg-modal-btn-confirm:hover {
      background: #c0392b;
    }

    .fg-modal-btn-confirm.primary {
      background: #0d5c2f;
      color: #fff;
      box-shadow: 0 4px 10px rgba(13, 92, 47, 0.25);
    }

    .fg-modal-btn-confirm.primary:hover {
      background: #094020;
    }
  `;
  const styleEl = document.createElement('style');
  styleEl.textContent = css;
  document.head.appendChild(styleEl);
})();

/**
 * Modern Custom Toast Notification
 */
function showToast(message, type = 'info', title = '') {
  let container = document.querySelector('.fg-toast-container');
  if (!container) {
    container = document.createElement('div');
    container.className = 'fg-toast-container';
    document.body.appendChild(container);
  }

  const toast = document.createElement('div');
  toast.className = `fg-toast fg-toast-${type}`;

  let iconClass = 'fa-solid fa-circle-info';
  if (type === 'success') iconClass = 'fa-solid fa-circle-check';
  else if (type === 'error') iconClass = 'fa-solid fa-circle-xmark';
  else if (type === 'warning') iconClass = 'fa-solid fa-triangle-exclamation';

  if (!title) {
    title = type.charAt(0).toUpperCase() + type.slice(1);
  }

  toast.innerHTML = `
    <div class="fg-toast-icon"><i class="${iconClass}"></i></div>
    <div class="fg-toast-content">
      <div class="fg-toast-title">${title}</div>
      <div class="fg-toast-message">${message}</div>
    </div>
    <div class="fg-toast-close"><i class="fa-solid fa-xmark"></i></div>
  `;

  toast.querySelector('.fg-toast-close').addEventListener('click', () => {
    toast.classList.remove('show');
    setTimeout(() => toast.remove(), 400);
  });

  container.appendChild(toast);

  setTimeout(() => toast.classList.add('show'), 10);

  setTimeout(() => {
    if (toast.parentNode) {
      toast.classList.remove('show');
      setTimeout(() => toast.remove(), 400);
    }
  }, 4000);
}

// Override default window.alert with gorgeous Toast notifications
window.alert = function(message) {
  if (!message) return;
  
  let type = 'info';
  const msgLower = message.toLowerCase();
  
  if (msgLower.includes('success') || msgLower.includes('normal') || msgLower.includes('great') || msgLower.includes('saved')) {
    type = 'success';
  } else if (msgLower.includes('error') || msgLower.includes('failed') || msgLower.includes('unable')) {
    type = 'error';
  } else if (msgLower.includes('attention') || msgLower.includes('critical') || msgLower.includes('warning') || msgLower.includes('alert')) {
    type = 'warning';
  }
  
  showToast(message, type);
};

/**
 * Modern Custom Promise-based Confirmation Modal
 */
function showConfirmModal(message, title = 'Confirm Action', options = {}) {
  return new Promise((resolve) => {
    const backdrop = document.createElement('div');
    backdrop.className = 'fg-modal-backdrop';

    const isWarning = options.type !== 'primary';
    const iconClass = isWarning ? 'fa-solid fa-triangle-exclamation' : 'fa-solid fa-circle-info';
    const iconColorClass = isWarning ? 'warning' : 'info';
    const confirmBtnClass = isWarning ? 'fg-modal-btn-confirm' : 'fg-modal-btn-confirm primary';

    backdrop.innerHTML = `
      <div class="fg-modal-container">
        <div class="fg-modal-body">
          <div class="fg-modal-icon-wrapper ${iconColorClass}">
            <i class="${iconClass}"></i>
          </div>
          <div class="fg-modal-title">${title}</div>
          <div class="fg-modal-text">${message}</div>
        </div>
        <div class="fg-modal-footer">
          <button class="fg-modal-btn fg-modal-btn-cancel">Cancel</button>
          <button class="fg-modal-btn ${confirmBtnClass}">Confirm</button>
        </div>
      </div>
    `;

    document.body.appendChild(backdrop);

    setTimeout(() => backdrop.classList.add('show'), 10);

    const close = (result) => {
      backdrop.classList.remove('show');
      setTimeout(() => {
        backdrop.remove();
        resolve(result);
      }, 300);
    };

    backdrop.querySelector('.fg-modal-btn-cancel').addEventListener('click', () => close(false));
    backdrop.querySelector('.fg-modal-btn-confirm').addEventListener('click', () => close(true));
  });
}

