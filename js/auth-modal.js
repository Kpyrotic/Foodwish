// <!-- ========== IDF-GEM - 19-12-26-07 ========= -->
// <!-- ========== IDF-GEM - 19-12-26-12 ========= -->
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
                      <input class="form-control" id="auth-password" type="password" required minlength="6" placeholder="••••••••">
                      <button
                        type="button"
                        class="password-toggle-btn"
                        id="toggle-auth-password"
                        aria-label="Show password"
                        aria-pressed="false"
                      >
                        <i class="bi bi-eye" id="toggle-auth-password-icon"></i>
                      </button>
                    </div>
                  </div>
                  <div class="auth-error d-none" id="auth-error"></div>
                  <button type="submit" class="btn btn-teal w-100 mt-2" id="auth-submit-btn">Sign in</button>
                </form>

                <p class="small muted-text mt-3 mb-0">
                  Default admin demo: <code>admin@foodwise.local</code> / <code>admin123</code>
                </p>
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

  function resetPasswordVisibility() {
    const input = document.getElementById("auth-password");
    const icon = document.getElementById("toggle-auth-password-icon");
    const btn = document.getElementById("toggle-auth-password");
    if (!input || !icon || !btn) return;
    input.type = "password";
    icon.className = "bi bi-eye";
    btn.setAttribute("aria-label", "Show password");
    btn.setAttribute("aria-pressed", "false");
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

  function bindEvents() {
    const authEl = document.getElementById("authModal");
    if (authEl && authEl.dataset.bound !== "1") {
      authEl.dataset.bound = "1";
      authModalInstance = new bootstrap.Modal(authEl);

      document.getElementById("tab-login").addEventListener("click", () => setMode("login"));
      document.getElementById("tab-signup").addEventListener("click", () => setMode("signup"));

      document.getElementById("toggle-auth-password").addEventListener("click", () => {
        const input = document.getElementById("auth-password");
        const icon = document.getElementById("toggle-auth-password-icon");
        const btn = document.getElementById("toggle-auth-password");
        const reveal = input.type === "password";
        input.type = reveal ? "text" : "password";
        icon.className = reveal ? "bi bi-eye-slash" : "bi bi-eye";
        btn.setAttribute("aria-label", reveal ? "Hide password" : "Show password");
        btn.setAttribute("aria-pressed", String(reveal));
      });

      authEl.addEventListener("hidden.bs.modal", () => {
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
      accountModalInstance = new bootstrap.Modal(acctEl);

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
    setMode(options.mode === "signup" ? "signup" : "login");
    onAuthSuccessCallback = typeof options.onSuccess === "function" ? options.onSuccess : null;
    authModalInstance.show();
  }

  function mountHeaderButton(containerSelector = "#header-auth-slot") {
    const slot = document.querySelector(containerSelector);
    if (!slot) return;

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

  ensureModalsDOM();
  bindEvents();

  window.FoodWiseAuth = {
    getSession,
    setSession,
    signOut: () => setSession(null),
    openModal,
    openAccountModal,
    mountHeaderButton
  };
})();
// <!-- ========== IDF-GEM - 19-12-26-12 ========= -->
// <!-- ========== IDF-GEM - 19-12-26-07 ========= -->

// <!-- ========== IDF-GEM - 19-12-26-13 ========= -->
// Add this inside mountHeaderButton() at the top of the function:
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

// Auto-init on EVERY page, even if js/main.js injects #site-header later
function autoInit() {
  ensureModalsDOM();
  bindEvents();
  mountHeaderButton("#header-auth-slot");

  const observer = new MutationObserver(() => {
    if (document.querySelector("#header-auth-slot:not([data-auth-mounted='1'])")) {
      mountHeaderButton("#header-auth-slot");
    }
  });
  observer.observe(document.body, { childList: true, subtree: true });
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", autoInit);
} else {
  autoInit();
}
// <!-- ========== IDF-GEM - 19-12-26-13 ========= -->
