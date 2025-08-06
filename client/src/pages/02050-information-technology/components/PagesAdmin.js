import React, { useEffect, useMemo, useState } from "react";
import settingsManager from "@common/js/ui/00200-ui-display-settings.js";

/**
 * Pages Administration
 * - Lists current accordion sections/links from the last loaded menu (persisted in localStorage by our component)
 * - Allows toggling visibility per link via UIDisplaySettingsManager
 * - Persists to ui_display_settings where available
 *
 * Note: The AccordionComponent runs in the app and fetches sections.
 * We cache the last loaded sections in localStorage so this page can render controls.
 * If no cache is present yet, we show an info message.
 */
export default function PagesAdmin() {
  const [items, setItems] = useState([]);
  const [managerReady, setManagerReady] = useState(false);
  const [filter, setFilter] = useState("");

  useEffect(() => {
    // Ensure settings manager is initialized
    (async () => {
      try {
        await settingsManager.initialize();
      } catch (_) {}
      setManagerReady(true);
    })();

    // Load cached sections captured by the accordion component if available
    try {
      const cached = localStorage.getItem("accordion:last-sections");
      if (cached) {
        const parsed = JSON.parse(cached);
        // Flatten sections -> links and subsections -> links
        const flat = [];
        parsed.forEach((sec) => {
          if (Array.isArray(sec.links)) {
            sec.links.forEach((l) =>
              flat.push({
                kind: "link",
                sectionId: sec.id,
                sectionTitle: sec.title,
                id: l.id || `${sec.id}-link-${l.title}`,
                title: l.title,
                url: l.url || "#",
              })
            );
          }
          if (sec.subsections) {
            Object.values(sec.subsections).forEach((sub) => {
              if (Array.isArray(sub.links)) {
                sub.links.forEach((l) =>
                  flat.push({
                    kind: "sublink",
                    sectionId: sub.id,
                    sectionTitle: `${sec.title} / ${sub.title}`,
                    id: l.id || `${sub.id}-link-${l.title}`,
                    title: l.title,
                    url: l.url || "#",
                  })
                );
              }
            });
          }
        });
        setItems(flat);
      }
    } catch (e) {
      console.warn("[PagesAdmin] Failed to load cached sections:", e);
    }
  }, []);

  const filtered = useMemo(() => {
    if (!filter) return items;
    const f = filter.toLowerCase();
    return items.filter(
      (i) =>
        (i.title && i.title.toLowerCase().includes(f)) ||
        (i.id && String(i.id).toLowerCase().includes(f)) ||
        (i.sectionTitle && i.sectionTitle.toLowerCase().includes(f))
    );
  }, [items, filter]);

  const toggle = async (id, next) => {
    try {
      await settingsManager.setOptionVisibility(id, next);
      // No need to re-fetch; checkbox reflects state
    } catch (e) {
      console.error("[PagesAdmin] Failed to set visibility:", e);
    }
  };

  const isVisible = (id) => {
    try {
      // If the option is not set, default visible = true
      return settingsManager.isOptionVisible(id) !== false;
    } catch {
      return true;
    }
  };

  return (
    <div style={{ padding: 24 }}>
      <h1>Pages Administration</h1>
      {!managerReady && (
        <div style={{ marginBottom: 16, color: "#666" }}>Initializing settings manager…</div>
      )}
      <p style={{ marginTop: 0, color: "#555" }}>
        Toggle the visibility of links in the accordion. Changes persist to the UI display settings table when available.
      </p>

      <div style={{ margin: "16px 0" }}>
        <input
          type="text"
          placeholder="Filter by title, id, or section…"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          style={{ padding: 8, width: 360 }}
        />
      </div>

      {items.length === 0 ? (
        <div style={{ padding: 16, background: "#fffbe6", border: "1px solid #ffe58f" }}>
          No cached menu data found yet. Open the accordion at least once to load sections, then return here.
        </div>
      ) : (
        <div style={{ borderTop: "1px solid #eee" }}>
          {filtered.map((i) => {
            const visible = isVisible(i.id);
            return (
              <div
                key={`${i.sectionId}-${i.id}`}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: "10px 0",
                  borderBottom: "1px solid #f0f0f0",
                }}
              >
                <div>
                  <div style={{ fontWeight: 600 }}>{i.title}</div>
                  <div style={{ fontSize: 12, color: "#666" }}>
                    ID: {i.id} • Section: {i.sectionTitle} • URL: {i.url}
                  </div>
                </div>
                <label style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <input
                    type="checkbox"
                    checked={visible}
                    onChange={(e) => toggle(i.id, e.target.checked)}
                  />
                  Visible
                </label>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
