
/* <!-- ========== IDF-GEM - 22-12-26-23 ========= --> */
/* <!-- ========== IDF-GEM - 22-12-26-25A ========= --> */
(function () {
    const STORAGE_KEYS = {
        overview: "foodwise_overview_cards_v1",
        ingredients: "foodwise_ingredients_data_v1",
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
                image: "https://images.unsplash.com/photo-1768729340925-2749ecdc211c?q=80&w=870&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D",
                updatedAt: "2026-12-20"
            }
        ],
        ingredients: [
            {
                id: "turmeric",
                slug: "turmeric",
                name: "Turmeric",
                title: "Turmeric",
                category: "Herbs & Spices",
                tagline: "A golden root with a long culinary history.",
                subtitle: "A golden root with a long culinary history.",
                image: "https://images.unsplash.com/photo-1583949885751-23b7d1909378?q=80&w=870&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D",
                intro: "Turmeric is a bright yellow-orange spice made from the rhizome of Curcuma longa. It is widely used in South Asian cooking and contains naturally occurring compounds called curcuminoids.",
                nutrition: [
                    ["Energy", "312 kcal"],
                    ["Protein", "9.7 g"],
                    ["Fibre", "22.7 g"],
                    ["Key compound", "Curcumin"]
                ],
                benefits: [
                    ["Contains plant compounds", "Turmeric contains curcuminoids, including curcumin, which have been studied for their biological activity."],
                    ["Adds flavour without much salt", "Its earthy flavour and colour can add depth to dishes as part of a varied eating pattern."],
                    ["Research is ongoing", "Some clinical studies have explored curcumin for joint discomfort, but results are mixed and products vary."]
                ],
                risks: [
                    ["Food amounts differ from supplements", "Concentrated curcumin supplements can deliver much higher doses than normal culinary use."],
                    ["Possible medicine interactions", "Discuss supplements with a healthcare professional, especially if you take regular medication."],
                    ["Liver safety signal", "Rare liver injury has been reported with some turmeric or curcumin supplements. Stop use and seek medical advice if symptoms of liver trouble occur."]
                ],
                how: "Use turmeric in dals, soups, rice, roasted vegetables or warm milk-style drinks. Culinary amounts are different from high-dose extracts; do not treat supplements as automatically safe.",
                evidence: "Human evidence for many proposed health effects remains limited or mixed. Turmeric is best treated as a flavourful ingredient, not a disease treatment.",
                sourceNote: "Starter guide. Add citations to current NIH, NCCIH, LiverTox or peer-reviewed sources after editorial review.",
                summary: "Turmeric is a bright yellow-orange spice made from the rhizome of Curcuma longa.",
                updatedAt: "2026-12-22"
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
                image: "https://images.unsplash.com/photo-1583949885751-23b7d1909378?q=80&w=870&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D",
                updatedAt: "2026-12-20"
            }
        ]
    };

    let activeSectionTab = "all";
    let searchQuery = "";
    let cardModal = null;

    const pairsToText = (pairs) =>
        Array.isArray(pairs) ? pairs.map(([k, v]) => `${k || ""} | ${v || ""}`).join("\n") : "";

    const textToPairs = (text) =>
        String(text || "")
            .split("\n")
            .map((line) => line.trim())
            .filter(Boolean)
            .map((line) => {
                const idx = line.indexOf("|");
                return idx === -1 ? [line, ""] : [line.slice(0, idx).trim(), line.slice(idx + 1).trim()];
            });

    const slugify = (val) =>
        String(val || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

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

    function resolveAdminThumb(src) {
        if (!src) return "https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?auto=format&fit=crop&w=300&q=60";
        if (window.location.pathname.includes("/admin/") && src.startsWith("./")) {
            return "../" + src.slice(2);
        }
        return src;
    }

    function isAdmin() {
        const session = window.FoodWiseAuth?.getSession?.();
        return Boolean(session && String(session.role || "").toLowerCase() === "admin");
    }

    function syncAccessGate() {
        const allowed = isAdmin();
        document.getElementById("admin-access-gate")?.classList.toggle("d-none", allowed);
        document.getElementById("admin-workspace")?.classList.toggle("d-none", !allowed);
        if (allowed) {
            renderStats();
            renderTable();
        }
    }

    function renderStats() {
        const ov = readList("overview").length;
        const ing = readList("ingredients").length;
        const bl = readList("blog").length;
        const setText = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
        setText("stat-total-cards", ov + ing + bl);
        setText("stat-overview-cards", ov);
        setText("stat-ingredient-cards", ing);
        setText("stat-blog-cards", bl);
    }

    function renderTable() {
        const tbody = document.getElementById("admin-cards-tbody");
        if (!tbody) return;
        const q = searchQuery.trim().toLowerCase();
        const rows = getAllCards().filter((card) => {
            if (activeSectionTab !== "all" && card._section !== activeSectionTab) return false;
            if (!q) return true;
            return [card.title, card.name, card.category, card.tagline, card.subtitle, card.summary, card._section]
                .some((field) => String(field || "").toLowerCase().includes(q));
        });

        if (!rows.length) {
            tbody.innerHTML = `<tr><td colspan="6" class="text-center text-muted py-4">No cards match this filter.</td></tr>`;
            return;
        }

        tbody.innerHTML = rows.map((card) => `
      <tr>
        <td><img src="${escapeHtml(resolveAdminThumb(card.image))}" alt="${escapeHtml(card.title || card.name)}" class="admin-thumb"></td>
        <td class="fw-semibold">${escapeHtml(card.title || card.name)}</td>
        <td><span class="badge text-bg-dark text-capitalize">${escapeHtml(card._section)}</span></td>
        <td class="small text-muted">${escapeHtml(card.category || "General")}</td>
        <td class="small text-muted">${escapeHtml(card.updatedAt || "—")}</td>
        <td class="text-end">
          <button type="button" class="btn btn-sm btn-outline-secondary me-1"
            data-action="edit" data-section="${escapeHtml(card._section)}" data-id="${escapeHtml(card.id || card.slug)}">
            <i class="bi bi-pencil"></i>
          </button>
          <button type="button" class="btn btn-sm btn-rust"
            data-action="delete" data-section="${escapeHtml(card._section)}" data-id="${escapeHtml(card.id || card.slug)}">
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

    function setVal(id, val) {
        const el = document.getElementById(id);
        if (el) el.value = val ?? "";
    }

    function openCardEditor(section, card) {
        const targetSection = section || (activeSectionTab === "all" ? "ingredients" : activeSectionTab);
        document.getElementById("admin-card-form")?.reset();
        setVal("card-edit-id", card ? (card.id || card.slug) : "");
        setVal("card-original-section", card ? targetSection : "");
        setVal("card-section", targetSection);
        setVal("card-category", card?.category || "");
        setVal("card-title", card?.title || card?.name || "");
        setVal("card-subtitle", card?.subtitle || "");
        setVal("card-image", card?.image || "");
        setVal("card-slug", card?.slug || "");
        setVal("card-tagline", card?.tagline || "");
        setVal("card-intro", card?.intro || "");
        setVal("card-nutrition", pairsToText(card?.nutrition));
        setVal("card-benefits", pairsToText(card?.benefits));
        setVal("card-risks", pairsToText(card?.risks));
        setVal("card-how", card?.how || "");
        setVal("card-evidence", card?.evidence || "");
        setVal("card-source-note", card?.sourceNote || "");
        setVal("card-calories", card?.calories || "");
        setVal("card-macros", card?.macros || "");
        setVal("card-when-to-eat", card?.whenToEat || "");
        setVal("card-author", card?.author || "Admin");
        setVal("card-read-time", card?.readTime || "4 min read");
        setVal("card-summary", card?.summary || "");
        setVal("adminCardModalLabel", card ? "Edit Card" : "Add Card");
        const labelEl = document.getElementById("adminCardModalLabel");
        if (labelEl) labelEl.textContent = card ? "Edit Card" : "Add Card";
        toggleSectionFields(targetSection);
        cardModal?.show();
    }

    document.addEventListener("DOMContentLoaded", () => {
        const modalEl = document.getElementById("adminCardModal");
        if (window.bootstrap && modalEl) {
            cardModal = bootstrap.Modal.getOrCreateInstance(modalEl);
        }

        document.getElementById("gate-login-btn")?.addEventListener("click", () => {
            if (window.FoodWiseAuth?.openModal) {
                window.FoodWiseAuth.openModal({ mode: "login", onSuccess: syncAccessGate });
            } else if (window.bootstrap && document.getElementById("authModal")) {
                bootstrap.Modal.getOrCreateInstance(document.getElementById("authModal")).show();
            } else {
                alert("Sign-in modal is not ready yet. Please refresh or check the browser console.");
            }
        });

        document.getElementById("admin-new-card-btn")?.addEventListener("click", () => openCardEditor(null, null));
        document.getElementById("card-section")?.addEventListener("change", (e) => toggleSectionFields(e.target.value));

        document.querySelectorAll("#admin-section-tabs .nav-link").forEach((btn) => {
            btn.addEventListener("click", () => {
                document.querySelectorAll("#admin-section-tabs .nav-link").forEach((b) => b.classList.remove("active"));
                btn.classList.add("active");
                activeSectionTab = btn.dataset.section;
                renderTable();
            });
        });

        document.getElementById("admin-search-input")?.addEventListener("input", (e) => {
            searchQuery = e.target.value;
            renderTable();
        });

        document.getElementById("admin-reset-section-btn")?.addEventListener("click", () => {
            const target = activeSectionTab === "all" ? null : activeSectionTab;
            if (!confirm(`Restore default cards for ${target || "ALL sections"}?`)) return;
            (target ? [target] : ["overview", "ingredients", "blog"]).forEach((sec) => writeList(sec, [...DEFAULTS[sec]]));
            renderStats();
            renderTable();
        });

        document.getElementById("admin-cards-tbody")?.addEventListener("click", (e) => {
            const btn = e.target.closest("button[data-action]");
            if (!btn) return;
            const { section, id, action } = btn.dataset;
            const list = readList(section);

            if (action === "edit") {
                const card = list.find((item) => String(item.id || item.slug) === String(id));
                if (card) openCardEditor(section, card);
            } else if (action === "delete") {
                if (!confirm("Delete this card?")) return;
                writeList(section, list.filter((item) => String(item.id || item.slug) !== String(id)));
                renderStats();
                renderTable();
            }
        });

        document.getElementById("admin-card-form")?.addEventListener("submit", (e) => {
            e.preventDefault();
            const get = (id) => document.getElementById(id)?.value.trim() || "";
            const editId = get("card-edit-id");
            const originalSection = get("card-original-section");
            const nextSection = get("card-section");
            const title = get("card-title");
            const slug = get("card-slug") || slugify(title);
            const tagline = get("card-tagline");
            const intro = get("card-intro");

            const payload = {
                id: editId || (nextSection === "ingredients" ? slug : `${nextSection}-${Date.now()}`),
                slug,
                name: title,
                title,
                category: get("card-category"),
                tagline,
                subtitle: get("card-subtitle") || tagline,
                image: get("card-image"),
                intro,
                nutrition: textToPairs(get("card-nutrition")),
                benefits: textToPairs(get("card-benefits")),
                risks: textToPairs(get("card-risks")),
                how: get("card-how"),
                evidence: get("card-evidence"),
                sourceNote: get("card-source-note"),
                calories: get("card-calories"),
                macros: get("card-macros"),
                whenToEat: get("card-when-to-eat"),
                author: get("card-author") || "Admin",
                readTime: get("card-read-time") || "4 min read",
                summary: get("card-summary") || intro || tagline,
                updatedAt: new Date().toISOString().slice(0, 10)
            };

            if (editId && originalSection && originalSection !== nextSection) {
                writeList(originalSection, readList(originalSection).filter((item) => String(item.id || item.slug) !== String(editId)));
            }

            const targetList = readList(nextSection);
            const idx = targetList.findIndex((item) => String(item.id || item.slug) === String(payload.id));
            if (idx >= 0) targetList[idx] = { ...targetList[idx], ...payload };
            else targetList.unshift(payload);
            writeList(nextSection, targetList);

            cardModal?.hide();
            renderStats();
            renderTable();
        });

        document.getElementById("admin-export-json-btn")?.addEventListener("click", () => {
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

        document.getElementById("admin-import-json-input")?.addEventListener("change", async (e) => {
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
/* <!-- ========== IDF-GEM - 22-12-26-25A ========= --> */
/* <!-- ========== IDF-GEM - 22-12-26-23 ========= --> */
