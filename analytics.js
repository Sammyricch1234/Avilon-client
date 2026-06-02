// FarmGuard Reports & Analytics Script

document.addEventListener("DOMContentLoaded", () => {
  loadAnalyticsData();
  
  // Notification Bell Alert Handler
  const bell = document.querySelector(".topbar-icons i");
  if (bell) {
    bell.addEventListener("click", () => {
      bell.classList.toggle("active");
      const criticalCount = document.getElementById("criticalAlerts")?.textContent || "0";
      if (parseInt(criticalCount) > 0) {
        alert(`Attention: You currently have ${criticalCount} storage items in CRITICAL condition! Check your Storage Monitoring page.`);
      } else {
        alert("All systems normal. You have no critical alerts.");
      }
    });
  }
});

async function loadAnalyticsData() {
  try {
    const data = await apiFetch("/analytics/");
    
    // Update summary counters
    document.getElementById("totalCrops").textContent = data.total_produce;
    document.getElementById("activeStorages").textContent = data.stored_produce;
    document.getElementById("criticalAlerts").textContent = data.spoilage_alerts;
    
    const formattedRevenue = new Intl.NumberFormat("en-NG", {
      style: "currency",
      currency: "NGN",
      maximumFractionDigits: 0
    }).format(data.total_sales);
    document.getElementById("totalRevenue").textContent = formattedRevenue;
    
    // RENDER CHARTS
    renderSalesChart(data.monthly_sales);
    renderCropChart(data.crop_distribution);
    renderStorageStatusChart(data.storage_conditions);
    
  } catch (error) {
    console.error("Failed to load reports data:", error);
  }
}

// CHART 1: MONTHLY SALES CHART (LINE CHART)
function renderSalesChart(monthlySalesData) {
  const ctx = document.getElementById("salesChart").getContext("2d");
  
  const labels = monthlySalesData.map(item => item.month);
  const dataValues = monthlySalesData.map(item => item.amount);
  
  // Generate soft forest green gradient for area
  const gradient = ctx.createLinearGradient(0, 0, 0, 300);
  gradient.addColorStop(0, "rgba(13, 92, 47, 0.4)");
  gradient.addColorStop(1, "rgba(13, 92, 47, 0.0)");

  new Chart(ctx, {
    type: "line",
    data: {
      labels: labels,
      datasets: [{
        label: "Revenue (₦)",
        data: dataValues,
        borderColor: "#0d5c2f",
        backgroundColor: gradient,
        borderWidth: 3,
        fill: true,
        tension: 0.35,
        pointBackgroundColor: "#0d5c2f",
        pointBorderColor: "#fff",
        pointHoverRadius: 7,
        pointHoverBackgroundColor: "#fff",
        pointHoverBorderColor: "#0d5c2f",
        pointHoverBorderWidth: 3
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          display: false
        },
        tooltip: {
          callbacks: {
            label: function(context) {
              return `Revenue: ₦${context.raw.toLocaleString()}`;
            }
          }
        }
      },
      scales: {
        y: {
          grid: {
            color: "rgba(0, 0, 0, 0.05)"
          },
          ticks: {
            callback: function(value) {
              return `₦${value.toLocaleString()}`;
            }
          }
        },
        x: {
          grid: {
            display: false
          }
        }
      }
    }
  });
}

// CHART 2: CROP DISTRIBUTION CHART (DOUGHNUT)
function renderCropChart(cropData) {
  const ctx = document.getElementById("cropChart").getContext("2d");
  
  let labels = cropData.map(item => item.crop_name);
  let dataValues = cropData.map(item => item.count);
  
  // Fallbacks if database is empty
  if (labels.length === 0) {
    labels = ["No Data Registered"];
    dataValues = [1];
  }

  // Premium natural color palette matching agriculture
  const colors = [
    "#0d5c2f", // Dark Green
    "#2ecc71", // Light Green
    "#f1c40f", // Yellow
    "#e67e22", // Orange
    "#8e44ad", // Purple
    "#3498db"  // Soft Blue
  ];

  new Chart(ctx, {
    type: "doughnut",
    data: {
      labels: labels,
      datasets: [{
        data: dataValues,
        backgroundColor: colors.slice(0, labels.length),
        borderWidth: 2,
        borderColor: "#fff",
        hoverOffset: 4
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: "right",
          labels: {
            boxWidth: 15,
            padding: 15
          }
        }
      },
      cutout: "60%"
    }
  });
}

// CHART 3: STORAGE SAFETY STATUS CHART (BAR CHART)
function renderStorageStatusChart(conditions) {
  const ctx = document.getElementById("storageStatusChart").getContext("2d");
  
  const labels = ["Safe", "Warning", "Critical"];
  const dataValues = [conditions.safe, conditions.warning, conditions.critical];

  new Chart(ctx, {
    type: "bar",
    data: {
      labels: labels,
      datasets: [{
        label: "Storage Units",
        data: dataValues,
        backgroundColor: [
          "#2ecc71", // Safe -> Green
          "#f39c12", // Warning -> Orange
          "#e74c3c"  // Critical -> Red
        ],
        borderWidth: 0,
        borderRadius: 6,
        barThickness: 35
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          display: false
        }
      },
      scales: {
        y: {
          grid: {
            color: "rgba(0, 0, 0, 0.05)"
          },
          beginAtZero: true,
          ticks: {
            precision: 0
          }
        },
        x: {
          grid: {
            display: false
          }
        }
      }
    }
  });
}
