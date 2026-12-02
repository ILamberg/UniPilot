const year = document.querySelector("#year");
const helloButton = document.querySelector("#helloButton");
const feedback = document.querySelector("#feedback");

year.textContent = new Date().getFullYear();

helloButton.addEventListener("click", () => {
  feedback.textContent = "Hello! Thanks for stopping by 👋";
});