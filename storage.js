const form = document.getElementById("storageForm");
const tableBody = document.querySelector("#storageTable tbody");
const searchInput = document.getElementById("searchInput");

let storageList = [];

// Initialize
document.addEventListener("DOMContentLoaded", () => {
  loadStorage();
  loadProduceDropdown();
});

// LOAD PRODUCE FOR SELECT DROPDOWN
async function loadProduceDropdown() {
  const selectElem = document.getElementById("produceName");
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

// LOAD STORAGE RECORDS
async function loadStorage() {
  try {
    const data = await apiFetch("/storage/");
    storageList = data;
    renderStorageTable(storageList);
  } catch (error) {
    console.error("Error loading storage records:", error);
  }
}

// RENDER TABLE
function renderStorageTable(items) {
  tableBody.innerHTML = "";
  
  if (items.length === 0) {
    tableBody.innerHTML = `
      <tr>
        <td colspan="7" style="text-align: center; color: #888; padding: 20px;">
          No storage records found. Add your first record above!
        </td>
      </tr>
    `;
    return;
  }

  items.forEach(item => {
    const row = document.createElement("tr");
    row.dataset.id = item.id;

    // Calculate Status dynamically
    const today = new Date();
    today.setHours(0,0,0,0);
    const expiry = new Date(item.expiry_date);
    expiry.setHours(0,0,0,0);

    const difference = (expiry - today) / (1000 * 60 * 60 * 24);
    
    let statusSpan = "";
    if (difference > 7) {
      statusSpan = "<span class='safe'>Safe</span>";
    } else if (difference > 3) {
      statusSpan = "<span class='warning'>Warning</span>";
    } else {
      statusSpan = "<span class='critical'>Critical</span>";
    }

    const options = { year: 'numeric', month: 'short', day: 'numeric' };
    const formattedStoredDate = new Date(item.date_stored).toLocaleDateString("en-US", options);
    const formattedExpiryDate = new Date(item.expiry_date).toLocaleDateString("en-US", options);

    row.innerHTML = `
      <td>${escapeHtml(item.produce_name)}</td>
      <td>${escapeHtml(item.storage_location)}</td>
      <td>${escapeHtml(item.storage_type)}</td>
      <td>${formattedStoredDate}</td>
      <td>${formattedExpiryDate}</td>
      <td>${statusSpan}</td>
      <td>
        <button class="delete-btn" onclick="deleteStorage(${item.id})">
          <i class="fa-solid fa-trash"></i> Delete
        </button>
      </td>
    `;
    tableBody.appendChild(row);
  });
}

// ADD STORAGE RECORD
form.addEventListener("submit", async function(e) {
  e.preventDefault();

  const produceName = document.getElementById("produceName").value;
  const storageLocation = document.getElementById("storageLocation").value;
  const storageType = document.getElementById("storageType").value;
  const dateStored = document.getElementById("dateStored").value;
  const expiryDate = document.getElementById("expiryDate").value;

  const payload = {
    produce_name: produceName,
    storage_location: storageLocation,
    storage_type: storageType,
    date_stored: dateStored,
    expiry_date: expiryDate
  };

  try {
    await apiFetch("/storage/", {
      method: "POST",
      body: JSON.stringify(payload)
    });
    alert("Storage record added successfully!");
    form.reset();
    loadStorage();
    loadProduceDropdown();
  } catch (error) {
    console.error("Failed to add storage:", error);
    alert("An error occurred while saving the storage record.");
  }
});

// DELETE STORAGE RECORD
async function deleteStorage(id) {
  if (!(await showConfirmModal("Are you sure you want to delete this storage record?"))) return;

  try {
    await apiFetch(`/storage/${id}/`, {
      method: "DELETE"
    });
    alert("Record deleted successfully!");
    loadStorage();
  } catch (error) {
    console.error("Failed to delete storage record:", error);
    alert("An error occurred while deleting the record.");
  }
}

// SEARCH FUNCTION
searchInput.addEventListener("keyup", function() {
  const query = searchInput.value.toLowerCase();
  
  const filtered = storageList.filter(item => 
    item.produce_name.toLowerCase().includes(query) ||
    item.storage_location.toLowerCase().includes(query) ||
    item.storage_type.toLowerCase().includes(query)
  );
  
  renderStorageTable(filtered);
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