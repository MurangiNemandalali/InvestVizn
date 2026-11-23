import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { PageHeader, Panel } from "../components/ui";
import { externalLinks, LINK_CATEGORIES, workspaceShortcuts } from "../data/quickLinks";
import { navItems } from "../navigation";
import styles from "./QuickLinksPage.module.css";

const STORAGE_KEY = "investvizn.quickLinks";
const MY_LINKS = "mine";

function readPrefs() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return { pinned: saved?.pinned ?? [], custom: saved?.custom ?? [] };
  } catch {
    return { pinned: [], custom: [] };
  }
}

function normaliseUrl(raw) {
  const value = raw.trim();
  try {
    const url = new URL(/^[a-z][a-z\d+.-]*:/i.test(value) ? value : `https://${value}`);
    return ["http:", "https:"].includes(url.protocol) && url.hostname.includes(".") ? url.href : null;
  } catch {
    return null;
  }
}

function matches(query, ...fields) {
  return !query || fields.some((f) => f?.toLowerCase().includes(query));
}

function ExternalCard({ link, pinned, onTogglePin, onRemove }) {
  return (
    <li className={styles.card}>
      <a href={link.url} target="_blank" rel="noopener noreferrer" className={styles.cardLink}>
        <span className={styles.cardName}>
          {link.name} <span aria-hidden="true">↗</span>
        </span>
        {link.description && <span className={styles.cardDesc}>{link.description}</span>}
        <span className={styles.host}>{new URL(link.url).hostname.replace(/^www\./, "")}</span>
      </a>
      <div className={styles.cardActions}>
        <button
          type="button"
          className={`${styles.iconButton} ${pinned ? styles.pinned : ""}`}
          aria-pressed={pinned}
          aria-label={pinned ? `Unpin ${link.name}` : `Pin ${link.name}`}
          title={pinned ? "Unpin" : "Pin to favourites"}
          onClick={() => onTogglePin(link.id)}
        >
          ★
        </button>
        {onRemove && (
          <button
            type="button"
            className={styles.iconButton}
            aria-label={`Remove ${link.name}`}
            title="Remove link"
            onClick={() => onRemove(link.id)}
          >
            ✕
          </button>
        )}
      </div>
    </li>
  );
}

function AddLinkForm({ onAdd }) {
  const [name, setName] = useState("");
  const [url, setUrl] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState("");

  function handleSubmit(event) {
    event.preventDefault();
    const href = normaliseUrl(url);
    if (!href) {
      setError("Enter a valid web address, e.g. https://example.com");
      return;
    }
    onAdd({ name: name.trim() || new URL(href).hostname, url: href, description: description.trim() });
    setName("");
    setUrl("");
    setDescription("");
    setError("");
  }

  return (
    <form className={styles.addForm} onSubmit={handleSubmit}>
      <input aria-label="Link name" placeholder="Name (e.g. Research portal)" value={name} onChange={(e) => setName(e.target.value)} />
      <input
        aria-label="Web address"
        placeholder="Web address *"
        value={url}
        onChange={(e) => setUrl(e.target.value)}
        required
      />
      <input
        aria-label="Description"
        placeholder="Description (optional)"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
      />
      <button type="submit" className={styles.primary}>
        + Add link
      </button>
      {error && (
        <p className={styles.error} role="alert">
          {error}
        </p>
      )}
    </form>
  );
}

function QuickLinksPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [prefs, setPrefs] = useState(readPrefs);
  const query = (searchParams.get("q") ?? "").trim().toLowerCase();
  const category = searchParams.get("cat") ?? "";

  function updateParam(key, value) {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value);
    else next.delete(key);
    setSearchParams(next, { replace: true });
  }

  function savePrefs(next) {
    setPrefs(next);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  }

  const togglePin = (id) =>
    savePrefs({
      ...prefs,
      pinned: prefs.pinned.includes(id) ? prefs.pinned.filter((p) => p !== id) : [...prefs.pinned, id],
    });
  const addLink = (link) => savePrefs({ ...prefs, custom: [...prefs.custom, { id: crypto.randomUUID(), ...link }] });
  const removeLink = (id) =>
    savePrefs({ pinned: prefs.pinned.filter((p) => p !== id), custom: prefs.custom.filter((l) => l.id !== id) });

  const customIds = new Set(prefs.custom.map((l) => l.id));
  const allLinks = [...externalLinks, ...prefs.custom.map((l) => ({ ...l, category: MY_LINKS }))];
  const visible = allLinks.filter((l) => matches(query, l.name, l.description, l.url));
  const pinnedLinks = prefs.pinned.map((id) => visible.find((l) => l.id === id)).filter(Boolean);
  const byCategory = Object.groupBy(visible, (l) => l.category);

  const pages = navItems.filter((p) => p.to !== "/links" && matches(query, p.label, p.description));
  const shortcuts = workspaceShortcuts.filter((s) => matches(query, s.label));
  const showWorkspace = !category || category === "workspace";
  const categories = [...LINK_CATEGORIES, { id: MY_LINKS, label: "My links", icon: "⭐" }].filter(
    (c) => !category || category === c.id,
  );
  const nothingFound =
    query &&
    !pages.length &&
    !shortcuts.length &&
    categories.every((c) => !byCategory[c.id]?.length);

  const renderCard = (link) => (
    <ExternalCard
      key={link.id}
      link={link}
      pinned={prefs.pinned.includes(link.id)}
      onTogglePin={togglePin}
      onRemove={customIds.has(link.id) ? removeLink : undefined}
    />
  );

  return (
    <>
      <PageHeader
        title="Quick Links"
        subtitle="Jump to any InvestVizn page, or open the external sites portfolio managers rely on every day."
      />

      <div className={styles.toolbar}>
        <input
          type="search"
          className={styles.search}
          aria-label="Search links"
          placeholder="Search links, e.g. Fed, CPI, filings…"
          value={searchParams.get("q") ?? ""}
          onChange={(e) => updateParam("q", e.target.value)}
        />
        <div className={styles.chips} role="group" aria-label="Category">
          {[{ id: "", label: "All" }, { id: "workspace", label: "InvestVizn" }, ...LINK_CATEGORIES, { id: MY_LINKS, label: "My links" }].map(
            (c) => (
              <button
                key={c.id || "all"}
                type="button"
                aria-pressed={category === c.id}
                className={category === c.id ? styles.chipActive : ""}
                onClick={() => updateParam("cat", c.id)}
              >
                {c.label}
              </button>
            ),
          )}
        </div>
      </div>

      {nothingFound && <p className={styles.empty}>No links match “{searchParams.get("q")}”.</p>}

      {!category && pinnedLinks.length > 0 && (
        <Panel title="★ Pinned" className={styles.section}>
          <ul className={styles.grid}>{pinnedLinks.map(renderCard)}</ul>
        </Panel>
      )}

      {showWorkspace && (pages.length > 0 || shortcuts.length > 0) && (
        <Panel title="InvestVizn workspace" className={styles.section}>
          {pages.length > 0 && (
            <ul className={styles.grid}>
              {pages.map((p) => (
                <li key={p.to}>
                  <Link to={p.to} className={`${styles.card} ${styles.cardLink} ${styles.pageCard}`}>
                    <span className={styles.cardName}>
                      <span aria-hidden="true">{p.icon}</span> {p.label}
                    </span>
                    <span className={styles.cardDesc}>{p.description}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
          {shortcuts.length > 0 && (
            <div className={styles.shortcuts}>
              <span className={styles.shortcutLabel}>Shortcuts</span>
              {shortcuts.map((s) => (
                <Link key={s.to} to={s.to} className={styles.shortcut}>
                  <span aria-hidden="true">{s.icon}</span> {s.label}
                </Link>
              ))}
            </div>
          )}
        </Panel>
      )}

      {categories.map((c) => {
        const links = byCategory[c.id] ?? [];
        const isMine = c.id === MY_LINKS;
        if (!links.length && !(isMine && !query)) return null;
        return (
          <Panel key={c.id} title={`${c.icon} ${c.label}`} className={styles.section}>
            {links.length > 0 ? (
              <ul className={styles.grid}>{links.map(renderCard)}</ul>
            ) : (
              <p className={styles.hint}>Add your own sites, such as internal research portals, custodians or data providers.</p>
            )}
            {isMine && <AddLinkForm onAdd={addLink} />}
          </Panel>
        );
      })}

      <p className={styles.footnote}>
        External sites open in a new tab. Pins and your own links are saved in this browser only.
      </p>
    </>
  );
}

export default QuickLinksPage;
