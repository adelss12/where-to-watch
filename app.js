
"use strict";

const API = "https://where-to-watch.iadelss12.workers.dev";
const IMAGE = "https://image.tmdb.org/t/p/";

const $ = id => document.getElementById(id);

let searchResults = [];
let searchController;
let detailsController;

function load(key, fallback) {
    try {
        return JSON.parse(localStorage.getItem(key)) ?? fallback;
    } catch {
        return fallback;
    }
}

function save(key, value) {
    try {
        localStorage.setItem(key, JSON.stringify(value));
    } catch {
        console.warn("Local storage unavailable");
    }
}

let favorites = load("wtw_favorites", []);
let watchlist = load("wtw_watchlist", []);
let history = load("wtw_history", []);

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

function imageURL(path, size = "w500") {
    return /^\/[a-zA-Z0-9_.-]+$/.test(path || "")
        ? IMAGE + size + path
        : "";
}

function itemKey(item) {
    return `${item.media_type}-${item.id}`;
}

function titleOf(item) {
    return item.title || item.name || "بدون عنوان";
}

function originalTitle(item) {
    return item.original_title || item.original_name || "";
}

function yearOf(item) {
    return (item.release_date || item.first_air_date || "").slice(0, 4)
        || "غير محدد";
}

function ratingOf(item) {
    return Number(item.vote_average || 0).toFixed(1);
}

function isSaved(list, item) {
    return list.some(x => itemKey(x) === itemKey(item));
}

/* الاتصال بالخادم */

async function apiRequest(path, params = {}, signal) {
    const url = new URL(API + path);

    Object.entries(params).forEach(([key, value]) => {
        url.searchParams.set(key, value);
    });

    const response = await fetch(url, { signal });

    if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
    }

    return response.json();
}

/* القائمة الجانبية */

function openMenu() {
    $("sidebar").hidden = false;
    $("overlay").hidden = false;
    $("menuBtn").setAttribute("aria-expanded", "true");
    $("closeMenu").focus();
}

function closeMenu() {
    $("sidebar").hidden = true;
    $("overlay").hidden = true;
    $("menuBtn").setAttribute("aria-expanded", "false");
}

$("menuBtn").addEventListener("click", openMenu);
$("closeMenu").addEventListener("click", closeMenu);
$("overlay").addEventListener("click", closeMenu);

document.addEventListener("keydown", event => {
    if (event.key === "Escape") closeMenu();
});

function showView(view) {
    ["home", "favorites", "watchlist", "history", "about"]
        .forEach(name => {
            $(name + "View").hidden = name !== view;
        });

    document.querySelectorAll("[data-view]").forEach(btn => {
        btn.classList.toggle("active", btn.dataset.view === view);
    });

    closeMenu();

    if (view === "favorites") {
        renderGrid("favoritesGrid", favorites);
    }

    if (view === "watchlist") {
        renderGrid("watchlistGrid", watchlist);
    }

    if (view === "history") renderHistory();

    window.scrollTo({ top: 0, behavior: "smooth" });
}

document.querySelectorAll("[data-view]").forEach(btn => {
    btn.addEventListener("click", () => {
        showView(btn.dataset.view);
    });
});

/* البحث */

$("searchForm").addEventListener("submit", event => {
    event.preventDefault();
    searchMovies($("searchInput").value);
});

async function searchMovies(value) {
    const query = value.trim();

    if (query.length < 2 || query.length > 150) return;

    searchController?.abort();
    searchController = new AbortController();
    const controller = searchController;

    $("loading").hidden = false;
    $("message").hidden = true;
    $("resultsSection").hidden = true;
    $("searchBtn").disabled = true;

    try {
        const data = await apiRequest(
            "/search",
            { q: query },
            controller.signal
        );

        if (controller.signal.aborted) return;

        
const normalize = text =>
    String(text || "").trim().toLowerCase();

const keyword = normalize(query);

function matchScore(item) {
    const titles = [
        item.title,
        item.name,
        item.original_title,
        item.original_name
    ].map(normalize);

    if (titles.some(t => t === keyword)) return 3;
    if (titles.some(t => t.startsWith(keyword))) return 2;
    if (titles.some(t => t.includes(keyword))) return 1;

    return 0;
}

searchResults = Array.isArray(data.results)
    ? data.results
        .filter(item =>
            ["movie", "tv"].includes(item.media_type)
            && !item.adult
        )
        .sort((a, b) =>
            matchScore(b) - matchScore(a) ||
            (b.popularity || 0) - (a.popularity || 0)
        )
    : [];


        addHistory(query);
        renderResults();

    } catch (error) {
        if (error.name === "AbortError") return;

        showMessage(
            "تعذر الاتصال بالخدمة. تحقق من الإنترنت وإعدادات الاتصال.",
            true
        );

    } finally {
        if (searchController === controller) {
            $("loading").hidden = true;
            $("searchBtn").disabled = false;
        }
    }
}

