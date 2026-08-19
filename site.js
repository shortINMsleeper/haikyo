
(function () {
  const btn = document.querySelector("[data-menu]");
  const panel = document.querySelector("[data-menu-panel]");
  if (btn && panel) {
    btn.addEventListener("click", () => {
      const open = panel.classList.toggle("open");
      btn.setAttribute("aria-expanded", open ? "true" : "false");
      btn.setAttribute("aria-label", open ? "メニューを閉じる" : "メニューを開く");
    });
  }

  document.querySelectorAll("[data-filter]").forEach((b) => {
    b.addEventListener("click", () => {
      const cat = b.getAttribute("data-filter");
      document.querySelectorAll("[data-filter]").forEach((x) => x.classList.toggle("on", x === b));
      document.querySelectorAll("[data-cat]").forEach((card) => {
        const show = cat === "all" || card.getAttribute("data-cat") === cat;
        card.style.display = show ? "" : "none";
      });
      const n = [...document.querySelectorAll("[data-cat]")].filter((c) => c.style.display !== "none").length;
      const count = document.querySelector("[data-count]");
      if (count) count.textContent = n + " 件";
    });
  });

  const KEY_B = "zanei-bookmarks";
  const KEY_N = "zanei-notes";
  const read = (k, fallback) => {
    try { return JSON.parse(localStorage.getItem(k) || "") || fallback; } catch { return fallback; }
  };
  const write = (k, v) => localStorage.setItem(k, JSON.stringify(v));

  const slugEl = document.querySelector("[data-slug]");
  if (slugEl) {
    const slug = slugEl.getAttribute("data-slug");
    const saveBtn = document.querySelector("[data-save]");
    const form = document.querySelector("[data-note-form]");
    const list = document.querySelector("[data-notes]");
    const refresh = () => {
      const saved = read(KEY_B, []);
      if (saveBtn) saveBtn.textContent = saved.includes(slug) ? "記録済み" : "残す";
      const notes = read(KEY_N, []).filter((n) => n.slug === slug);
      if (list) {
        list.innerHTML = notes.length
          ? notes.map((n) => `<li class="note-box" style="margin-top:1rem"><p>${escapeHtml(n.body)}</p><p class="meta" style="margin-top:.75rem">${escapeHtml(n.at)}</p></li>`).join("")
          : `<p class="muted">この端末にメモはありません。</p>`;
      }
    };
    if (saveBtn) {
      saveBtn.addEventListener("click", () => {
        const saved = read(KEY_B, []);
        const i = saved.indexOf(slug);
        if (i >= 0) saved.splice(i, 1); else saved.unshift(slug);
        write(KEY_B, saved);
        refresh();
      });
    }
    if (form) {
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        const body = (form.querySelector("textarea") || {}).value.trim();
        if (!body) return;
        const notes = read(KEY_N, []);
        notes.unshift({ slug, body, at: new Date().toLocaleString("ja-JP") });
        write(KEY_N, notes);
        form.reset();
        refresh();
      });
    }
    refresh();
  }

  const journal = document.querySelector("[data-journal]");
  if (journal) {
    const saved = read(KEY_B, []);
    const notes = read(KEY_N, []);
    const siteBy = Object.fromEntries((window.ZANEI_SITES || []).map((s) => [s.slug, s]));
    const savedBox = journal.querySelector("[data-saved-list]");
    const noteBox = journal.querySelector("[data-all-notes]");
    if (savedBox) {
      savedBox.innerHTML = saved.length
        ? saved.map((slug) => {
            const s = siteBy[slug];
            if (!s) return "";
            return `<a class="saved" href="sites/${s.slug}.html"><img src="${s.cover}" alt=""><div><strong style="font-family:var(--font-display);font-size:1.125rem">${s.name}</strong><p class="meta" style="margin-top:.35rem">${s.prefecture} · ${s.closedYear}閉</p></div></a>`;
          }).join("")
        : `<p class="muted">図鑑から場所を開き、「残す」を押すとここに並びます。</p>`;
    }
    if (noteBox) {
      noteBox.innerHTML = notes.length
        ? notes.map((n) => {
            const s = siteBy[n.slug];
            return `<div class="principle"><p class="meta">${s ? s.name : n.slug} / ${escapeHtml(n.at)}</p><p style="margin-top:.5rem">${escapeHtml(n.body)}</p></div>`;
          }).join("")
        : `<p class="muted">まだ書いていません。</p>`;
    }
  }

  function escapeHtml(s) {
    return String(s)
      .replace(/&/g, "&" + "amp;")
      .replace(/</g, "&" + "lt;")
      .replace(/>/g, "&" + "gt;")
      .replace(/"/g, "&" + "quot;");
  }
})();
