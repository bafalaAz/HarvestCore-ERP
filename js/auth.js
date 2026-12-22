/* FoodFlow ERP — Authentication, Username/Password Verification & Test Directory */

window.FoodFlowAuth = (function () {
  // Deterministic lightweight password digest (works consistently across file://, foodflow://, http://, https://)
  function digestPassword(str) {
    let h1 = 0xdeadbeef ^ str.length;
    let h2 = 0x41c6ce57 ^ str.length;
    for (let i = 0; i < str.length; i++) {
      const ch = str.charCodeAt(i);
      h1 = Math.imul(h1 ^ ch, 2654435761);
      h2 = Math.imul(h2 ^ ch, 1597334677);
    }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(16);
  }

  function authenticate(identifier, password) {
    const cleanId = (identifier || "").trim().toLowerCase();
    const cleanPw = (password || "").trim();
    if (!cleanId || !cleanPw) {
      return { ok: false, error: "Please enter both your username (or Employee ID) and password." };
    }
    const users = window.FoodFlowStore.getState().users;
    const found = users.find((u) => {
      return (
        u.username.toLowerCase() === cleanId ||
        u.email.toLowerCase() === cleanId ||
        u.employeeId.toLowerCase() === cleanId ||
        u.name.toLowerCase() === cleanId
      );
    });
    if (!found) {
      return { ok: false, error: `No account found matching "${identifier.trim()}". Use the Team Directory below to view test accounts.` };
    }
    if (digestPassword(cleanPw) !== digestPassword(found.password)) {
      return { ok: false, error: "Incorrect password for this account. Please double-check and try again." };
    }
    return { ok: true, user: found };
  }

  function renderLoginScreen(onSuccess) {
    const root = document.getElementById("app-root");
    const state = window.FoodFlowStore.getState();
    const users = state.users;
    const t = window.FoodFlowUI.t;

    const groupedRoles = [
      { label: "Executive & Management", roles: ["Manager", "Supervisor", "Leader"] },
      { label: "Production Floor Workers", roles: ["Worker"] }
    ];

    root.innerHTML = `
      <div class="login-screen" id="login-screen">
        <div class="login-card" id="login-card">
          <!-- Left Factory Hero Panel (exact match to Screen 1) -->
          <div class="login-hero">
            <img class="login-hero-img" src="assets/images/hero-bottling.jpg" alt="HarvestCore ERP Manufacturing Bottling Line" />
            <div class="login-hero-overlay"></div>

            <div class="login-brand">
              ${window.FoodFlowUI.brandSvg(34)}
              <div class="login-brand-name">
                <strong>HARVESTCORE</strong>
                <span>ERP</span>
              </div>
            </div>

            <div class="login-hero-copy">
              <h2>${t("heroTitle")}</h2>
              <p>${t("heroSub")}</p>
            </div>
          </div>

          <!-- Right Authentication Form Panel -->
          <div class="login-form-pane">
            <div class="login-top-bar">
              <div class="lang-pill">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>
                <select id="login-lang-select" aria-label="Language">
                  <option value="en" ${state.language === "en" ? "selected" : ""}>English</option>
                  <option value="es" ${state.language === "es" ? "selected" : ""}>Español</option>
                  <option value="fr" ${state.language === "fr" ? "selected" : ""}>Français</option>
                </select>
              </div>
            </div>

            <div class="login-form-body">
              <h1 class="login-heading">${t("welcomeBack")}</h1>
              <p class="login-sub">${t("signInSub")}</p>

              <div id="login-error-slot"></div>

              <form id="login-form" autocomplete="on">
                <div class="login-field">
                  <span class="login-field-icon">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
                  </span>
                  <input
                    id="login-username"
                    type="text"
                    name="username"
                    placeholder="${t("emailOrEmp")}"
                    autocomplete="username"
                    required
                  />
                </div>

                <div class="login-field">
                  <span class="login-field-icon">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
                  </span>
                  <input
                    id="login-password"
                    type="password"
                    name="password"
                    placeholder="${t("passwordPlaceholder")}"
                    autocomplete="current-password"
                    required
                  />
                  <button type="button" class="pw-toggle-btn" id="toggle-pw-btn" aria-label="Toggle password visibility">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>
                  </button>
                </div>

                <div class="login-meta-row">
                  <label class="login-checkbox">
                    <input type="checkbox" id="login-remember" checked />
                    <span>${t("rememberMe")}</span>
                  </label>
                  <button type="button" class="login-link-btn" id="forgot-pw-btn">${t("forgotPw")}</button>
                </div>

                <button type="submit" class="login-submit-btn btn-tactile" id="login-submit-btn">
                  <span>${t("signIn")}</span>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>
                </button>
              </form>

              <div class="login-divider"><span>or</span></div>

              <button type="button" class="login-ad-btn btn-tactile" id="toggle-directory-btn">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/></svg>
                <span>Login with Active Directory · Team Directory (9 Accounts)</span>
              </button>

              <!-- Interactive Role-Grouped Test Accounts Directory -->
              <div class="test-directory-drawer" id="test-directory-drawer">
                <div class="test-directory-header">
                  <span>Click any test account to fill credentials</span>
                  <span style="color:var(--ff-forest-700);">9 Active Users</span>
                </div>
                <div class="test-account-grid">
                  ${groupedRoles
                    .map((grp) => {
                      const members = users.filter((u) => grp.roles.includes(u.role));
                      return `
                        <div style="font-size:10.5px;font-weight:800;text-transform:uppercase;letter-spacing:0.06em;color:var(--ff-text-muted);padding:4px 4px 2px;">${grp.label}</div>
                        ${members
                          .map(
                            (u) => `
                          <button type="button" class="test-account-item" data-fill-user="${u.username}" data-fill-pass="${u.password}">
                            <div class="test-account-left">
                              <span class="avatar-circle avatar-sm" style="background:${u.avatarBg}">${u.initials}</span>
                              <div style="min-width:0;">
                                <span class="test-account-name">${u.name}</span>
                                <span class="test-account-creds">${u.username} · ${u.password}</span>
                              </div>
                            </div>
                            <span class="role-pill role-${u.role.toLowerCase()}">${u.role}</span>
                          </button>
                        `
                          )
                          .join("")}
                      `;
                    })
                    .join("")}
                </div>
              </div>
            </div>

            <div class="login-footer">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/></svg>
              <span>Secure &amp; Encrypted</span>
              <span>|</span>
              <span>v1.0.0</span>
            </div>

            <svg class="login-leaf-watermark" viewBox="0 0 120 120" fill="currentColor">
              <path d="M60 112 C60 66, 36 42, 10 34 C12 68, 30 98, 60 112 Z"/>
              <path d="M60 112 C60 60, 88 32, 114 20 C112 64, 92 98, 60 112 Z"/>
            </svg>
          </div>
        </div>
      </div>
    `;

    // Event bindings
    const form = document.getElementById("login-form");
    const usernameInput = document.getElementById("login-username");
    const passwordInput = document.getElementById("login-password");
    const rememberBox = document.getElementById("login-remember");
    const errorSlot = document.getElementById("login-error-slot");
    const submitBtn = document.getElementById("login-submit-btn");
    const drawer = document.getElementById("test-directory-drawer");

    document.getElementById("login-lang-select").addEventListener("change", (e) => {
      window.FoodFlowStore.setLanguage(e.target.value);
      renderLoginScreen(onSuccess);
    });

    document.getElementById("toggle-pw-btn").addEventListener("click", () => {
      const isPw = passwordInput.type === "password";
      passwordInput.type = isPw ? "text" : "password";
    });

    document.getElementById("toggle-directory-btn").addEventListener("click", () => {
      drawer.classList.toggle("open");
    });

    drawer.querySelectorAll("[data-fill-user]").forEach((btn) => {
      btn.addEventListener("click", () => {
        usernameInput.value = btn.dataset.fillUser;
        passwordInput.value = btn.dataset.fillPass;
        errorSlot.innerHTML = "";
        usernameInput.focus();
        window.FoodFlowUI.toast("Credentials Filled", `Ready to sign in as ${btn.dataset.fillUser}. Click Sign In to connect.`, "info");
      });
    });

    document.getElementById("forgot-pw-btn").addEventListener("click", () => {
      window.FoodFlowUI.openModal({
        title: "Password Recovery Request",
        body: `
          <p style="margin:0 0 14px;color:var(--ff-text-secondary);">Enter your HarvestCore Employee ID or username. An encrypted reset token will be routed to Plant Manager <strong>Jamil Walai</strong> or Supervisor <strong>Mary Luong</strong>.</p>
          <div class="field-group">
            <label class="field-label">Username or Employee ID</label>
            <input class="ff-input" id="reset-id-input" placeholder="e.g., alondra.ochoa or EMP-101" />
          </div>
        `,
        confirmLabel: "Send Reset Request",
        onConfirm: () => {
          const val = document.getElementById("reset-id-input")?.value.trim();
          window.FoodFlowUI.toast("Reset Ticket Sent", `Support ticket queued for ${val || "your account"}. Default test passwords are visible in the Active Directory panel.`, "success");
          return true;
        }
      });
    });

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      errorSlot.innerHTML = "";
      const res = authenticate(usernameInput.value, passwordInput.value);
      if (!res.ok) {
        errorSlot.innerHTML = `
          <div class="login-error-banner shake-error">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
            <span>${res.error}</span>
          </div>
        `;
        return;
      }

      submitBtn.disabled = true;
      submitBtn.innerHTML = `
        <svg class="spin-once" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>
        <span>Connecting as ${res.user.name}...</span>
      `;

      setTimeout(() => {
        const screen = document.getElementById("login-screen");
        if (screen) screen.classList.add("exiting");
        setTimeout(() => {
          window.FoodFlowStore.setSession(res.user, rememberBox.checked);
          window.FoodFlowStore.addAudit(`Signed in (${res.user.role} · ${res.user.username})`);
          onSuccess(res.user);
        }, 310);
      }, 380);
    });
  }

  return {
    authenticate,
    renderLoginScreen
  };
})();
