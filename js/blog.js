// <!-- ========== IDF-GEM - 19-12-26-05 ========= -->
// <!-- ========== IDF-GEM - 19-12-26-06 ========= -->
(function () {
    const POSTS_KEY = "foodwise_blog_posts_v1";
    const USERS_KEY = "foodwise_blog_users_v1";
    const SESSION_KEY = "foodwise_blog_session_v1";
    const DEFAULT_IMAGE = "https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=1200&q=85";

    const ADMIN_ACCOUNT = {
        name: "Admin",
        email: "admin@foodwise.local",
        passwordHash: "admin123",
        role: "admin"
    };

    const STARTER_POSTS = [
        {
            id: "starter-golden-latte",
            title: "Golden Turmeric & Ginger Drink",
            type: "Infusions & Teas",
            image: "https://images.unsplash.com/photo-1615485290382-441e4d049cb5?auto=format&fit=crop&w=1200&q=85",
            prepTime: "7 mins",
            serving: "1 mug",
            authorName: "Admin",
            authorEmail: "admin@foodwise.local",
            summary: "A warming milk or plant-milk infusion pairing turmeric with black pepper and fresh ginger.",
            ingredients: [
                "1 cup unsweetened soy or oat milk",
                "1/2 tsp ground turmeric",
                "1/2 tsp grated fresh ginger",
                "Pinch of black pepper"
            ],
            steps: [
                "Combine milk, turmeric, ginger, and black pepper in a small saucepan.",
                "Warm over low-medium heat until gently steaming—do not boil.",
                "Strain into a mug and whisk briefly before serving."
            ],
            benefits: [
                "Black pepper provides piperine, which supports curcumin absorption.",
                "Warm ginger infusions are commonly used for everyday digestive comfort."
            ],
            cautions: "Concentrated extracts can interact with anticoagulants; keep culinary amounts moderate.",
            createdAt: "2026-12-19T10:00:00.000Z"
        }
    ];

    const gridEl = document.getElementById("blog-posts-grid");
    if (!gridEl) return;

    const emptyEl = document.getElementById("blog-empty");
    const countEl = document.getElementById("blog-count");
    const searchEl = document.getElementById("blog-search");
    const typeFilterEl = document.getElementById("blog-type-filter");
    const sortEl = document.getElementById("blog-sort");

    const authStatusPillEl = document.getElementById("auth-status-pill");
    const authToggleBtnEl = document.getElementById("auth-toggle-btn");
    const openNewPostBtnEl = document.getElementById("open-new-post-btn");

    const authModalEl = document.getElementById("authModal");
    const authFormEl = document.getElementById("auth-form");
    const authNameGroupEl = document.getElementById("auth-name-group");
    const authErrorEl = document.getElementById("auth-error");
    const authSubmitBtnEl = document.getElementById("auth-submit-btn");
    const tabLoginEl = document.getElementById("tab-login");
    const tabSignupEl = document.getElementById("tab-signup");

    const editorModalEl = document.getElementById("blogEditorModal");
    const editorFormEl = document.getElementById("blog-editor-form");
    const readerModalEl = document.getElementById("blogReaderModal");
    const readerEditBtnEl = document.getElementById("reader-edit-btn");
    const readerDeleteBtnEl = document.getElementById("reader-delete-btn");

    const authModal = new bootstrap.Modal(authModalEl);
    const editorModal = new bootstrap.Modal(editorModalEl);
    const readerModal = new bootstrap.Modal(readerModalEl);

    let authMode = "login";
    let pendingEditorAfterAuth = false;
    let activeReaderId = null;

    function loadUsers() {
        try {
            const raw = localStorage.getItem(USERS_KEY);
            const list = raw ? JSON.parse(raw) : [];
            const users = Array.isArray(list) ? list : [];
            if (!users.some((u) => u.email.toLowerCase() === ADMIN_ACCOUNT.email)) {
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
            return;
        }
        localStorage.setItem(SESSION_KEY, JSON.stringify({
            name: user.name,
            email: user.email.toLowerCase(),
            role: user.role || "user"
        }));
    }

    function canManagePost(post, session) {
        if (!session || !post) return false;
        if (session.role === "admin") return true;
        return Boolean(post.authorEmail) && post.authorEmail.toLowerCase() === session.email.toLowerCase();
    }

    function loadPosts() {
        try {
            const raw = localStorage.getItem(POSTS_KEY);
            if (!raw) {
                localStorage.setItem(POSTS_KEY, JSON.stringify(STARTER_POSTS));
                return [...STARTER_POSTS];
            }
            const parsed = JSON.parse(raw);
            return Array.isArray(parsed) ? parsed : [...STARTER_POSTS];
        } catch {
            return [...STARTER_POSTS];
        }
    }

    function savePosts(posts) {
        localStorage.setItem(POSTS_KEY, JSON.stringify(posts));
    }

    function toLines(value) {
        return String(value || "")
            .split(/\r?\n/)
            .map((line) => line.trim())
            .filter(Boolean);
    }

    function escapeHtml(str) {
        return String(str || "")
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;");
    }

    function formatDate(iso) {
        const d = new Date(iso);
        if (Number.isNaN(d.getTime())) return "Draft";
        return d.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
    }

    function setAuthMode(mode) {
        authMode = mode;
        const isSignup = mode === "signup";
        tabLoginEl.classList.toggle("active", !isSignup);
        tabSignupEl.classList.toggle("active", isSignup);
        authNameGroupEl.classList.toggle("d-none", !isSignup);
        document.getElementById("auth-name").required = isSignup;
        document.getElementById("authModalLabel").textContent = isSignup ? "Create your account" : "Sign in to write posts";
        authSubmitBtnEl.textContent = isSignup ? "Create account & continue" : "Sign in";
        authErrorEl.classList.add("d-none");
        authErrorEl.textContent = "";
    }

    function syncAuthUI() {
        const session = getSession();
        if (session) {
            const roleLabel = session.role === "admin" ? " · Admin" : "";
            authStatusPillEl.innerHTML = `<i class="bi bi-person-check-fill"></i> ${escapeHtml(session.name)}${roleLabel}`;
            authToggleBtnEl.innerHTML = `<i class="bi bi-box-arrow-right"></i> Sign out`;
        } else {
            authStatusPillEl.innerHTML = `<i class="bi bi-person-circle"></i> Guest`;
            authToggleBtnEl.innerHTML = `<i class="bi bi-box-arrow-in-in"></i> Sign in`;
            authToggleBtnEl.innerHTML = `<i class="bi bi-box-arrow-in-right"></i> Sign in`;
        }
    }

    function render() {
        syncAuthUI();
        const session = getSession();
        const q = (searchEl.value || "").trim().toLowerCase();
        const type = typeFilterEl.value;
        const sort = sortEl.value;

        const posts = loadPosts().filter((post) => {
            const matchesType = type === "All" || post.type === type;
            const haystack = [
                post.title,
                post.summary,
                post.type,
                post.authorName,
                ...(post.ingredients || []),
                ...(post.benefits || [])
            ].join(" ").toLowerCase();
            return matchesType && (!q || haystack.includes(q));
        });

        if (sort === "oldest") {
            posts.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
        } else if (sort === "az") {
            posts.sort((a, b) => a.title.localeCompare(b.title));
        } else {
            posts.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        }

        countEl.textContent = `${posts.length} ${posts.length === 1 ? "post" : "posts"}`;

        if (!posts.length) {
            gridEl.innerHTML = "";
            emptyEl.classList.remove("d-none");
            return;
        }

        emptyEl.classList.add("d-none");
        gridEl.innerHTML = posts.map((post) => {
            const authorLabel = post.authorName || "Admin";
            const ownerBadge = canManagePost(post, session)
                ? `<span class="owner-chip">${session.role === "admin" ? "Admin" : "Your post"}</span>`
                : "";
            return `
        <div class="col-md-6 col-lg-4">
          <article class="ingredient-card blog-card">
            <div class="ingredient-card-image">
              <img src="${escapeHtml(post.image || DEFAULT_IMAGE)}" alt="${escapeHtml(post.title)}" loading="lazy">
              <span class="card-category">${escapeHtml(post.type)}</span>
              ${ownerBadge}
            </div>
            <div class="ingredient-card-body">
              <div class="blog-meta-line">
                <span><i class="bi bi-person"></i> ${escapeHtml(authorLabel)}</span>
                <span><i class="bi bi-calendar3"></i> ${formatDate(post.createdAt)}</span>
              </div>
              <h3>${escapeHtml(post.title)}</h3>
              <p>${escapeHtml(post.summary)}</p>
              <div class="card-footer-row">
                <span class="card-tag">${(post.steps || []).length} steps</span>
                <button type="button" class="btn-link-inline read-post-btn" data-id="${escapeHtml(post.id)}">
                  Read guide <i class="bi bi-arrow-right"></i>
                </button>
              </div>
            </div>
          </article>
        </div>
      `;
        }).join("");

        gridEl.querySelectorAll(".read-post-btn").forEach((btn) => {
            btn.addEventListener("click", () => openReader(btn.dataset.id));
        });
    }

    function resetEditor(post) {
        document.getElementById("blogEditorLabel").textContent = post ? "Edit Food & Drink Post" : "New Food & Drink Post";
        document.getElementById("post-id").value = post ? post.id : "";
        document.getElementById("post-title").value = post ? post.title : "";
        document.getElementById("post-type").value = post ? post.type : "Drinks";
        document.getElementById("post-image").value = post ? post.image || "" : "";
        document.getElementById("post-prep-time").value = post ? post.prepTime || "" : "";
        document.getElementById("post-serving").value = post ? post.serving || "" : "";
        document.getElementById("post-summary").value = post ? post.summary : "";
        document.getElementById("post-ingredients").value = post ? (post.ingredients || []).join("\n") : "";
        document.getElementById("post-steps").value = post ? (post.steps || []).join("\n") : "";
        document.getElementById("post-benefits").value = post ? (post.benefits || []).join("\n") : "";
        document.getElementById("post-cautions").value = post ? post.cautions || "" : "";
    }

    function openReader(id) {
        const post = loadPosts().find((p) => p.id === id);
        if (!post) return;
        activeReaderId = post.id;

        const session = getSession();
        const allowed = canManagePost(post, session);
        readerEditBtnEl.classList.toggle("d-none", !allowed);
        readerDeleteBtnEl.classList.toggle("d-none", !allowed);

        document.getElementById("reader-type").textContent = post.type;
        document.getElementById("blogReaderLabel").textContent = post.title;

        const ingHtml = (post.ingredients || []).length
            ? `<h6 class="fw-bold mt-3">Ingredients</h6><ul class="blog-list">${post.ingredients.map((i) => `<li>${escapeHtml(i)}</li>`).join("")}</ul>`
            : "";

        const stepsHtml = (post.steps || []).length
            ? `<h6 class="fw-bold mt-3">How to make it</h6><ol class="blog-list">${post.steps.map((s) => `<li>${escapeHtml(s)}</li>`).join("")}</ol>`
            : "";

        const benefitsHtml = (post.benefits || []).length
            ? `<h6 class="fw-bold mt-3">How it helps your health</h6><ul class="blog-list">${post.benefits.map((b) => `<li>${escapeHtml(b)}</li>`).join("")}</ul>`
            : "";

        const cautionHtml = post.cautions
            ? `<div class="disclaimer-inline mt-3"><i class="bi bi-exclamation-triangle-fill"></i><p>${escapeHtml(post.cautions)}</p></div>`
            : "";

        document.getElementById("blog-reader-body").innerHTML = `
      <img src="${escapeHtml(post.image || DEFAULT_IMAGE)}" alt="${escapeHtml(post.title)}" class="blog-reader-img mb-3">
      <div class="d-flex flex-wrap gap-3 small muted-text mb-2">
        <span><i class="bi bi-person"></i> ${escapeHtml(post.authorName || "Admin")}</span>
        <span><i class="bi bi-calendar3"></i> ${formatDate(post.createdAt)}</span>
        ${post.prepTime ? `<span><i class="bi bi-clock"></i> ${escapeHtml(post.prepTime)}</span>` : ""}
        ${post.serving ? `<span><i class="bi bi-cup-straw"></i> ${escapeHtml(post.serving)}</span>` : ""}
      </div>
      <p class="lead fs-6">${escapeHtml(post.summary)}</p>
      ${ingHtml}
      ${stepsHtml}
      ${benefitsHtml}
      ${cautionHtml}
    `;

        readerModal.show();
    }

    openNewPostBtnEl.addEventListener("click", () => {
        const session = getSession();
        if (!session) {
            pendingEditorAfterAuth = true;
            setAuthMode("login");
            authModal.show();
            return;
        }
        resetEditor(null);
        editorModal.show();
    });

    authToggleBtnEl.addEventListener("click", () => {
        const session = getSession();
        if (session) {
            setSession(null);
            pendingEditorAfterAuth = false;
            render();
            return;
        }
        pendingEditorAfterAuth = false;
        setAuthMode("login");
        authModal.show();
    });

    tabLoginEl.addEventListener("click", () => setAuthMode("login"));
    tabSignupEl.addEventListener("click", () => setAuthMode("signup"));

    authFormEl.addEventListener("submit", (e) => {
        e.preventDefault();
        const email = document.getElementById("auth-email").value.trim().toLowerCase();
        const password = document.getElementById("auth-password").value;
        const users = loadUsers();

        if (authMode === "signup") {
            const name = document.getElementById("auth-name").value.trim();
            if (!name) return;
            if (users.some((u) => u.email.toLowerCase() === email)) {
                authErrorEl.textContent = "An account with this email already exists. Please sign in.";
                authErrorEl.classList.remove("d-none");
                return;
            }
            const newUser = { name, email, passwordHash: password, role: "user" };
            users.push(newUser);
            saveUsers(users);
            setSession(newUser);
        } else {
            const matched = users.find((u) => u.email.toLowerCase() === email && u.passwordHash === password);
            if (!matched) {
                authErrorEl.textContent = "Invalid email or password.";
                authErrorEl.classList.remove("d-none");
                return;
            }
            setSession(matched);
        }

        authModal.hide();
        authFormEl.reset();
        render();

        if (pendingEditorAfterAuth) {
            pendingEditorAfterAuth = false;
            resetEditor(null);
            editorModal.show();
        }
    });

    editorFormEl.addEventListener("submit", (e) => {
        e.preventDefault();
        const session = getSession();
        if (!session) {
            editorModal.hide();
            pendingEditorAfterAuth = true;
            setAuthMode("login");
            authModal.show();
            return;
        }

        const posts = loadPosts();
        const existingId = document.getElementById("post-id").value;
        const existing = posts.find((p) => p.id === existingId);

        if (existing && !canManagePost(existing, session)) {
            return;
        }

        const updated = {
            id: existing ? existing.id : `post-${Date.now()}`,
            title: document.getElementById("post-title").value.trim(),
            type: document.getElementById("post-type").value,
            image: document.getElementById("post-image").value.trim(),
            prepTime: document.getElementById("post-prep-time").value.trim(),
            serving: document.getElementById("post-serving").value.trim(),
            authorName: existing ? existing.authorName : session.name,
            authorEmail: existing ? existing.authorEmail : session.email,
            summary: document.getElementById("post-summary").value.trim(),
            ingredients: toLines(document.getElementById("post-ingredients").value),
            steps: toLines(document.getElementById("post-steps").value),
            benefits: toLines(document.getElementById("post-benefits").value),
            cautions: document.getElementById("post-cautions").value.trim(),
            createdAt: existing ? existing.createdAt : new Date().toISOString()
        };

        const next = existing
            ? posts.map((p) => (p.id === existing.id ? updated : p))
            : [updated, ...posts];

        savePosts(next);
        editorModal.hide();
        render();
    });

    readerEditBtnEl.addEventListener("click", () => {
        const session = getSession();
        const post = loadPosts().find((p) => p.id === activeReaderId);
        if (!post || !canManagePost(post, session)) return;
        readerModal.hide();
        resetEditor(post);
        editorModal.show();
    });

    readerDeleteBtnEl.addEventListener("click", () => {
        const session = getSession();
        const post = loadPosts().find((p) => p.id === activeReaderId);
        if (!post || !canManagePost(post, session)) return;
        const next = loadPosts().filter((p) => p.id !== post.id);
        savePosts(next);
        activeReaderId = null;
        readerModal.hide();
        render();
    });

    searchEl.addEventListener("input", render);
    typeFilterEl.addEventListener("change", render);
    sortEl.addEventListener("change", render);

    render();
})();
// <!-- ========== IDF-GEM - 19-12-26-06 ========= -->
// <!-- ========== IDF-GEM - 19-12-26-05 ========= -->