function showMessage(text, error = false) {
    $("message").textContent = text;
    $("message").hidden = false;
    $("message").classList.toggle("error", error);
}

function renderResults() {
    const filter = $("typeFilter").value;

    const results = searchResults.filter(item =>
        filter === "all" || item.media_type === filter
    );

    $("resultsSection").hidden = false;
    $("resultsCount").textContent = `${results.length} نتيجة`;

    renderGrid("resultsGrid", results);
}

$("typeFilter").addEventListener("change", () => {
    if (!$("resultsSection").hidden) renderResults();
});

/* بطاقات الأفلام والمسلسلات */

function renderGrid(gridId, items) {
    const grid = $(gridId);

    grid.replaceChildren();

    if (!items.length) {
        grid.innerHTML = `
            <div class="empty-state">
                لا توجد نتائج أو عناصر محفوظة.
            </div>
        `;
        return;
    }

    items.forEach(item => {
        const card = document.createElement("article");
        card.className = "movie-card";

        const poster = imageURL(item.poster_path);
        const title = escapeHTML(titleOf(item));
        const original = escapeHTML(originalTitle(item));
        const type = item.media_type === "tv" ? "مسلسل" : "فيلم";

        card.innerHTML = `
            <span class="media-badge">${type}</span>

            ${poster ? `
                <img class="movie-poster"
                     src="${poster}"
                     alt="${title}"
                     loading="lazy">
            ` : `
                <div class="poster-placeholder">🎬</div>
            `}

            <div class="movie-info">
                <div class="movie-title">${title}</div>
                <div class="original-title" dir="auto">
                    ${original}
                </div>

                <div class="movie-meta">
                    <span>${escapeHTML(yearOf(item))}</span>
                    <span class="rating">⭐ ${ratingOf(item)}</span>
                </div>

                <div class="movie-actions">
                    <button class="details-btn">
                        أين أشاهد؟
                    </button>

                    <button class="favorite-btn
                        ${isSaved(favorites, item) ? "active" : ""}"
                        aria-label="المفضلة"
                        aria-pressed="${isSaved(favorites, item)}">
                        ${isSaved(favorites, item) ? "❤️" : "🤍"}
                    </button>

                    <button class="watchlist-btn
                        ${isSaved(watchlist, item) ? "active" : ""}"
                        aria-label="أشاهد لاحقاً"
                        aria-pressed="${isSaved(watchlist, item)}">
                        🔖
                    </button>
                </div>
            </div>
        `;

        card.querySelector(".details-btn")
            .addEventListener("click", () => showDetails(item));

        card.querySelector(".movie-poster, .poster-placeholder")
            ?.addEventListener("click", () => showDetails(item));

        card.querySelector(".favorite-btn")
            .addEventListener("click", () => {
                toggleSaved("favorites", item);
            });

        card.querySelector(".watchlist-btn")
            .addEventListener("click", () => {
                toggleSaved("watchlist", item);
            });

        grid.appendChild(card);
    });
}

/* المفضلة والمشاهدة لاحقاً */

function toggleSaved(type, item) {
    let list = type === "favorites" ? favorites : watchlist;

    if (isSaved(list, item)) {
        list = list.filter(x => itemKey(x) !== itemKey(item));
    } else {
        list = [item, ...list];
    }

    if (type === "favorites") {
        favorites = list;
        save("wtw_favorites", list);
    } else {
        watchlist = list;
        save("wtw_watchlist", list);
    }

    if (!$("resultsSection").hidden) renderResults();

    renderGrid("favoritesGrid", favorites);
    renderGrid("watchlistGrid", watchlist);
}

/* تفاصيل الفيلم والمنصات */

async function showDetails(item) {
    detailsController?.abort();
    detailsController = new AbortController();
    const controller = detailsController;

    const modal = $("detailsModal");
    const content = $("detailsContent");
    const poster = imageURL(item.poster_path);
    const country = $("countrySelect").value;

    const countryName = $("countrySelect")
        .selectedOptions[0].textContent;

    content.innerHTML = `
        <div class="details-header">
            ${poster ? `
                <img class="details-poster"
                     src="${poster}"
                     alt="${escapeHTML(titleOf(item))}">
            ` : ""}

            <div class="details-info">
                <h2>${escapeHTML(titleOf(item))}</h2>

                <p class="original-title" dir="auto">
                    ${escapeHTML(originalTitle(item))}
                </p>

                <p>
                    ${escapeHTML(yearOf(item))}
                    • ⭐ ${ratingOf(item)}
                    • ${item.media_type === "tv" ? "مسلسل" : "فيلم"}
                </p>

                <p class="details-overview">
                    ${escapeHTML(item.overview || "لا توجد نبذة متاحة.")}
                </p>
            </div>
        </div>

        <h3>منصات المشاهدة</h3>
        <p>${escapeHTML(countryName)}</p>

        <div id="providerResults">
            <div class="loading">
                <div class="spinner"></div>
                جاري البحث عن المنصات...
            </div>
        </div>
    `;

    if (!modal.open) modal.showModal();

    try {
        const data = await apiRequest("/providers", {
            id: item.id,
            type: item.media_type,
            country
        }, controller.signal);

        if (controller.signal.aborted) return;

        renderProviders(data.providers);

    } catch (error) {
        if (error.name === "AbortError") return;

        $("providerResults").innerHTML = `
            <div class="message error">
                تعذر جلب منصات المشاهدة. حاول مرة أخرى.
            </div>
        `;
    }
}

