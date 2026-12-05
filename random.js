const generateButton = document.getElementById("generateRandom");
const numberDisplay = document.getElementById("numberDisplay");

generateButton.addEventListener("click", () => {
  numberDisplay.innerHTML = `${Math.floor(Math.random() * 6 + 1)}`;
});
