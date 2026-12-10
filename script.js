// Add only official payment details supplied and verified by Chinni Foundation.
const TRUST_UPI_ID = "";
// Set this to the relative path of the QR image supplied by the Foundation.
const TRUST_UPI_QR_IMAGE = "";
const TRUST_DISPLAY_NAME = "Chinni Foundation";
const TRUST_BANK_DETAILS = {
  accountName: "",
  bankName: "",
  accountNumber: "",
  ifsc: "",
  branch: ""
};

const menuToggle = document.querySelector(".menu-toggle");
const primaryNav = document.querySelector("#primary-nav");

menuToggle.addEventListener("click", () => {
  const isExpanded = menuToggle.getAttribute("aria-expanded") === "true";
  menuToggle.setAttribute("aria-expanded", String(!isExpanded));
  menuToggle.setAttribute("aria-label", isExpanded ? "Open navigation" : "Close navigation");
  primaryNav.classList.toggle("open", !isExpanded);
});

primaryNav.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open navigation");
    primaryNav.classList.remove("open");
  });
});

const revealElements = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("in-view");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  revealElements.forEach((element) => revealObserver.observe(element));
} else {
  revealElements.forEach((element) => element.classList.add("in-view"));
}

const amountButtons = document.querySelectorAll(".amount-option");
const customAmount = document.querySelector("#custom-amount");
const donorAmount = document.querySelector("#donor-amount");
let selectedAmount = 500;

amountButtons.forEach((button) => {
  button.addEventListener("click", () => {
    selectedAmount = Number(button.dataset.amount);
    customAmount.value = "";
    if (donorAmount) donorAmount.value = String(selectedAmount);
    amountButtons.forEach((option) => {
      const selected = option === button;
      option.classList.toggle("selected", selected);
      option.setAttribute("aria-pressed", String(selected));
    });
  });
});

customAmount.addEventListener("input", () => {
  if (customAmount.value) {
    selectedAmount = Number(customAmount.value);
    if (donorAmount) donorAmount.value = customAmount.value;
    amountButtons.forEach((option) => {
      option.classList.remove("selected");
      option.setAttribute("aria-pressed", "false");
    });
  }
});

if (donorAmount) {
  donorAmount.addEventListener("input", () => {
    if (!donorAmount.value || Number(donorAmount.value) <= 0) return;
    selectedAmount = Number(donorAmount.value);
    const matchingButton = Array.from(amountButtons).find((button) => Number(button.dataset.amount) === selectedAmount);
    customAmount.value = matchingButton ? "" : donorAmount.value;
    amountButtons.forEach((button) => {
      const selected = button === matchingButton;
      button.classList.toggle("selected", selected);
      button.setAttribute("aria-pressed", String(selected));
    });
  });
}

let toastTimer;
function showToast(message) {
  const toast = document.querySelector("#toast");
  toast.textContent = message;
  toast.classList.add("visible");
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove("visible"), 4500);
}

document.querySelector("#upi-button").addEventListener("click", () => {
  const amount = customAmount.value ? Number(customAmount.value) : selectedAmount;
  if (!Number.isFinite(amount) || amount <= 0) {
    showToast("Please enter a donation amount greater than zero.");
    customAmount.focus();
    return;
  }
  if (!TRUST_UPI_ID || !TRUST_UPI_ID.includes("@")) {
    showToast("UPI payment is unavailable until Chinni Foundation supplies its verified UPI ID.");
    return;
  }
  const paymentUrl = new URL("upi://pay");
  paymentUrl.searchParams.set("pa", TRUST_UPI_ID);
  paymentUrl.searchParams.set("pn", TRUST_DISPLAY_NAME);
  paymentUrl.searchParams.set("am", amount.toFixed(2));
  paymentUrl.searchParams.set("cu", "INR");
  window.location.href = paymentUrl.toString();
});

