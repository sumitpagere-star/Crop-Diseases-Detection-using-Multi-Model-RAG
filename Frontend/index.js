"use strict";

const NEXT_PAGE = "home.html";

const form = document.querySelector("#login-form");
const emailInput = document.querySelector("#email");
const passwordInput = document.querySelector("#password");
const emailError = document.querySelector("#email-error");
const passwordError = document.querySelector("#password-error");
const statusMessage = document.querySelector("#status-message");
const submitButton = document.querySelector(".submit-button");
const passwordToggle = document.querySelector(".password-toggle");
const forgotPassword = document.querySelector("#forgot-password");
const socialButtons = document.querySelectorAll(".social-button");
const redirectTransition = document.querySelector("#redirect-transition");
const transitionProgress = document.querySelector("#transition-progress");
const transitionPercent = document.querySelector("#transition-percent");
const transitionTitle = document.querySelector("#transition-title");
const transitionMessage = document.querySelector("#transition-message");

function setFieldState(input, errorElement, message) {
  const wrap = input.closest(".input-wrap");
  const isInvalid = Boolean(message);

  wrap.classList.toggle("is-invalid", isInvalid);
  wrap.classList.toggle("is-valid", !isInvalid && input.value.trim().length > 0);
  errorElement.textContent = message;
  input.setAttribute("aria-invalid", String(isInvalid));
}

function validateEmail() {
  const value = emailInput.value.trim();
  let message = "";

  if (!value) {
    message = "Please enter your email address.";
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
    message = "Enter a valid email address.";
  }

  setFieldState(emailInput, emailError, message);
  return !message;
}

function validatePassword() {
  const value = passwordInput.value;
  let message = "";

  if (!value) {
    message = "Please enter your password.";
  } else if (value.length < 6) {
    message = "Password must be at least 6 characters.";
  }

  setFieldState(passwordInput, passwordError, message);
  return !message;
}

function showStatus(message, isError = false) {
  statusMessage.textContent = message;
  statusMessage.classList.toggle("is-error", isError);
}

function beginRedirect() {
  redirectTransition.classList.add("active");
  redirectTransition.setAttribute("aria-hidden", "false");
  const startedAt = performance.now();
  const duration = 3500;
  const stages = [
    { at: 0, title: "Preparing your farm dashboard", message: "Connecting your crop insights..." },
    { at: 35, title: "Reading your crop profile", message: "Organizing your farm workspace..." },
    { at: 68, title: "Almost ready", message: "Loading your smart agriculture tools..." },
    { at: 92, title: "Welcome to CropCare", message: "Opening your homepage..." }
  ];

  function updateProgress(now) {
    const elapsed = now - startedAt;
    const progress = Math.min(100, Math.round((elapsed / duration) * 100));
    transitionProgress.style.width = `${progress}%`;
    transitionPercent.textContent = `${progress}%`;
    const stage = [...stages].reverse().find((item) => progress >= item.at);
    if (stage) {
      transitionTitle.textContent = stage.title;
      transitionMessage.textContent = stage.message;
    }
    if (elapsed < duration) {
      requestAnimationFrame(updateProgress);
    } else if (NEXT_PAGE) {
      window.location.href = NEXT_PAGE;
    }
  }
  requestAnimationFrame(updateProgress);
}

emailInput.addEventListener("blur", validateEmail);
passwordInput.addEventListener("blur", validatePassword);

emailInput.addEventListener("input", () => {
  if (emailError.textContent) validateEmail();
});

passwordInput.addEventListener("input", () => {
  if (passwordError.textContent) validatePassword();
});

passwordToggle.addEventListener("click", () => {
  const shouldShow = passwordInput.type === "password";
  passwordInput.type = shouldShow ? "text" : "password";
  passwordToggle.classList.toggle("is-visible", shouldShow);
  passwordToggle.setAttribute("aria-pressed", String(shouldShow));
  passwordToggle.setAttribute("aria-label", shouldShow ? "Hide password" : "Show password");
  passwordInput.focus();
});

form.addEventListener("submit", (event) => {
  event.preventDefault();
  showStatus("");

  const emailIsValid = validateEmail();
  const passwordIsValid = validatePassword();

  if (!emailIsValid || !passwordIsValid) {
    showStatus("Please check the highlighted fields.", true);
    (emailIsValid ? passwordInput : emailInput).focus();
    return;
  }

  submitButton.classList.add("is-loading");
  submitButton.disabled = true;

  window.setTimeout(() => {
    if (NEXT_PAGE) {
      beginRedirect();
    } else {
      submitButton.classList.remove("is-loading");
      submitButton.disabled = false;
      showStatus("Login successful. Next page redirect is ready to connect.");
    }
  }, 350);
});

forgotPassword.addEventListener("click", (event) => {
  event.preventDefault();
  showStatus("Password recovery is not connected yet.");
});

socialButtons.forEach((button) => {
  button.addEventListener("click", () => {
    showStatus(`${button.dataset.provider} sign-in is not connected yet.`);
  });
});
