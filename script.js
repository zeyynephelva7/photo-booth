const booth = document.querySelector(".booth");
const enterButton = document.querySelector(".enter-button");
const welcomeCard = document.querySelector(".welcome-card");
const closeButton = document.querySelector(".close-button");

function setWelcomeCard(isOpen) {
  booth.classList.toggle("is-open", isOpen);
  welcomeCard.setAttribute("aria-hidden", String(!isOpen));
  (isOpen ? closeButton : enterButton).focus();
}

enterButton.addEventListener("click", () => setWelcomeCard(true));
closeButton.addEventListener("click", () => setWelcomeCard(false));
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && booth.classList.contains("is-open")) {
    setWelcomeCard(false);
  }
});
