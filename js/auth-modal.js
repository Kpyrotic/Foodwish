// <!-- ========== IDF-GEM - 19-12-26-07 ========= -->
// <!-- ========== IDF-GEM - 19-12-26-12 ========= -->
// <!-- ========== IDF-GEM - 20-12-26-16 ========= -->
(function () {
  const USERS_KEY = "foodwise_blog_users_v1";
  const SESSION_KEY = "foodwise_blog_session_v1";

  const ADMIN_ACCOUNT = {
    name: "Admin",
    email: "admin@foodwise.local",
    passwordHash: "admin123",
    role: "admin"
  };

  let authMode = "login";
  let onAuthSuccessCallback = null;
  let authModalInstance = null;
  let accountModalInstance = null;
  let slotObserver = null;

  // <!-- ========== IDF-GEM - 19-12-26-14 ========= -->
  let generatedResetCode = "";
  let generatedResetEmail = "";
  let currentCaptcha = "";
  // <!-- ========== IDF-GEM - 19-12-26-14 ========= -->

  function loadUsers() {
    try {
      const raw = localStorage.getItem(USERS_KEY);
      const list = raw ? JSON.parse(raw) : [];
      const users = Array.isArray(list) ? list : [];
      if (!users.some((u) => String(u.email || "").toLowerCase() === ADMIN_ACCOUNT.email)) {
        users.unshift(ADMIN_ACCOUNT);
      }
      return users;
    } catch {
      return [ADMIN_ACCOUNT];
    }
  }

  function saveUsers(users) {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  }

  function getSession() {
    try {
      const raw = localStorage.getItem(SESSION_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  function setSession(user) {
    if (!user) {
      localStorage.removeItem(SESSION_KEY);
    } else {
      localStorage.setItem(SESSION_KEY, JSON.stringify({
        name: user.name,
        email: String(user.email || "").toLowerCase(),
        role: user.role || "user"
      }));
    }
    window.dispatchEvent(new CustomEvent("foodwise:auth-change", { detail: getSession() }));
  }

  function getFirstName(fullName) {
    const clean = String(fullName || "User").trim();
    return clean.split(/\s+/)[0] || "User";
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function ensureModalsDOM() {
    if (!document.getElementById("authModal")) {
      const authWrap = document.createElement("div");
      authWrap.innerHTML = `
        <div class="modal fade" id="authModal" tabindex="-1" aria-labelledby="authModalLabel" aria-hidden="true">
          <div class="modal-dialog modal-dialog-centered">
            <div class="modal-content glass-modal glass-auth-modal">
              <div class="modal-header border-0 pb-0">
                <div>
                  <span class="eyebrow"><span class="eyebrow-dot"></span> AUTHOR ACCESS</span>
                  <h5 class="modal-title fw-bold mt-2" id="authModalLabel">Sign in to write posts</h5>
                </div>
                <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
              </div>

              <div class="modal-body pt-3">
                <div id="auth-main-view">
                  <div class="auth-tabs mb-3" role="tablist">
                    <button type="button" class="auth-tab active" data-mode="login" id="tab-login">Sign in</button>
                    <button type="button" class="auth-tab" data-mode="signup" id="tab-signup">Create account</button>
                  </div>

                  <form id="auth-form">
                    <div class="mb-3 d-none" id="auth-name-group">
                      <label class="form-label" for="auth-name">Full name</label>
                      <input class="form-control" id="auth-name" placeholder="Your name">
                    </div>
                    <div class="mb-3">
                      <label class="form-label" for="auth-email">Email address</label>
                      <input class="form-control" id="auth-email" type="email" required placeholder="you@example.com">
                    </div>
                    <div class="mb-3">
                      <label class="form-label" for="auth-password">Password</label>
                      <div class="password-field-wrap">
                        <input class="form-control" id="auth-password" type="password" required minlength="6"
                          placeholder="********">
                        <button type="button" class="password-toggle-btn" id="toggle-auth-password" aria-label="Show password"
                          aria-pressed="false">
                          <i class="bi bi-eye" id="toggle-auth-password-icon"></i>
                        </button>
                      </div>
                    </div>

                    <!-- ========== IDF-GEM - 19-12-26-14 ========= -->
                    <div class="d-flex justify-content-end mb-2">
                      <button type="button" class="btn-link-inline small" id="open-forgot-btn">Forgot password?</button>
                    </div>
                    <!-- ========== IDF-GEM - 19-12-26-14 ========= -->

                    <div class="auth-error d-none" id="auth-error"></div>
                    <button type="submit" class="btn btn-teal w-100 mt-2" id="auth-submit-btn">Sign in</button>
                  </form>
                </div>

                <!-- ========== IDF-GEM - 20-12-26-17 ========= -->
                <!-- Forgot Password View (2-Step) -->
                <div id="auth-reset-view" class="d-none">
                  <button type="button" class="btn-link-inline mb-3" id="back-to-auth-btn">
                    <i class="bi bi-arrow-left"></i> Back to Sign in
                  </button>

                  <!-- Step 1: Email + Verification Code + CAPTCHA -->
                  <form id="forgot-verify-form">
                    <div class="mb-3">
                      <label class="form-label" for="reset-email">Email address</label>
                      <div class="d-flex gap-2">
                        <input class="form-control" id="reset-email" type="email" required placeholder="you@example.com">
                        <button type="button" class="btn btn-outline-navy btn-sm flex-shrink-0" id="send-reset-code-btn">
                          Send code
                        </button>
                      </div>
                      <div class="small muted-text mt-1 d-none" id="reset-code-hint"></div>
                    </div>

                    <div class="mb-3">
                      <label class="form-label" for="reset-verify-code">Verification code</label>
                      <input class="form-control" id="reset-verify-code" inputmode="numeric" maxlength="6" required
                        placeholder="6-digit code from email">
                    </div>

                    <div class="mb-3">
                      <label class="form-label" for="reset-captcha-input">CAPTCHA verification</label>
                      <div class="d-flex align-items-center gap-2 mb-2">
                        <div class="captcha-box" id="reset-captcha-display" aria-live="polite">AB12CD</div>
                        <button type="button" class="btn btn-outline-navy btn-sm" id="refresh-captcha-btn"
                          aria-label="Refresh CAPTCHA">
                          <i class="bi bi-arrow-clockwise"></i>
                        </button>
                      </div>
                      <input class="form-control" id="reset-captcha-input" maxlength="6" required
                        placeholder="Enter the code shown above">
                    </div>

                    <div class="auth-error d-none" id="reset-verify-error"></div>
                    <button type="submit" class="btn btn-teal w-100 mt-2">Verify code</button>
                  </form>

                  <!-- Step 2: New Password + Confirm Password -->
                  <form id="forgot-password-form" class="d-none">
                    <div class="auth-success mb-3">
                      <i class="bi bi-check-circle-fill"></i> Code &amp; CAPTCHA verified. Set your new password below.
                    </div>

                    <div class="mb-3">
                      <label class="form-label" for="reset-new-password">New password</label>
                      <div class="password-field-wrap">
                        <input class="form-control" id="reset-new-password" type="password" required minlength="6"
                          placeholder="At least 6 characters">
                        <button type="button" class="password-toggle-btn" id="toggle-reset-password"
                          aria-label="Show password" aria-pressed="false">
                          <i class="bi bi-eye" id="toggle-reset-password-icon"></i>
                        </button>
                      </div>
                    </div>

                    <div class="mb-3">
                      <label class="form-label" for="reset-confirm-password">Confirm password</label>
                      <div class="password-field-wrap">
                        <input class="form-control" id="reset-confirm-password" type="password" required minlength="6"
                          placeholder="Re-enter new password">
                        <button type="button" class="password-toggle-btn" id="toggle-reset-confirm-password"
                          aria-label="Show password" aria-pressed="false">
                          <i class="bi bi-eye" id="toggle-reset-confirm-password-icon"></i>
                        </button>
                      </div>
                    </div>

                    <div class="auth-error d-none" id="reset-error"></div>
                    <div class="auth-success d-none" id="reset-success"></div>
                    <button type="submit" class="btn btn-teal w-100 mt-2">Reset password</button>
                  </form>
                </div>
                <!-- ========== IDF-GEM - 20-12-26-17 ========= -->
              </div>
            </div>
          </div>
        </div>
      `;
      document.body.appendChild(authWrap.firstElementChild);
    }

    if (!document.getElementById("accountMenuModal")) {
      const accountWrap = document.createElement("div");
      accountWrap.innerHTML = `
        <div class="modal fade" id="accountMenuModal" tabindex="-1" aria-labelledby="accountMenuLabel" aria-hidden="true">
          <div class="modal-dialog modal-dialog-centered modal-sm">
            <div class="modal-content glass-modal glass-auth-modal">
              <div class="modal-header border-0 pb-2">
                <div class="d-flex align-items-center gap-2">
                  <span class="account-avatar-dot" id="account-avatar-initial">U</span>
                  <div>
                    <h6 class="modal-title fw-bold mb-0" id="accountMenuLabel">User</h6>
                    <small class="muted-text" id="account-role-label">Member</small>
                  </div>
                </div>
                <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
              </div>
              <div class="modal-body pt-1">
                <div class="account-menu-list" id="account-menu-view">
                  <button type="button" class="account-menu-item" id="acct-open-profile">
                    <i class="bi bi-person-circle"></i>
                    <span>Profile</span>
                    <i class="bi bi-chevron-right ms-auto"></i>
                  </button>
                  <button type="button" class="account-menu-item" id="acct-open-settings">
                    <i class="bi bi-gear"></i>
                    <span>Settings</span>
                    <i class="bi bi-chevron-right ms-auto"></i>
                  </button>
                  <hr class="my-2 opacity-25">
                  <button type="button" class="account-menu-item account-menu-danger" id="acct-signout-btn">
                    <i class="bi bi-box-arrow-right"></i>
                    <span>Sign out</span>
                  </button>
                </div>

                <!-- Profile View -->
                <div class="d-none" id="account-profile-view">
                  <button type="button" class="btn-link-inline mb-3" data-back-to-menu="1">
                    <i class="bi bi-arrow-left"></i> Back
                  </button>
                  <div class="account-info-box">
                    <div class="small muted-text">Name</div>
                    <div class="fw-bold mb-2" id="profile-name-val"></div>
                    <div class="small muted-text">Email</div>
                    <div class="fw-semibold mb-2" id="profile-email-val"></div>
                    <div class="small muted-text">Role</div>
                    <span class="badge-type" id="profile-role-val"></span>
                  </div>
                </div>

                <!-- Settings View -->
                <div class="d-none" id="account-settings-view">
                  <button type="button" class="btn-link-inline mb-3" data-back-to-menu="1">
                    <i class="bi bi-arrow-left"></i> Back
                  </button>
                  <form id="account-settings-form">
                    <div class="mb-3">
                      <label class="form-label" for="settings-display-name">Display name</label>
                      <input class="form-control" id="settings-display-name" required>
                    </div>
                    <div class="auth-error d-none mb-2" id="settings-status"></div>
                    <button type="submit" class="btn btn-teal btn-sm w-100">Save changes</button>
                  </form>
                </div>
              </div>
            </div>
          </div>
        </div>
      `;
      document.body.appendChild(accountWrap.firstElementChild);
    }
  }

  function showAccountView(view) {
    document.getElementById("account-menu-view").classList.toggle("d-none", view !== "menu");
    document.getElementById("account-profile-view").classList.toggle("d-none", view !== "profile");
    document.getElementById("account-settings-view").classList.toggle("d-none", view !== "settings");
  }

  function setMode(mode) {
    authMode = mode;
    const isSignup = mode === "signup";
    document.getElementById("tab-login").classList.toggle("active", !isSignup);
    document.getElementById("tab-signup").classList.toggle("active", isSignup);
    document.getElementById("auth-name-group").classList.toggle("d-none", !isSignup);
    document.getElementById("auth-name").required = isSignup;
    document.getElementById("authModalLabel").textContent = isSignup ? "Create your account" : "Sign in to write posts";
    document.getElementById("auth-submit-btn").textContent = isSignup ? "Create account & continue" : "Sign in";
    const errorBox = document.getElementById("auth-error");
    errorBox.classList.add("d-none");
    errorBox.textContent = "";
  }

  function setPasswordVisibility(inputId, iconId, btnId, reveal) {
    const input = document.getElementById(inputId);
    const icon = document.getElementById(iconId);
    const btn = document.getElementById(btnId);
    if (!input || !icon || !btn) return;
    input.type = reveal ? "text" : "password";
    icon.className = reveal ? "bi bi-eye-slash" : "bi bi-eye";
    btn.setAttribute("aria-label", reveal ? "Hide password" : "Show password");
    btn.setAttribute("aria-pressed", String(reveal));
  }

  function resetPasswordVisibility() {
    setPasswordVisibility("auth-password", "toggle-auth-password-icon", "toggle-auth-password", false);
    setPasswordVisibility("reset-new-password", "toggle-reset-password-icon", "toggle-reset-password", false);
    setPasswordVisibility("reset-confirm-password", "toggle-reset-confirm-password-icon", "toggle-reset-confirm-password", false);
  }

  function openAccountModal() {
    const session = getSession();
    if (!session) return openModal({ mode: "signup" });

    ensureModalsDOM();
    bindEvents();

    const firstName = getFirstName(session.name);
    document.getElementById("account-avatar-initial").textContent = firstName.charAt(0).toUpperCase();
    document.getElementById("accountMenuLabel").textContent = firstName;
    document.getElementById("account-role-label").textContent = session.role === "admin" ? "Admin" : "Member";

    document.getElementById("profile-name-val").textContent = session.name;
    document.getElementById("profile-email-val").textContent = session.email;
    document.getElementById("profile-role-val").textContent = session.role === "admin" ? "Admin" : "Author";
    document.getElementById("settings-display-name").value = session.name;
    document.getElementById("settings-status").classList.add("d-none");

    showAccountView("menu");
    accountModalInstance.show();
  }

  // <!-- ========== IDF-GEM - 19-12-26-14 ========= -->
  function makeCaptcha() {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    let out = "";
    for (let i = 0; i < 6; i++) {
      out += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    currentCaptcha = out;
    const box = document.getElementById("reset-captcha-display");
    if (box) box.textContent = out;
  }

  // <!-- ========== IDF-GEM - 20-12-26-17 ========= -->
  function showResetStep(step) {
    const verifyForm = document.getElementById("forgot-verify-form");
    const passwordForm = document.getElementById("forgot-password-form");
    if (!verifyForm || !passwordForm) return;
    verifyForm.classList.toggle("d-none", step !== 1);
    passwordForm.classList.toggle("d-none", step !== 2);
    if (step === 2) {
      document.getElementById("reset-new-password")?.focus();
    }
  }

  function showForgotView(show) {
    document.getElementById("auth-main-view").classList.toggle("d-none", show);
    document.getElementById("auth-reset-view").classList.toggle("d-none", !show);
    document.getElementById("authModalLabel").textContent = show
      ? "Reset your password"
      : authMode === "signup"
        ? "Create your account"
        : "Sign in to write posts";

    if (show) {
      makeCaptcha();
      showResetStep(1);
      document.getElementById("reset-verify-error").classList.add("d-none");
      document.getElementById("reset-error").classList.add("d-none");
      document.getElementById("reset-success").classList.add("d-none");
      document.getElementById("reset-code-hint").classList.add("d-none");
    }
  }

  function checkAndAdvanceResetStep(showErrors) {
    const email = document.getElementById("reset-email").value.trim().toLowerCase();
    const code = document.getElementById("reset-verify-code").value.trim();
    const captcha = document.getElementById("reset-captcha-input").value.trim().toUpperCase();
    const errorBox = document.getElementById("reset-verify-error");

    const codeMatches = Boolean(generatedResetCode) && email === generatedResetEmail && code === generatedResetCode;
    const captchaMatches = Boolean(currentCaptcha) && captcha === currentCaptcha;

    if (codeMatches && captchaMatches) {
      errorBox.classList.add("d-none");
      showResetStep(2);
      return true;
    }

    if (showErrors) {
      if (!codeMatches) {
        errorBox.textContent = "Invalid verification code. Please click Send code and enter the 6-digit code.";
      } else {
        errorBox.textContent = "CAPTCHA code does not match. Please try again.";
        makeCaptcha();
      }
      errorBox.classList.remove("d-none");
    }
    return false;
  }

  function bindEvents() {
    if (!window.bootstrap || !window.bootstrap.Modal) return;

    const authEl = document.getElementById("authModal");
    if (authEl && authEl.dataset.bound !== "1") {
      authEl.dataset.bound = "1";
      authModalInstance = bootstrap.Modal.getOrCreateInstance(authEl);

      document.getElementById("open-forgot-btn").addEventListener("click", () => {
        const typedEmail = document.getElementById("auth-email").value.trim();
        if (typedEmail) document.getElementById("reset-email").value = typedEmail;
        showForgotView(true);
      });

      document.getElementById("back-to-auth-btn").addEventListener("click", () => {
        showForgotView(false);
      });

      document.getElementById("refresh-captcha-btn").addEventListener("click", makeCaptcha);

      document.getElementById("toggle-reset-password").addEventListener("click", () => {
        const input = document.getElementById("reset-new-password");
        setPasswordVisibility(
          "reset-new-password",
          "toggle-reset-password-icon",
          "toggle-reset-password",
          input.type === "password"
        );
      });

      document.getElementById("toggle-reset-confirm-password").addEventListener("click", () => {
        const input = document.getElementById("reset-confirm-password");
        setPasswordVisibility(
          "reset-confirm-password",
          "toggle-reset-confirm-password-icon",
          "toggle-reset-confirm-password",
          input.type === "password"
        );
      });

      document.getElementById("send-reset-code-btn").addEventListener("click", () => {
        const emailInput = document.getElementById("reset-email");
        if (!emailInput.checkValidity()) {
          emailInput.reportValidity();
          return;
        }
        const email = emailInput.value.trim().toLowerCase();
        const errorBox = document.getElementById("reset-verify-error");
        const hintBox = document.getElementById("reset-code-hint");
        errorBox.classList.add("d-none");

        const user = loadUsers().find((u) => String(u.email || "").toLowerCase() === email);
        if (!user) {
          errorBox.textContent = "No account found for this email address.";
          errorBox.classList.remove("d-none");
          return;
        }

        generatedResetCode = String(Math.floor(100000 + Math.random() * 900000));
        generatedResetEmail = email;
        hintBox.innerHTML = `Demo mode (no mail server): your verification code is <strong>${generatedResetCode}</strong>`;
        hintBox.classList.remove("d-none");
      });

      ["reset-verify-code", "reset-captcha-input"].forEach((id) => {
        document.getElementById(id).addEventListener("input", () => {
          checkAndAdvanceResetStep(false);
        });
      });

      document.getElementById("forgot-verify-form").addEventListener("submit", (e) => {
        e.preventDefault();
        checkAndAdvanceResetStep(true);
      });

      document.getElementById("forgot-password-form").addEventListener("submit", (e) => {
        e.preventDefault();
        const newPass = document.getElementById("reset-new-password").value;
        const confirmPass = document.getElementById("reset-confirm-password").value;
        const errorBox = document.getElementById("reset-error");
        const successBox = document.getElementById("reset-success");
        errorBox.classList.add("d-none");
        successBox.classList.add("d-none");

        if (newPass !== confirmPass) {
          errorBox.textContent = "Passwords do not match. Please re-enter them.";
          errorBox.classList.remove("d-none");
          return;
        }

        const users = loadUsers().map((u) =>
          String(u.email || "").toLowerCase() === generatedResetEmail
            ? { ...u, passwordHash: newPass }
            : u
        );
        saveUsers(users);

        generatedResetCode = "";
        generatedResetEmail = "";
        document.getElementById("forgot-verify-form").reset();
        document.getElementById("forgot-password-form").reset();
        successBox.textContent = "Password updated! You can now sign in with your new password.";
        successBox.classList.remove("d-none");
      });

      document.getElementById("tab-login").addEventListener("click", () => setMode("login"));
      document.getElementById("tab-signup").addEventListener("click", () => setMode("signup"));

      document.getElementById("toggle-auth-password").addEventListener("click", () => {
        const input = document.getElementById("auth-password");
        setPasswordVisibility(
          "auth-password",
          "toggle-auth-password-icon",
          "toggle-auth-password",
          input.type === "password"
        );
      });

      authEl.addEventListener("hidden.bs.modal", () => {
        showForgotView(false);
        resetPasswordVisibility();
        onAuthSuccessCallback = null;
      });

      document.getElementById("auth-form").addEventListener("submit", (e) => {
        e.preventDefault();
        const email = document.getElementById("auth-email").value.trim().toLowerCase();
        const password = document.getElementById("auth-password").value;
        const errorBox = document.getElementById("auth-error");
        const users = loadUsers();

        if (authMode === "signup") {
          const name = document.getElementById("auth-name").value.trim();
          if (!name) return;
          if (users.some((u) => String(u.email || "").toLowerCase() === email)) {
            errorBox.textContent = "An account with this email already exists. Please sign in.";
            errorBox.classList.remove("d-none");
            return;
          }
          const newUser = { name, email, passwordHash: password, role: "user" };
          users.push(newUser);
          saveUsers(users);
          setSession(newUser);
        } else {
          const matched = users.find(
            (u) => String(u.email || "").toLowerCase() === email && u.passwordHash === password
          );
          if (!matched) {
            errorBox.textContent = "Invalid email or password.";
            errorBox.classList.remove("d-none");
            return;
          }
          setSession(matched);
        }

        const cb = onAuthSuccessCallback;
        onAuthSuccessCallback = null;
        document.getElementById("auth-form").reset();
        resetPasswordVisibility();
        authModalInstance.hide();
        if (typeof cb === "function") cb(getSession());
      });
    }

    const acctEl = document.getElementById("accountMenuModal");
    if (acctEl && acctEl.dataset.bound !== "1") {
      acctEl.dataset.bound = "1";
      accountModalInstance = bootstrap.Modal.getOrCreateInstance(acctEl);

      document.getElementById("acct-open-profile").addEventListener("click", () => showAccountView("profile"));
      document.getElementById("acct-open-settings").addEventListener("click", () => showAccountView("settings"));
      acctEl.querySelectorAll("[data-back-to-menu]").forEach((btn) => {
        btn.addEventListener("click", () => showAccountView("menu"));
      });

      document.getElementById("acct-signout-btn").addEventListener("click", () => {
        accountModalInstance.hide();
        setSession(null);
      });

      document.getElementById("account-settings-form").addEventListener("submit", (e) => {
        e.preventDefault();
        const session = getSession();
        if (!session) return;
        const newName = document.getElementById("settings-display-name").value.trim();
        if (!newName) return;

        const users = loadUsers().map((u) =>
          String(u.email || "").toLowerCase() === session.email ? { ...u, name: newName } : u
        );
        saveUsers(users);
        setSession({ ...session, name: newName });

        const firstName = getFirstName(newName);
        document.getElementById("accountMenuLabel").textContent = firstName;
        document.getElementById("account-avatar-initial").textContent = firstName.charAt(0).toUpperCase();
        document.getElementById("profile-name-val").textContent = newName;

        const status = document.getElementById("settings-status");
        status.textContent = "Saved!";
        status.classList.remove("d-none");
      });
    }
  }

  function openModal(options = {}) {
    ensureModalsDOM();
    bindEvents();
    showForgotView(false);
    setMode(options.mode === "signup" ? "signup" : "login");
    onAuthSuccessCallback = typeof options.onSuccess === "function" ? options.onSuccess : null;
    authModalInstance?.show();
  }

  // <!-- ========== IDF-GEM - 19-12-26-13 ========= -->
  function mountHeaderButton(containerSelector = "#header-auth-slot") {
    const slot = document.querySelector(containerSelector);
    if (!slot || slot.dataset.authMounted === "1") return;
    slot.dataset.authMounted = "1";

    function paint() {
      const session = getSession();
      if (session) {
        const firstName = getFirstName(session.name);
        slot.innerHTML = `
          <button type="button" class="btn btn-nav btn-sm account-trigger-btn" id="header-account-btn" aria-haspopup="dialog">
            <span class="account-avatar-mini">${escapeHtml(firstName.charAt(0).toUpperCase())}</span>
            <span>${escapeHtml(firstName)}</span>
          </button>
        `;
        document.getElementById("header-account-btn").addEventListener("click", openAccountModal);
      } else {
        slot.innerHTML = `
          <button type="button" class="btn btn-nav btn-sm" id="header-signup-btn">
            <i class="bi bi-person-plus"></i> Sign up
          </button>
        `;
        document.getElementById("header-signup-btn").addEventListener("click", () => openModal({ mode: "signup" }));
      }
    }

    paint();
    window.addEventListener("foodwise:auth-change", paint);
  }

  function autoInit() {
    ensureModalsDOM();
    bindEvents();
    mountHeaderButton("#header-auth-slot");

    if (!slotObserver && document.body) {
      slotObserver = new MutationObserver(() => {
        const unmounted = document.querySelector("#header-auth-slot:not([data-auth-mounted='1'])");
        if (unmounted) {
          mountHeaderButton("#header-auth-slot");
          slotObserver.disconnect();
          slotObserver = null;
        }
      });
      slotObserver.observe(document.body, { childList: true, subtree: true });
    }
  }
  // <!-- ========== IDF-GEM - 19-12-26-13 ========= -->

  window.FoodWiseAuth = {
    getSession,
    setSession,
    signOut: () => setSession(null),
    openModal,
    openAccountModal,
    mountHeaderButton
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", autoInit, { once: true });
  } else {
    autoInit();
  }
})();
// <!-- ========== IDF-GEM - 19-12-26-12 ========= -->
// <!-- ========== IDF-GEM - 19-12-26-07 ========= -->
