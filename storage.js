const form = document.getElementById("storageForm");
const tableBody = document.querySelector("#storageTable tbody");
const searchInput = document.getElementById("searchInput");

// ADD STORAGE RECORD

form.addEventListener("submit", function(e){

  e.preventDefault();

  // GET VALUES
  const produceName = document.getElementById("produceName").value;
  const storageLocation = document.getElementById("storageLocation").value;
  const storageType = document.getElementById("storageType").value;
  const dateStored = document.getElementById("dateStored").value;
  const expiryDate = document.getElementById("expiryDate").value;

  // CHECK STATUS
  const today = new Date();
  const expiry = new Date(expiryDate);

  let status = "";

  const difference =
    (expiry - today) / (1000 * 60 * 60 * 24);

  if(difference > 7){

    status = "<span class='safe'>Safe</span>";

  } else if(difference > 3){

    status = "<span class='warning'>Warning</span>";

  } else {

    status = "<span class='critical'>Critical</span>";

  }

  // CREATE ROW
  const row = document.createElement("tr");

  row.innerHTML = `
  
    <td>${produceName}</td>
    <td>${storageLocation}</td>
    <td>${storageType}</td>
    <td>${dateStored}</td>
    <td>${expiryDate}</td>
    <td>${status}</td>

    <td>
      <button class="delete-btn">
        Delete
      </button>
    </td>

  `;

  tableBody.appendChild(row);

  form.reset();

});

// DELETE RECORD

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

    row.style.display =
      text.includes(value)
      ? ""
      : "none";

  });

});