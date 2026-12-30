/**
 * TfW Digital Travel Cards — Google Sheets (Apps Script) Backend Adapter
 * ============================================================================
 * Connects the static GitHub Pages frontend to your Google Sheet via a
 * deployed Google Apps Script Web App (`apps-script/Code.gs`).
 *
 * After deploying apps-script/Code.gs as a Web App ("Execute as: Me",
 * "Who has access: Anyone"), paste the resulting /exec URL below.
 */

const TfwApi = (() => {
  const CONFIG = {
    // Paste your deployed Google Apps Script Web App URL here:
    APPS_SCRIPT_URL: "",
    MIN_LOADING_MS: 1650,
  };

  let authToken = null;

  function sleep(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  async function postToSheets(payload) {
    if (!CONFIG.APPS_SCRIPT_URL) {
      throw new Error(
        "Google Sheets backend URL is not configured yet. Deploy apps-script/Code.gs as a Web App and paste the URL into APPS_SCRIPT_URL in api.js."
      );
    }

    // Use text/plain so browsers skip CORS preflight against script.google.com
    const res = await fetch(CONFIG.APPS_SCRIPT_URL, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(payload),
      redirect: "follow",
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.ok) {
      throw new Error(data.message || "Request to Google Sheets backend failed.");
    }
    return data;
  }

  async function login(username, password) {
    const cleanUser = username.trim();
    if (!cleanUser || !password) {
      throw new Error("Enter both username and password.");
    }
    const data = await postToSheets({
      action: "login",
      username: cleanUser,
      password,
    });
    authToken = data.token || null;
    return data;
  }

  async function allocatePins(recipientName, requested) {
    const startedAt = Date.now();
    const data = await postToSheets({
      action: "allocate",
      token: authToken,
      recipientName: recipientName.trim(),
      requested,
    });

    const elapsed = Date.now() - startedAt;
    if (elapsed < CONFIG.MIN_LOADING_MS) {
      await sleep(CONFIG.MIN_LOADING_MS - elapsed);
    }
    return data;
  }

  function logout() {
    authToken = null;
  }

  return {
    CONFIG,
    login,
    allocatePins,
    logout,
  };
})();
