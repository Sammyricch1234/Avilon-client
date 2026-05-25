// SIMPLE DASHBOARD INTERACTIONS

console.log("Dashboard Loaded Successfully");

// Notification Bell Animation

const bell = document.querySelector(".topbar-icons i");

bell.addEventListener("click", () => {

  bell.classList.toggle("active");

  alert("You have 3 new notifications!");

});