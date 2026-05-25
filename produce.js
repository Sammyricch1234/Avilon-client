const form = document.getElementById("produceForm");
const tableBody = document.querySelector("#produceTable tbody");
const searchInput = document.getElementById("searchInput");

// ADD PRODUCE

form.addEventListener("submit", function(e){

  e.preventDefault();

  // GET VALUES
  const cropName = document.getElementById("cropName").value;
  const quantity = document.getElementById("quantity").value;
  const harvestDate = document.getElementById("harvestDate").value;
  const location = document.getElementById("location").value;
  const status = document.getElementById("status").value;

  // CREATE ROW
  const row = document.createElement("tr");

  row.innerHTML = `
  
    <td>${cropName}</td>
    <td>${quantity}</td>
    <td>${harvestDate}</td>
    <td>${location}</td>
    <td>${status}</td>

    <td>

      <button class="edit-btn">
        Edit
      </button>

      <button class="delete-btn">
        Delete
      </button>

    </td>

  `;

  // APPEND ROW
  tableBody.appendChild(row);

  // RESET FORM
  form.reset();

});

// DELETE PRODUCE

tableBody.addEventListener("click", function(e){

  if(e.target.classList.contains("delete-btn")){

    e.target.parentElement.parentElement.remove();

  }

});

// SEARCH FUNCTION

searchInput.addEventListener("keyup", function(){

  const value = searchInput.value.toLowerCase();

  const rows = tableBody.querySelectorAll("tr");

  rows.forEach(row => {

    const text = row.textContent.toLowerCase();

    row.style.display = text.includes(value)
      ? ""
      : "none";

  });

});