function renderProviders(providers) {
    const target = $("providerResults");

    const categories = [
        ["flatrate", "📺 متوفر ضمن الاشتراك"],
        ["free", "🆓 مشاهدة مجانية"],
        ["ads", "📢 مشاهدة مجانية مع إعلانات"],
        ["rent", "💳 متوفر للإيجار"],
        ["buy", "🛒 متوفر للشراء"]
    ];

    let html = "";

    categories.forEach(([key, label]) => {
        const list = providers?.[key];

        if (!Array.isArray(list) || !list.length) return;

        html += `
            <section class="provider-section">
                <h3>${label}</h3>
                <div class="providers-grid">
                    ${list.map(provider => {
                        const logo = imageURL(provider.logo_path, "w185");
                        const name = escapeHTML(provider.provider_name);

                        return `
                            <div class="provider-card">
                                ${logo ? `
                                    <img src="${logo}" alt="${name}">
                                ` : "📺"}
                                <span dir="auto">${name}</span>
                            </div>
                        `;
                    }).join("")}
                </div>
            </section>
        `;
    });

    if (!html) {
        html = `
            <div class="empty-state">
                لا توجد بيانات مشاهدة متاحة لهذا العمل
                في الدولة المحددة حالياً.
            </div>
        `;
    }

    try {
        const link = new URL(providers?.link);

        if (
            link.protocol === "https:" &&
            link.hostname === "www.themoviedb.org"
        ) {
            html += `
                <a class="watch-link"
                   href="${escapeHTML(link.href)}"
                   target="_blank"
                   rel="noopener noreferrer">
                    عرض تفاصيل المشاهدة ↗
                </a>
            `;
        }
    } catch {
        // لا يوجد رابط مشاهدة صالح
    }

    html += `
        <p class="source-note">
            بيانات المنصات من JustWatch عبر TMDB.
            قد تتغير حسب الدولة والوقت.
        </p>
    `;

    target.innerHTML = html;
}

$("closeModal").addEventListener("click", () => {
    $("detailsModal").close();
});

$("detailsModal").addEventListener("close", () => {
    detailsController?.abort();
});

$("detailsModal").addEventListener("click", event => {
    if (event.target === $("detailsModal")) {
        $("detailsModal").close();
    }
});

/* سجل البحث */

function addHistory(query) {
    history = history.filter(item =>
        item.query.toLowerCase() !== query.toLowerCase()
    );

    history.unshift({
        query,
        date: new Date().toISOString()
    });

    history = history.slice(0, 30);

    save("wtw_history", history);
}

function renderHistory() {
    const list = $("historyList");

    list.replaceChildren();

    if (!history.length) {
        list.innerHTML = `
            <div class="empty-state">
                لا يوجد سجل بحث حتى الآن.
            </div>
        `;
        return;
    }

    history.forEach(item => {
        const row = document.createElement("div");
        row.className = "history-item";

        const info = document.createElement("div");

        const title = document.createElement("strong");
        title.textContent = item.query;

        const date = document.createElement("div");
        date.className = "original-title";
        date.textContent = new Date(item.date)
            .toLocaleString("ar-SA");

        info.append(title, date);

        const btn = document.createElement("button");
        btn.textContent = "بحث";

        btn.addEventListener("click", () => {
            showView("home");
            $("searchInput").value = item.query;
            searchMovies(item.query);
        });

        row.append(info, btn);
        list.appendChild(row);
    });
}

$("clearHistory").addEventListener("click", () => {
    if (confirm("هل تريد مسح سجل البحث بالكامل؟")) {
        history = [];
        save("wtw_history", history);
        renderHistory();
    }
});

/* حفظ الدولة المفضلة */

const savedCountry = load("wtw_country", "SA");

if (Array.from($("countrySelect").options)
    .some(option => option.value === savedCountry)) {
    $("countrySelect").value = savedCountry;
}

$("countrySelect").addEventListener("change", () => {
    save("wtw_country", $("countrySelect").value);
});

/* بدء تشغيل التطبيق */

showView("home");

/* تسجيل Service Worker */

if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
        navigator.serviceWorker
            .register("./sw.js")
            .then(() => {
                console.log("Service Worker registered");
            })
            .catch(error => {
                console.warn("Service Worker error:", error);
            });
    });
}
