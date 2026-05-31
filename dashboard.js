// FarmGuard Dashboard Script

document.addEventListener("DOMContentLoaded", () => {
  loadDashboardData();
  
  // Notification Bell Handler
  const bell = document.querySelector(".topbar-icons i");
  if (bell) {
    bell.addEventListener("click", () => {
      bell.classList.toggle("active");
      
      // Dynamic message based on actual warnings
      const alertsVal = document.querySelector(".cards .card:nth-child(3) h2")?.textContent || "0";
      if (parseInt(alertsVal) > 0) {
        alert(`You have ${alertsVal} critical storage spoilage alerts! Please check Storage Monitoring.`);
      } else {
        alert("You have no new critical alerts. Your storage looks great!");
      }
    });
  }
});

async function loadDashboardData() {
  try {
    const data = await apiFetch("/analytics/");
    
    // Update Stats Cards
    const cards = document.querySelectorAll(".cards .card");
    if (cards.length >= 4) {
      cards[0].querySelector("h2").textContent = data.total_produce;
      cards[1].querySelector("h2").textContent = data.stored_produce;
      cards[2].querySelector("h2").textContent = data.spoilage_alerts;
      
      // Format total sales (e.g. $4,500)
      const formattedSales = new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
        maximumFractionDigits: 0
      }).format(data.total_sales);
      cards[3].querySelector("h2").textContent = formattedSales;
    }
    
    // Update Recent Produce Table
    const tableBody = document.querySelector(".table-section table tbody");
    if (tableBody) {
      tableBody.innerHTML = ""; // Clear placeholders
      
      if (data.recent_produce && data.recent_produce.length > 0) {
        data.recent_produce.forEach(item => {
          const row = document.createElement("tr");
          
          // Map backend status to frontend class & text
          let statusClass = "safe";
          let statusText = "Good";
          
          if (item.status === "Average") {
            statusClass = "warning";
            statusText = "Average";
          } else if (item.status === "Poor") {
            statusClass = "critical";
            statusText = "Poor";
          }
          
          // Format date to local readable format
          const options = { year: 'numeric', month: 'short', day: 'numeric' };
          const formattedDate = new Date(item.harvest_date).toLocaleDateString("en-US", options);
          
          row.innerHTML = `
            <td>${escapeHtml(item.crop_name)}</td>
            <td>${escapeHtml(item.quantity)}</td>
            <td><span class="${statusClass}">${statusText}</span></td>
            <td>${formattedDate}</td>
          `;
          tableBody.appendChild(row);
        });
      } else {
        tableBody.innerHTML = `
          <tr>
            <td colspan="4" style="text-align: center; color: #888; padding: 20px;">
              No recent records found. Go to <a href="produce.html" style="color: #0d5c2f; font-weight: bold;">Produce Management</a> to add some!
            </td>
          </tr>
        `;
      }
    }
  } catch (error) {
    console.error("Failed to load dashboard data:", error);
  }
}

// Simple helper to prevent HTML injection
function escapeHtml(str) {
  if (!str) return "";
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}