function copyText(value, label) {
  const fallbackCopy = () => {
    const temporaryInput = document.createElement("textarea");
    temporaryInput.value = value;
    temporaryInput.setAttribute("readonly", "");
    temporaryInput.style.position = "fixed";
    temporaryInput.style.opacity = "0";
    document.body.appendChild(temporaryInput);
    temporaryInput.select();
    const copied = document.execCommand("copy");
    temporaryInput.remove();
    return copied;
  };

  const copyPromise = Promise.resolve().then(() => {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(value);
    }
    if (!fallbackCopy()) throw new Error("Clipboard copy was not available.");
  });

  copyPromise.then(() => {
    showToast(`${label} copied. Verify the payment details before transferring.`);
  }).catch(() => {
    showToast(`Could not copy ${label.toLowerCase()}. Select and copy it manually.`);
  });
}

const upiIdDisplay = document.querySelector("#upi-id-display");
const upiCopyButton = document.querySelector("[data-copy-upi]");
if (upiIdDisplay && upiCopyButton) {
  const hasVerifiedUpiId = TRUST_UPI_ID && TRUST_UPI_ID.includes("@");
  upiIdDisplay.textContent = hasVerifiedUpiId ? TRUST_UPI_ID : "Not supplied by the Foundation";
  upiCopyButton.disabled = !hasVerifiedUpiId;
  if (hasVerifiedUpiId) {
    upiCopyButton.addEventListener("click", () => copyText(TRUST_UPI_ID, "UPI ID"));
  }
}

document.querySelectorAll("[data-bank-value]").forEach((valueElement) => {
  const field = valueElement.dataset.bankValue;
  const value = TRUST_BANK_DETAILS[field];
  const fieldLabels = {
    accountName: "Account name",
    bankName: "Bank name",
    accountNumber: "Account number",
    ifsc: "IFSC code",
    branch: "Branch"
  };
  valueElement.textContent = value || "Not provided";
  const copyButton = document.querySelector(`[data-copy-bank="${field}"]`);
  if (copyButton) {
    copyButton.disabled = !value;
    if (value) copyButton.addEventListener("click", () => copyText(value, fieldLabels[field]));
  }
});

const qrImage = document.querySelector("#upi-qr-image");
const qrPlaceholder = document.querySelector("#upi-qr-placeholder");
if (qrImage && TRUST_UPI_QR_IMAGE) {
  qrImage.addEventListener("load", () => {
    qrImage.hidden = false;
    if (qrPlaceholder) qrPlaceholder.hidden = true;
  });
  qrImage.addEventListener("error", () => {
    qrImage.hidden = true;
    if (qrPlaceholder) {
      qrPlaceholder.hidden = false;
      qrPlaceholder.querySelector("strong").textContent = "The supplied QR image could not be loaded";
    }
  });
  qrImage.src = TRUST_UPI_QR_IMAGE;
}

const donorForm = document.querySelector("#donor-form");
if (donorForm) {
  donorForm.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!donorForm.reportValidity()) return;
    document.querySelector("#donor-form-status").textContent =
      "Your details were not sent or stored. This page is not connected to a secure donor form. Contact Chinni Foundation through a verified channel; payment confirmation must also be verified by the Foundation.";
  });
}

const volunteerForm = document.querySelector("#volunteer-form");
if (volunteerForm) {
  volunteerForm.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!volunteerForm.reportValidity()) return;

    const formData = new FormData(volunteerForm);
    const subject = encodeURIComponent(`Volunteer enquiry from ${formData.get("name")}`);
    const body = encodeURIComponent(
      `Name: ${formData.get("name")}\nEmail: ${formData.get("email")}\nPhone: ${formData.get("phone") || "Not provided"}\nInterested in: ${formData.get("interest")}`
    );
    const feedback = document.querySelector("#form-feedback");
    feedback.textContent = "Your email app will open with your introduction. Please send it to complete your enquiry.";
    window.location.href = `mailto:chinnifoundation1@gmail.com?subject=${subject}&body=${body}`;
  });
}

const currentYear = document.querySelector("#current-year");
if (currentYear) currentYear.textContent = new Date().getFullYear();
