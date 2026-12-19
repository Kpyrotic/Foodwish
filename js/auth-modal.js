// <!-- ========== IIDF-GEM - 19-12-26-07 ========= -->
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
    let modalInstance = null;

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

    function ensureModalDOM() {
        if (document.getElementById("authModal")) return;

        const wrapper = document.createElement("div");
        wrapper.innerHTML = `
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
                  <label class="form-label" for="auth-name">Display name</label>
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
            </div>
          </div>
        </div>
      </div>
    `;
        document.body.appendChild(wrapper.firstElementChild);
    }

    function setMode(mode) {
        authMode = mode;
        const isSignup = mode === "signup";
        const tabLogin = document.getElementById("tab-login");
        const tabSignup = document.getElementById("tab-signup");
        const nameGroup = document.getElementById("auth-name-group");
        const nameInput = document.getElementById("auth-name");
        const title = document.getElementById("authModalLabel");
        const submitBtn = document.getElementById("auth-submit-btn");
        const errorBox = document.getElementById("auth-error");

        tabLogin.classList.toggle("active", !isSignup);
        tabSignup.classList.toggle("active", isSignup);
        nameGroup.classList.toggle("d-none", !isSignup);
        nameInput.required = isSignup;
        title.textContent = isSignup ? "Create your account" : "Sign in to write posts";
        submitBtn.textContent = isSignup ? "Create account & continue" : "Sign in";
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

    function bindEvents() {
        const modalEl = document.getElementById("authModal");
        if (!modalEl || modalEl.dataset.bound === "1") return;
        modalEl.dataset.bound = "1";

        modalInstance = new bootstrap.Modal(modalEl);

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

        modalEl.addEventListener("hidden.bs.modal", () => {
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
            modalInstance.hide();
            if (typeof cb === "function") cb(getSession());
        });
    }

    function openModal(options = {}) {
        ensureModalDOM();
        bindEvents();
        setMode(options.mode === "signup" ? "signup" : "login");
        onAuthSuccessCallback = typeof options.onSuccess === "function" ? options.onSuccess : null;
        modalInstance.show();
    }

    function mountHeaderButton(containerSelector = "#header-auth-slot") {
        const slot = document.querySelector(containerSelector);
        if (!slot) return;

        function paint() {
            const session = getSession();
            if (session) {
                const roleTag = session.role === "admin" ? " · Admin" : "";
                slot.innerHTML = `
          <div class="d-inline-flex align-items-center gap-2">
            <span class="auth-status-pill"><i class="bi bi-person-check-fill"></i> ${session.name}${roleTag}</span>
            <button type="button" class="btn btn-outline-navy btn-sm" id="header-signout-btn">
              <i class="bi bi-box-arrow-right"></i> Sign out
            </button>
          </div>
        `;
                document.getElementById("header-signout-btn").addEventListener("click", () => setSession(null));
            } else {
                slot.innerHTML = `
          <button type="button" class="btn btn-nav btn-sm" id="header-signin-btn">
            <i class="bi bi-box-arrow-in-right"></i> Sign in
          </button>
        `;
                document.getElementById("header-signin-btn").addEventListener("click", () => openModal({ mode: "login" }));
            }
        }

        paint();
        window.addEventListener("foodwise:auth-change", paint);
    }

    ensureModalDOM();
    bindEvents();

    window.FoodWiseAuth = {
        getSession,
        setSession,
        signOut: () => setSession(null),
        openModal,
        mountHeaderButton
    };
})();
// <!-- ========== IIDF-GEM - 19-12-26-07 ========= -->