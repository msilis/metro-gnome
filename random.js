const generateButton = document.getElementById("generateRandom");
const numberDisplay = document.getElementById("numberDisplay");
const stampButton = document.getElementById("stampButton");
const stampList = document.getElementById("stampList");

let number;

if (!number) {
  stampButton.style.display = "none";
}

function generateStamps(numberOfStamps, container) {
  stampList.innerHTML = "";
  if (!numberOfStamps || !container) return;
  const fragment = document.createDocumentFragment();
  for (let i = 0; i < numberOfStamps; i++) {
    const div = document.createElement("div");
    div.className = "stamp";
    div.id = `stamp-${i}`;
    fragment.appendChild(div);
  }
  container.appendChild(fragment);
}

generateButton.addEventListener("click", () => {
  number = Math.floor(Math.random() * 6 + 1);
  stampButton.style.display = "block";
  numberDisplay.textContent = number;
  generateStamps(number, stampList);
  const stamps = document.querySelectorAll("div.stamp");

  if (stamps) {
    stamps.forEach((item) => {
      item.addEventListener("click", (e) => {
        const selectedStamp = document.getElementById(e.target.id);
        selectedStamp.classList.add("stampedShape");
      });
    });
  }
});
