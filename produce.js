const form = document.getElementById("produceForm");
const tableBody = document.querySelector("#produceTable tbody");
const searchInput = document.getElementById("searchInput");
const formTitle = document.querySelector(".form-section h2");
const submitBtn = document.querySelector("#produceForm button.btn");

let produceList = [];
let editingId = null;

// Initialize
document.addEventListener("DOMContentLoaded", () => {
  loadTuberCrops();
  loadProduce();
});

// LOAD TUBER CROPS FOR SELECT DROPDOWN
async function loadTuberCrops() {
  const selectElem = document.getElementById("cropName");
  if (!selectElem) return;

  try {
    const data = await apiFetch("/tuber-crops/");
    selectElem.innerHTML = '<option value="">Select Tuber Crop...</option>';
    
    if (data && data.length > 0) {
      data.forEach(item => {
        const option = document.createElement("option");
        option.value = item.name;
        option.textContent = item.name;
        selectElem.appendChild(option);
      });
    } else {
      selectElem.innerHTML = '<option value="">No tuber crops found</option>';
    }
  } catch (error) {
    console.error("Failed to load tuber crops for dropdown:", error);
    selectElem.innerHTML = '<option value="">Error loading tuber crops</option>';
  }
}

// LOAD PRODUCE RECORDS
async function loadProduce() {
  try {
    const data = await apiFetch("/produce/");
    produceList = data;
    renderProduceTable(produceList);
  } catch (error) {
    console.error("Error loading produce:", error);
  }
}

// RENDER TABLE
function renderProduceTable(items) {
  tableBody.innerHTML = "";
  
  if (items.length === 0) {
    tableBody.innerHTML = `
      <tr>
        <td colspan="6" style="text-align: center; color: #888; padding: 20px;">
          No produce records found. Add your first record above!
        </td>
      </tr>
    `;
    return;
  }

  items.forEach(item => {
    const row = document.createElement("tr");
    row.dataset.id = item.id;

    // Status classes
    let statusClass = "safe";
    if (item.status === "Average") {
      statusClass = "warning";
    } else if (item.status === "Poor") {
      statusClass = "critical";
    }

    const options = { year: 'numeric', month: 'short', day: 'numeric' };
    const formattedDate = new Date(item.harvest_date).toLocaleDateString("en-US", options);

    row.innerHTML = `
      <td>${escapeHtml(item.crop_name)}</td>
      <td>${escapeHtml(item.quantity)}</td>
      <td>${formattedDate}</td>
      <td>${escapeHtml(item.location)}</td>
      <td><span class="${statusClass}">${item.status}</span></td>
      <td>
        <button class="edit-btn" onclick="startEdit(${item.id})">
          <i class="fa-solid fa-pen"></i> Edit
        </button>
        <button class="delete-btn" onclick="deleteProduce(${item.id})">
          <i class="fa-solid fa-trash"></i> Delete
        </button>
      </td>
    `;
    tableBody.appendChild(row);
  });
}

// ADD OR UPDATE PRODUCE
form.addEventListener("submit", async function(e) {
  e.preventDefault();

  const cropName = document.getElementById("cropName").value;
  const quantity = document.getElementById("quantity").value;
  const harvestDate = document.getElementById("harvestDate").value;
  const location = document.getElementById("location").value;
  const status = document.getElementById("status").value;

  const payload = {
    crop_name: cropName,
    quantity: quantity,
    harvest_date: harvestDate,
    location: location,
    status: status
  };

  try {
    if (editingId) {
      // UPDATE
      await apiFetch(`/produce/${editingId}/`, {
        method: "PUT",
        body: JSON.stringify(payload)
      });
      alert("Produce record updated successfully!");
    } else {
      // CREATE
      await apiFetch("/produce/", {
        method: "POST",
        body: JSON.stringify(payload)
      });
      alert("Produce record added successfully!");
    }

    resetFormState();
    loadProduce();
  } catch (error) {
    console.error("Failed to save produce:", error);
    alert("An error occurred while saving the produce record.");
  }
});

// START EDIT MODE
function startEdit(id) {
  const item = produceList.find(p => p.id === id);
  if (!item) return;

  editingId = id;
  
  // Fill inputs
  document.getElementById("cropName").value = item.crop_name;
  document.getElementById("quantity").value = item.quantity;
  document.getElementById("harvestDate").value = item.harvest_date;
  document.getElementById("location").value = item.location;
  document.getElementById("status").value = item.status;

  // Update form title and submit button text
  formTitle.textContent = "Edit Produce Record";
  submitBtn.textContent = "Update Produce";
  
  // Add a cancel button if not already present
  if (!document.getElementById("cancelEditBtn")) {
    const cancelBtn = document.createElement("button");
    cancelBtn.id = "cancelEditBtn";
    cancelBtn.type = "button";
    cancelBtn.className = "btn cancel-btn";
    cancelBtn.style.backgroundColor = "#777";
    cancelBtn.style.marginLeft = "10px";
    cancelBtn.textContent = "Cancel";
    cancelBtn.onclick = resetFormState;
    form.appendChild(cancelBtn);
  }

  // Scroll to form smoothly
  form.scrollIntoView({ behavior: "smooth" });
}

// RESET FORM STATE
function resetFormState() {
  editingId = null;
  form.reset();
  formTitle.textContent = "Add Produce";
  submitBtn.textContent = "Add Produce";
  
  const cancelBtn = document.getElementById("cancelEditBtn");
  if (cancelBtn) {
    cancelBtn.remove();
  }
}

// DELETE PRODUCE
async function deleteProduce(id) {
  if (!(await showConfirmModal("Are you sure you want to delete this produce record?"))) return;

  try {
    await apiFetch(`/produce/${id}/`, {
      method: "DELETE"
    });
    alert("Record deleted successfully!");
    loadProduce();
  } catch (error) {
    console.error("Failed to delete produce:", error);
    alert("An error occurred while deleting the record.");
  }
}

// SEARCH FUNCTION
searchInput.addEventListener("keyup", function() {
  const query = searchInput.value.toLowerCase();
  
  // In-memory filter on cached list
  const filtered = produceList.filter(item => 
    item.crop_name.toLowerCase().includes(query) ||
    item.location.toLowerCase().includes(query) ||
    item.quantity.toLowerCase().includes(query) ||
    item.status.toLowerCase().includes(query)
  );
  
  renderProduceTable(filtered);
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