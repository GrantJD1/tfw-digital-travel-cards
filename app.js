(() => {
  const appTopbar = document.getElementById("app-topbar");
  const topbarUsername = document.getElementById("topbar-username");
  const btnSignOut = document.getElementById("btn-signout");

  const stepLogin = document.getElementById("step-login");
  const stepSetup = document.getElementById("step-setup");
  const stepLetter = document.getElementById("step-letter");
  const loadingOverlay = document.getElementById("loading-overlay");

  function updateRemainingStock(remaining) {
    if (!remaining) return;
    const total = typeof remaining.generationsTotal === "number" ? remaining.generationsTotal : 50;
    const left = typeof remaining.generationsRemaining === "number"
      ? remaining.generationsRemaining
      : Math.min(Math.floor((remaining.travelCards || 0) / 3), remaining.vouchers || 0);
    const pct = total > 0 ? Math.max(0, Math.min(100, (left / total) * 100)) : 0;

    if (genRemainingEl) genRemainingEl.textContent = String(left);
    if (genTotalEl) genTotalEl.textContent = String(total);
    if (genBarFill) genBarFill.style.width = `${pct}%`;

    if (setupStockSub) {
      setupStockSub.textContent = `${remaining.travelCards} travel cards · ${remaining.vouchers} vouchers available`;
    }

    if (btnGenerate) {
      btnGenerate.disabled = left <= 0;
      btnGenerate.textContent = left <= 0 ? "Limit reached (0 remaining)" : "Generate";
    }
  }

  // Step 1: Login
  const loginForm = document.getElementById("login-form");
  const inputUsername = document.getElementById("input-username");
  const inputPassword = document.getElementById("input-password");
  const btnTogglePassword = document.getElementById("btn-toggle-password");
  const loginError = document.getElementById("login-error");
  const btnLoginSubmit = document.getElementById("btn-login-submit");

  // Step 2: Setup
  const setupForm = document.getElementById("setup-form");
  const setupStockSub = document.getElementById("setup-stock-sub");
  const genRemainingEl = document.getElementById("gen-remaining");
  const genTotalEl = document.getElementById("gen-total");
  const genBarFill = document.getElementById("gen-bar-fill");
  const btnGenerate = document.getElementById("btn-generate");
  const inputRecipientName = document.getElementById("input-recipient-name");
  const setupError = document.getElementById("setup-error");
  const btnToggleAll = document.getElementById("btn-toggle-all");

  const checkboxes = {
    card1: document.getElementById("chk-card1"),
    card2: document.getElementById("chk-card2"),
    card3: document.getElementById("chk-card3"),
    voucher: document.getElementById("chk-voucher"),
  };

  // Loading
  const loadingStatus = document.getElementById("loading-status");

  // Step 3: Letter
  const btnBackSetup = document.getElementById("btn-back-setup");
  const btnPrintLetter = document.getElementById("btn-print-letter");
  const resultRecipientLabel = document.getElementById("result-recipient-label");
  const resultAllocationLabel = document.getElementById("result-allocation-label");

  const letterNameNodes = document.querySelectorAll("[data-letter-name]");
  const pinValueNodes = {
    card1: document.getElementById("pin-card1"),
    card2: document.getElementById("pin-card2"),
    card3: document.getElementById("pin-card3"),
    voucher: document.getElementById("pin-voucher"),
  };
  const slotElements = {
    card1: [document.getElementById("front-card1"), document.getElementById("back-card1")],
    card2: [document.getElementById("front-card2"), document.getElementById("back-card2")],
    card3: [document.getElementById("front-card3"), document.getElementById("back-card3")],
    voucher: [document.getElementById("front-voucher"), document.getElementById("back-voucher")],
  };

  let currentAllocation = null;
  let loadingTimer = null;

  function setStep(step) {
    appTopbar.classList.toggle("is-hidden", step === 1);
    stepLogin.classList.toggle("is-hidden", step !== 1);
    stepSetup.classList.toggle("is-hidden", step !== 2);
    stepLetter.classList.toggle("is-hidden", step !== 3);
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  function showError(el, msg) {
    el.textContent = msg;
    el.classList.remove("is-hidden");
  }

  function clearError(el) {
    el.classList.add("is-hidden");
  }

  function updateRemainingStock(remaining) {
    if (!remaining) return;
    const total = typeof remaining.generationsTotal === "number" ? remaining.generationsTotal : 50;
    const left = typeof remaining.generationsRemaining === "number"
      ? remaining.generationsRemaining
      : Math.min(Math.floor((remaining.travelCards || 0) / 3), remaining.vouchers || 0);
    const pct = total > 0 ? Math.max(0, Math.min(100, (left / total) * 100)) : 0;

    if (genRemainingEl) genRemainingEl.textContent = String(left);
    if (genTotalEl) genTotalEl.textContent = String(total);
    if (genBarFill) genBarFill.style.width = `${pct}%`;

    if (setupStockSub) {
      setupStockSub.textContent = `${remaining.travelCards} travel cards · ${remaining.vouchers} vouchers available`;
    }

    if (btnGenerate) {
      btnGenerate.disabled = left <= 0;
      btnGenerate.textContent = left <= 0 ? "Limit reached (0 remaining)" : "Generate";
    }
  }

  // Step 1: Login
  btnTogglePassword.addEventListener("click", () => {
    const showing = inputPassword.type === "text";
    inputPassword.type = showing ? "password" : "text";
    btnTogglePassword.setAttribute("aria-label", showing ? "Show password" : "Hide password");
  });

  loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    clearError(loginError);

    const username = inputUsername.value.trim();
    const password = inputPassword.value;
    if (!username || !password) {
      showError(loginError, "Enter both username and password.");
      return;
    }

    btnLoginSubmit.disabled = true;
    btnLoginSubmit.textContent = "Signing in…";

    try {
      const res = await TfwApi.login(username, password);
      topbarUsername.textContent = (res.user && res.user.displayName) || username;
      updateRemainingStock(res.remaining);
      setStep(2);
      inputRecipientName.focus();
    } catch (err) {
      showError(loginError, err.message || "Unable to sign in.");
    } finally {
      btnLoginSubmit.disabled = false;
      btnLoginSubmit.textContent = "Log in";
    }
  });

  btnSignOut.addEventListener("click", () => {
    TfwApi.logout();
    currentAllocation = null;
    inputPassword.value = "";
    setStep(1);
    inputUsername.focus();
  });

  // Step 2: Setup
  function updateCheckboxUI() {
    const allChecked = Object.values(checkboxes).every((cb) => cb.checked);
    Object.values(checkboxes).forEach((cb) => {
      const row = cb.closest(".check-row");
      if (row) row.classList.toggle("is-checked", cb.checked);
    });
    btnToggleAll.textContent = allChecked ? "Clear all" : "Select all";
  }

  Object.values(checkboxes).forEach((cb) => {
    cb.addEventListener("change", () => {
      clearError(setupError);
      updateCheckboxUI();
    });
  });

  inputRecipientName.addEventListener("input", () => clearError(setupError));

  btnToggleAll.addEventListener("click", () => {
    const allChecked = Object.values(checkboxes).every((cb) => cb.checked);
    Object.values(checkboxes).forEach((cb) => { cb.checked = !allChecked; });
    clearError(setupError);
    updateCheckboxUI();
  });

  function showLoading(name) {
    const stages = [`Pulling PINs for ${name}…`, "Preparing letter…"];
    loadingStatus.textContent = stages[0];
    loadingOverlay.classList.remove("is-hidden");
    clearInterval(loadingTimer);
    loadingTimer = setTimeout(() => {
      loadingStatus.textContent = stages[1];
    }, 900);
  }

  function hideLoading() {
    clearTimeout(loadingTimer);
    loadingOverlay.classList.add("is-hidden");
  }

  function populateLetter(allocation) {
    const { recipientName, pins } = allocation;
    letterNameNodes.forEach((el) => { el.textContent = recipientName; });

    let activeCount = 0;
    ["card1", "card2", "card3", "voucher"].forEach((key) => {
      const pin = pins[key];
      const hasPin = Boolean(pin);
      if (hasPin) {
        activeCount += 1;
        pinValueNodes[key].textContent = pin;
      } else {
        pinValueNodes[key].textContent = "";
      }
      slotElements[key].forEach((el) => {
        if (el) el.classList.toggle("card-slot--hidden", !hasPin);
      });
    });

    resultRecipientLabel.textContent = recipientName;
    resultAllocationLabel.textContent = `${activeCount} item${activeCount === 1 ? "" : "s"}`;
  }

  setupForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    clearError(setupError);

    const recipientName = inputRecipientName.value.trim();
    const requested = {
      card1: checkboxes.card1.checked,
      card2: checkboxes.card2.checked,
      card3: checkboxes.card3.checked,
      voucher: checkboxes.voucher.checked,
    };

    if (!recipientName) {
      showError(setupError, "Enter a recipient name.");
      inputRecipientName.focus();
      return;
    }

    if (!Object.values(requested).some(Boolean)) {
      showError(setupError, "Select at least one card or voucher.");
      return;
    }

    showLoading(recipientName);

    try {
      const allocation = await TfwApi.allocatePins(recipientName, requested);
      currentAllocation = allocation;
      updateRemainingStock(allocation.remaining);
      populateLetter(allocation);
      hideLoading();
      setStep(3);
    } catch (err) {
      hideLoading();
      const msg = err.message || "Failed to generate digital cards.";
      if (/session expired/i.test(msg)) {
        TfwApi.logout();
        setStep(1);
        showError(loginError, msg);
      } else {
        showError(setupError, msg);
      }
    }
  });

  // Step 3: Letter Actions
  btnBackSetup.addEventListener("click", () => setStep(2));
  btnPrintLetter.addEventListener("click", () => window.print());

  updateCheckboxUI();
  setStep(1);
})();
