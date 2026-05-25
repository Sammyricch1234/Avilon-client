const form = document.getElementById("marketForm");
const tableBody = document.querySelector("#marketTable tbody");
const searchInput = document.getElementById("searchInput");

// ADD SALE RECORD

form.addEventListener("submit", function(e){

  e.preventDefault();

  // GET VALUES
  const buyerName =
    document.getElementById("buyerName").value;

  const buyerContact =
    document.getElementById("buyerContact").value;

  const buyerLocation =
    document.getElementById("buyerLocation").value;

  const produceSold =
    document.getElementById("produceSold").value;

  const quantity =
    document.getElementById("quantity").value;

  const price =
    document.getElementById("price").value;

  const saleDate =
    document.getElementById("saleDate").value;

  // CREATE TABLE ROW
  const row = document.createElement("tr");

  row.innerHTML = `
  
    <td>${buyerName}</td>
    <td>${produceSold}</td>
    <td>${quantity}</td>
    <td>$${price}</td>
    <td>${buyerLocation}</td>
    <td>${saleDate}</td>

    <td>
      <button class="delete-btn">
        Delete
      </button>
    </td>

  `;

  // ADD ROW
  tableBody.appendChild(row);

  // RESET FORM
  form.reset();

});

// DELETE SALE

tableBody.addEventListener("click", function(e){

  if(e.target.classList.contains("delete-btn")){

    e.target.parentElement.parentElement.remove();

  }

});

// SEARCH FUNCTION

searchInput.addEventListener("keyup", function(){

  const value =
    searchInput.value.toLowerCase();

  const rows =
    tableBody.querySelectorAll("tr");

  rows.forEach(row => {

    const text =
      row.textContent.toLowerCase();

    row.style.display =
      text.includes(value)
      ? ""
      : "none";

  });

});