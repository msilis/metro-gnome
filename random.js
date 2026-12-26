const generateButton = document.getElementById("generateRandom");
const numberDisplay = document.getElementById("numberDisplay");
const stampButton = document.getElementById("stampButton");
const stampListWrapper = document.getElementById("stampListWrapper");
const stampList = document.getElementById("stampList");
const startNumber = document.getElementById("startNumber");
const endNumber = document.getElementById("endNumber");
const starShapeSelection = document.getElementById("starShape");
const heartShapeSelection = document.getElementById("heartShape");
const shapeSettings = document.getElementById("shapeSettings");

let firingToggle = false;
let hasFiredForBatch = false;

const stamps = document.querySelectorAll(".stamp");
const totalStamps = document.querySelectorAll(".stamp").length;
const totalNotStamped = document.querySelectorAll(
  ".stamp:not(.stampedShape)",
).length;
const allStamped = totalStamps > 0 && totalNotStamped === 0;

let number;
let randomStartNumber = 1;
let randomEndNumber = 6;

if (!number) {
  stampButton.style.display = "none";
}

startNumber.addEventListener("change", (e) => {
  randomStartNumber = e.target.value;
});

endNumber.addEventListener("change", (e) => {
  randomEndNumber = e.target.value;
});

const CONFETTI_AMOUNT = 18;

function generateConfetti() {
  document
    .querySelectorAll(".confettiPiece")
    .forEach((element) => element.remove());
  if (!CONFETTI_AMOUNT) return;
  const fragment = document.createDocumentFragment();
  for (let i = 0; i < CONFETTI_AMOUNT; i++) {
    const confettiDiv = document.createElement("div");
    confettiDiv.className = "confettiPiece";
    fragment.appendChild(confettiDiv);
  }
  stampListWrapper.append(fragment);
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
  generateConfetti();
}

function fireConfetti() {
  firingToggle = !firingToggle;
  stampListWrapper.classList.remove("fireA", "fireB");
  void stampListWrapper.offsetWidth;
  stampListWrapper.classList.add(firingToggle ? "fireA" : "fireB");
}

function checkAllStamped() {
  const totalStamps = document.querySelectorAll(".stamp").length;
  const totalNotStamped = document.querySelectorAll(
    ".stamp:not(.stampedShape)",
  ).length;
  const allStamped = totalStamps > 0 && totalNotStamped === 0;

  if (allStamped && !hasFiredForBatch) {
    hasFiredForBatch = true;
    fireConfetti();
  }
}

function resetStampsAndConfetti() {
  stampList.replaceChildren();
  number = undefined;
  numberDisplay.textContent = "";
  stampButton.style.display = "none";

  hasFiredForBatch = false;
  firingToggle = false;
  stampListWrapper.classList.remove("fireA", "fireB");
}

generateButton.addEventListener("click", () => {
  resetStampsAndConfetti();
  if (Number(randomStartNumber) < Number(randomEndNumber)) {
    number = Math.floor(
      Math.random() *
        (Number(randomEndNumber) - Number(randomStartNumber) + 1) +
        Number(randomStartNumber),
    );
  }

  stampButton.style.display = "block";
  numberDisplay.textContent = number;
  generateStamps(number, stampList);

  const stamps = document.querySelectorAll("div.stamp");
  const starIsChecked = starShapeSelection.checked;

  if (stamps) {
    stamps.forEach((item) => {
      item.addEventListener("click", (e) => {
        starIsChecked
          ? e.currentTarget.classList.add("stampedShape", "star")
          : e.currentTarget.classList.add("stampedShape", "heart");
        checkAllStamped();
      });
    });
  }
});

function numberSettingInit() {
  startNumber.value = randomStartNumber;
  endNumber.value = randomEndNumber;
}

numberSettingInit();
