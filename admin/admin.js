/* <!-- ========== IDF-GEM - 22-12-26-23 ========= --> */
(function () {
    const STORAGE_KEYS = {
        overview: "foodwise_overview_cards_v1",
        ingredients: "foodwise_ingredients_cards_v1",
        blog: "foodwise_blog_posts_v1"
    };

    const DEFAULTS = {
        overview: [
            {
                id: "ov-1",
                title: "Fruits & Antioxidants",
                category: "Overview",
                subtitle: "Daily guides, glycemic notes, and pairing tips.",
                summary: "Low-prep nutrition staples with fiber and micronutrients.",
                image: "https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?auto=format&fit=crop&w=900&q=80",
                updatedAt: "2026-12-20"
            }
        ],
        ingredients: [
            {
                id: "ing-1",
                title: "Apple",
                category: "Fruits",
                subtitle: "Per 1 medium fruit (182g) • High in Vitamin C & Potassium",
                calories: "95 kcal",
                macros: "25g Carbs",
                whenToEat: "Morning or midday snack",
                summary: "Supports heart health, aids digestion, and keeps you full longer.",
                image: "https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?auto=format&fit=crop&w=900&q=80",
                updatedAt: "2026-12-20"
            }
        ],
        blog: [
            {
                id: "blog-1",
                title: "Hydration Beyond Soda",
                category: "Beverages",
                author: "Admin",
                readTime: "4 min read",
                subtitle: "By Admin • Dec 2026",
                summary: "Comparing soft drinks, milk, electrolyte blends, and herbal infusions.",
                image: "https://images.unsplash.com/photo-1547514701-42782101795e?auto=format&fit=crop&w=900&q=80",
                updatedAt: "2026-12-20"
            }
        ]
    };

    let activeSectionTab = "all";
    let searchQuery = "";
    let cardModal = null;

    function readList(section) {
        try {
            const raw = localStorage.getItem(STORAGE_KEYS[section]);
            if (raw === null) {
                localStorage.setItem(STORAGE_KEYS[section], JSON.stringify(DEFAULTS[section]));
                return [...DEFAULTS[section]];
            }
            const parsed = JSON.parse(raw);
            return Array.isArray(parsed) ? parsed : [];
        } catch {
            return [...DEFAULTS[section]];
        }
    }

    function writeList(section, list) {
        localStorage.setItem(STORAGE_KEYS[section], JSON.stringify(list));
        window.dispatchEvent(new CustomEvent("foodwise:cards-updated", { detail: { section } }));
    }

    function getAllCards() {
        return ["overview", "ingredients", "blog"].flatMap((section) =>
            readList(section).map((item) => ({ ...item, _section: section }))
        );
    }

    function escapeHtml(value) {
        return String(value || "")
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;");
    }

    function isAdmin() {
        const session = window.FoodWiseAuth?.getSession?.();
        return Boolean(session && String(session.role || "").toLowerCase() === "admin");
    }

    function syncAccessGate() {
        const allowed = isAdmin();
        document.getElementById("admin-access-gate").classList.toggle("d-none", allowed);
        document.getElementById("admin-workspace").classList.toggle("d-none", !allowed);
        if (allowed) {
            renderStats();
            renderTable();
        }
    }

    function renderStats() {
        const ov = readList("overview").length;
        const ing = readList("ingredients").length;
        const bl = readList("blog").length;
        document.getElementById("stat-total-cards").textContent = ov + ing + bl;
        document.getElementById("stat-overview-cards").textContent = ov;
        document.getElementById("stat-ingredient-cards").textContent = ing;
        document.getElementById("stat-blog-cards").textContent = bl;
    }

    function renderTable() {
        const tbody = document.getElementById("admin-cards-tbody");
        const q = searchQuery.trim().toLowerCase();
        const rows = getAllCards().filter((card) => {
            if (activeSectionTab !== "all" && card._section !== activeSectionTab) return false;
            if (!q) return true;
            return [card.title, card.category, card.subtitle, card.summary, card._section]
                .some((field) => String(field || "").toLowerCase().includes(q));
        });

        if (!rows.length) {
            tbody.innerHTML = `<tr><td colspan="6" class="text-center text-muted py-4">No cards match this filter.</td></tr>`;
            return;
        }

        tbody.innerHTML = rows.map((card) => `
          <tr>
            <td>
              <img src="${escapeHtml(card.image || "https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?auto=format&fit=crop&w=300&q=60")}"
                   alt="${escapeHtml(card.title)}" class="admin-thumb">
            </td>
            <td class="fw-semibold">${escapeHtml(card.title)}</td>
            <td><span class="badge text-bg-dark text-capitalize">${escapeHtml(card._section)}</span></td>
            <td class="small text-muted">${escapeHtml(card.category || "General")}</td>
            <td class="small text-muted">${escapeHtml(card.updatedAt || "—")}</td>
            <td class="text-end">
              <button type="button" class="btn btn-sm btn-outline-secondary me-1"
                data-action="edit" data-section="${escapeHtml(card._section)}" data-id="${escapeHtml(card.id)}">
                <i class="bi bi-pencil"></i>
              </button>
              <button type="button" class="btn btn-sm btn-rust"
                data-action="delete" data-section="${escapeHtml(card._section)}" data-id="${escapeHtml(card.id)}">
                <i class="bi bi-trash"></i>
              </button>
            </td>
          </tr>
        `).join("");
    }

    function toggleSectionFields(section) {
        document.querySelectorAll(".section-extra").forEach((el) => el.classList.add("d-none"));
        document.querySelectorAll(`.section-${section}`).forEach((el) => el.classList.remove("d-none"));
    }

    function openCardEditor(section, card) {
        const targetSection = section || (activeSectionTab === "all" ? "ingredients" : activeSectionTab);
        document.getElementById("admin-card-form").reset();
        document.getElementById("card-edit-id").value = card ? card.id : "";
        document.getElementById("card-original-section").value = card ? targetSection : "";
        document.getElementById("card-section").value = targetSection;
        document.getElementById("card-category").value = card?.category || "";
        document.getElementById("card-title").value = card?.title || "";
        document.getElementById("card-subtitle").value = card?.subtitle || "";
        document.getElementById("card-image").value = card?.image || "";
        document.getElementById("card-calories").value = card?.calories || "";
        document.getElementById("card-macros").value = card?.macros || "";
        document.getElementById("card-when-to-eat").value = card?.whenToEat || "";
        document.getElementById("card-author").value = card?.author || "Admin";
        document.getElementById("card-read-time").value = card?.readTime || "4 min read";
        document.getElementById("card-summary").value = card?.summary || "";
        document.getElementById("adminCardModalLabel").textContent = card ? "Edit Card" : "Add Card";
        toggleSectionFields(targetSection);
        cardModal.show();
    }

    document.addEventListener("DOMContentLoaded", () => {
        const modalEl = document.getElementById("adminCardModal");
        if (window.bootstrap && modalEl) {
            cardModal = bootstrap.Modal.getOrCreateInstance(modalEl);
        }

        document.getElementById("gate-login-btn").addEventListener("click", () => {
            window.FoodWiseAuth?.openModal?.({ mode: "login", onSuccess: syncAccessGate });
        });

        document.getElementById("admin-new-card-btn").addEventListener("click", () => openCardEditor(null, null));

        document.getElementById("card-section").addEventListener("change", (e) => {
            toggleSectionFields(e.target.value);
        });

        document.querySelectorAll("#admin-section-tabs .nav-link").forEach((btn) => {
            btn.addEventListener("click", () => {
                document.querySelectorAll("#admin-section-tabs .nav-link").forEach((b) => b.classList.remove("active"));
                btn.classList.add("active");
                activeSectionTab = btn.dataset.section;
                renderTable();
            });
        });

        document.getElementById("admin-search-input").addEventListener("input", (e) => {
            searchQuery = e.target.value;
            renderTable();
        });

        document.getElementById("admin-reset-section-btn").addEventListener("click", () => {
            const target = activeSectionTab === "all" ? null : activeSectionTab;
            const label = target ? target : "ALL sections";
            if (!confirm(`Restore default cards for ${label}?`)) return;
            const sections = target ? [target] : ["overview", "ingredients", "blog"];
            sections.forEach((sec) => writeList(sec, [...DEFAULTS[sec]]));
            renderStats();
            renderTable();
        });

        document.getElementById("admin-cards-tbody").addEventListener("click", (e) => {
            const btn = e.target.closest("button[data-action]");
            if (!btn) return;
            const section = btn.dataset.section;
            const id = btn.dataset.id;
            const list = readList(section);

            if (btn.dataset.action === "edit") {
                const card = list.find((item) => String(item.id) === String(id));
                if (card) openCardEditor(section, card);
            } else if (btn.dataset.action === "delete") {
                if (!confirm("Delete this card?")) return;
                writeList(section, list.filter((item) => String(item.id) !== String(id)));
                renderStats();
                renderTable();
            }
        });

        document.getElementById("admin-card-form").addEventListener("submit", (e) => {
            e.preventDefault();
            const editId = document.getElementById("card-edit-id").value;
            const originalSection = document.getElementById("card-original-section").value;
            const nextSection = document.getElementById("card-section").value;

            const payload = {
                id: editId || `${nextSection}-${Date.now()}`,
                title: document.getElementById("card-title").value.trim(),
                category: document.getElementById("card-category").value.trim(),
                subtitle: document.getElementById("card-subtitle").value.trim(),
                image: document.getElementById("card-image").value.trim(),
                calories: document.getElementById("card-calories").value.trim(),
                macros: document.getElementById("card-macros").value.trim(),
                whenToEat: document.getElementById("card-when-to-eat").value.trim(),
                author: document.getElementById("card-author").value.trim() || "Admin",
                readTime: document.getElementById("card-read-time").value.trim() || "4 min read",
                summary: document.getElementById("card-summary").value.trim(),
                updatedAt: new Date().toISOString().slice(0, 10)
            };

            if (editId && originalSection && originalSection !== nextSection) {
                const oldList = readList(originalSection).filter((item) => String(item.id) !== String(editId));
                writeList(originalSection, oldList);
            }

            const targetList = readList(nextSection);
            const existingIdx = targetList.findIndex((item) => String(item.id) === String(payload.id));
            if (existingIdx >= 0) {
                targetList[existingIdx] = { ...targetList[existingIdx], ...payload };
            } else {
                targetList.unshift(payload);
            }
            writeList(nextSection, targetList);

            cardModal?.hide();
            renderStats();
            renderTable();
        });

        document.getElementById("admin-export-json-btn").addEventListener("click", () => {
            const bundle = {
                exportedAt: new Date().toISOString(),
                overview: readList("overview"),
                ingredients: readList("ingredients"),
                blog: readList("blog")
            };
            const blob = new Blob([JSON.stringify(bundle, null, 2)], { type: "application/json" });
            const url = URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url;
            a.download = "foodwise-cards-backup.json";
            a.click();
            URL.revokeObjectURL(url);
        });

        document.getElementById("admin-import-json-input").addEventListener("change", async (e) => {
            const file = e.target.files?.[0];
            if (!file) return;
            try {
                const data = JSON.parse(await file.text());
                ["overview", "ingredients", "blog"].forEach((sec) => {
                    if (Array.isArray(data[sec])) writeList(sec, data[sec]);
                });
                renderStats();
                renderTable();
            } catch {
                alert("Invalid JSON backup file.");
            } finally {
                e.target.value = "";
            }
        });

        window.addEventListener("foodwise:auth-change", syncAccessGate);
        syncAccessGate();
    });
})();
/* <!-- ========== IDF-GEM - 22-12-26-23 ========= --> */