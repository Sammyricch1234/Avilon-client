const form = document.getElementById("marketForm");
const tableBody = document.querySelector("#marketTable tbody");
const searchInput = document.getElementById("searchInput");

let salesList = [];

// Initialize
document.addEventListener("DOMContentLoaded", () => {
  loadSales();
  loadProduceDropdown();
});

// LOAD PRODUCE FOR SELECT DROPDOWN
async function loadProduceDropdown() {
  const selectElem = document.getElementById("produceSold");
  if (!selectElem) return;

  try {
    const data = await apiFetch("/produce/");
    selectElem.innerHTML = '<option value="">Select Produce...</option>';
    
    if (data && data.length > 0) {
      data.forEach(item => {
        const option = document.createElement("option");
        option.value = item.crop_name;
        option.textContent = `${item.crop_name} (${item.quantity})`;
        selectElem.appendChild(option);
      });
    } else {
      selectElem.innerHTML = '<option value="">No crops found. Add produce first!</option>';
    }
  } catch (error) {
    console.error("Failed to load produce for dropdown:", error);
    selectElem.innerHTML = '<option value="">Error loading produce</option>';
  }
}

// LOAD SALES RECORDS
async function loadSales() {
  try {
    const data = await apiFetch("/market/");
    salesList = data;
    renderSalesTable(salesList);
  } catch (error) {
    console.error("Error loading sales records:", error);
  }
}

// HELPER TO EXTRACT NUMERIC QUANTITY FOR PRICE CALCULATION
function parseQuantityValue(qStr) {
  if (!qStr) return 0;
  const match = qStr.trim().match(/^([\d\.]+)/);
  if (match) {
    const val = parseFloat(match[1]);
    return isNaN(val) ? 0 : val;
  }
  return 0;
}

// RENDER TABLE
function renderSalesTable(items) {
  tableBody.innerHTML = "";
  
  if (items.length === 0) {
    tableBody.innerHTML = `
      <tr>
        <td colspan="8" style="text-align: center; color: #888; padding: 20px;">
          No sales records found. Add your first record above!
        </td>
      </tr>
    `;
    return;
  }

  items.forEach(item => {
    const row = document.createElement("tr");
    row.dataset.id = item.id;

    // Format Date
    const options = { year: 'numeric', month: 'short', day: 'numeric' };
    const formattedDate = new Date(item.sale_date).toLocaleDateString("en-US", options);

    // Format Price (Price per Unit)
    const formattedPrice = new Intl.NumberFormat("en-NG", {
      style: "currency",
      currency: "NGN"
    }).format(item.price);

    // Calculate and format Total Price
    const qVal = parseQuantityValue(item.quantity);
    const totalPrice = parseFloat(item.price) * qVal;
    const formattedTotalPrice = new Intl.NumberFormat("en-NG", {
      style: "currency",
      currency: "NGN"
    }).format(totalPrice);

    row.innerHTML = `
      <td>${escapeHtml(item.buyer_name)} <br><small style="color: #666;">${escapeHtml(item.buyer_contact)}</small></td>
      <td>${escapeHtml(item.produce_sold)}</td>
      <td>${escapeHtml(item.quantity)}</td>
      <td>${formattedPrice}</td>
      <td>${formattedTotalPrice}</td>
      <td>${escapeHtml(item.buyer_location)}</td>
      <td>${formattedDate}</td>
      <td>
        <button class="delete-btn" onclick="deleteSale(${item.id})">
          <i class="fa-solid fa-trash"></i> Delete
        </button>
      </td>
    `;
    tableBody.appendChild(row);
  });
}

// RECORD SALE
form.addEventListener("submit", async function(e) {
  e.preventDefault();

  const buyerName = document.getElementById("buyerName").value;
  const buyerContact = document.getElementById("buyerContact").value;
  const buyerLocation = document.getElementById("buyerLocation").value;
  const produceSold = document.getElementById("produceSold").value;
  const quantity = document.getElementById("quantity").value;
  const price = document.getElementById("price").value;
  const saleDate = document.getElementById("saleDate").value;

  const payload = {
    buyer_name: buyerName,
    buyer_contact: buyerContact,
    buyer_location: buyerLocation,
    produce_sold: produceSold,
    quantity: quantity,
    price: price,
    sale_date: saleDate
  };

  try {
    await apiFetch("/market/", {
      method: "POST",
      body: JSON.stringify(payload)
    });
    alert("Market sale recorded successfully!");
    form.reset();
    loadSales();
    loadProduceDropdown();
  } catch (error) {
    console.error("Failed to add sale:", error);
    alert("An error occurred while recording the sale.");
  }
});

// DELETE SALE RECORD
async function deleteSale(id) {
  if (!(await showConfirmModal("Are you sure you want to delete this sale record?"))) return;

  try {
    await apiFetch(`/market/${id}/`, {
      method: "DELETE"
    });
    alert("Record deleted successfully!");
    loadSales();
  } catch (error) {
    console.error("Failed to delete sale record:", error);
    alert("An error occurred while deleting the record.");
  }
}

// SEARCH FUNCTION
searchInput.addEventListener("keyup", function() {
  const query = searchInput.value.toLowerCase();
  
  const filtered = salesList.filter(item => 
    item.buyer_name.toLowerCase().includes(query) ||
    item.produce_sold.toLowerCase().includes(query) ||
    item.buyer_location.toLowerCase().includes(query)
  );
  
  renderSalesTable(filtered);
});

// Helper to escape HTML values
function escapeHtml(str) {
  if (!str) return "";
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}