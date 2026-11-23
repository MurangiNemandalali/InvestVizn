import { Link, useSearchParams } from "react-router-dom";
import { PageHeader, Panel, StatusMessage } from "../components/ui";
import useAsyncData from "../hooks/useAsyncData";
import useNow from "../hooks/useNow";
import { getNews } from "../services/dataService";
import styles from "./NewsPage.module.css";

function timeAgo(iso, now) {
  const minutes = Math.round((now - new Date(iso).getTime()) / 60_000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes}m ago`;
  if (minutes < 24 * 60) return `${Math.round(minutes / 60)}h ago`;
  return new Date(iso).toLocaleDateString(undefined, { day: "numeric", month: "short" });
}

function SourceBadge({ source }) {
  return (
    <span className={styles.source} style={{ "--source-color": source.color }}>
      {source.name}
    </span>
  );
}

function ArticleMeta({ article, sources, now }) {
  return (
    <div className={styles.meta}>
      <SourceBadge source={sources[article.source]} />
      <span>{article.category}</span>
      <span>·</span>
      <time dateTime={article.publishedAt} title={new Date(article.publishedAt).toLocaleString()}>
        {timeAgo(article.publishedAt, now)}
      </time>
      <span>·</span>
      <span>{article.readMinutes} min read</span>
    </div>
  );
}

function NewsPage() {
  const { data, loading, error } = useAsyncData(getNews);
  const [searchParams, setSearchParams] = useSearchParams();
  const now = useNow();
  if (!data) return <StatusMessage loading={loading} error={error} />;

  const feed = data.feeds.find((f) => f.id === searchParams.get("feed")) ?? data.feeds[0];
  const sourceFilter = searchParams.get("source") ?? "";
  const query = (searchParams.get("q") ?? "").trim().toLowerCase();

  function updateParams(changes) {
    const next = new URLSearchParams(searchParams);
    Object.entries(changes).forEach(([key, value]) => (value ? next.set(key, value) : next.delete(key)));
    setSearchParams(next, { replace: true });
  }

  const feedArticles = data.articles
    .filter((a) => a.feed === feed.id)
    .toSorted((a, b) => b.publishedAt.localeCompare(a.publishedAt));
  const feedSources = [...new Set(feedArticles.map((a) => a.source))];
  const visible = feedArticles.filter(
    (a) =>
      (!sourceFilter || a.source === sourceFilter) &&
      (!query || [a.title, a.summary, a.category, ...a.tags].some((f) => f.toLowerCase().includes(query))),
  );
  const isFiltered = Boolean(sourceFilter || query);
  const featured = isFiltered ? null : visible.find((a) => a.featured);
  const rest = visible.filter((a) => a !== featured);

  const tagCounts = Object.entries(
    feedArticles.flatMap((a) => a.tags).reduce((acc, tag) => ({ ...acc, [tag]: (acc[tag] ?? 0) + 1 }), {}),
  )
    .toSorted((a, b) => b[1] - a[1])
    .slice(0, 10);

  return (
    <>
      <PageHeader
        title="News"
        subtitle="General headlines and market news from publishers such as Bloomberg, Reuters and the FT, in one place."
        isSample={data.isSample}
      />

      <div className={styles.tabs} role="tablist">
        {data.feeds.map((f) => (
          <button
            key={f.id}
            type="button"
            role="tab"
            aria-selected={f.id === feed.id}
            className={f.id === feed.id ? styles.tabActive : ""}
            onClick={() => setSearchParams(f.id === data.feeds[0].id ? {} : { feed: f.id }, { replace: true })}
          >
            <span aria-hidden="true">{f.icon}</span> {f.label}
          </button>
        ))}
      </div>
      <p className={styles.feedDesc}>{feed.description}</p>

      <div className={styles.toolbar}>
        <input
          type="search"
          aria-label="Search news"
          placeholder="Search headlines, e.g. Fed, rand, private credit…"
          value={searchParams.get("q") ?? ""}
          onChange={(e) => updateParams({ q: e.target.value })}
        />
        <div className={styles.chips} role="group" aria-label="Source">
          <button
            type="button"
            aria-pressed={!sourceFilter}
            className={!sourceFilter ? styles.chipActive : ""}
            onClick={() => updateParams({ source: "" })}
          >
            All sources
          </button>
          {feedSources.map((id) => (
            <button
              key={id}
              type="button"
              aria-pressed={sourceFilter === id}
              className={sourceFilter === id ? styles.chipActive : ""}
              onClick={() => updateParams({ source: id })}
            >
              {data.sources[id].name}
            </button>
          ))}
        </div>
      </div>

      <div className={styles.layout}>
        <div className={styles.main}>
          {featured && (
            <article className={styles.featured}>
              <span className={styles.featuredLabel}>Top story</span>
              <h2>{featured.title}</h2>
              <p>{featured.summary}</p>
              <ArticleMeta article={featured} sources={data.sources} now={now} />
              <a
                className={styles.readLink}
                href={data.sources[featured.source].url}
                target="_blank"
                rel="noopener noreferrer"
              >
                Visit {data.sources[featured.source].name} ↗
              </a>
            </article>
          )}

          {rest.length > 0 ? (
            <ul className={styles.list}>
              {rest.map((a) => (
                <li key={a.id} className={styles.item}>
                  <ArticleMeta article={a} sources={data.sources} now={now} />
                  <h3>{a.title}</h3>
                  <p>{a.summary}</p>
                  <div className={styles.itemFooter}>
                    <div className={styles.tags}>
                      {a.tags.map((tag) => (
                        <button key={tag} type="button" onClick={() => updateParams({ q: tag, source: "" })}>
                          #{tag}
                        </button>
                      ))}
                    </div>
                    <a href={data.sources[a.source].url} target="_blank" rel="noopener noreferrer">
                      Visit {data.sources[a.source].name} ↗
                    </a>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            !featured && <p className={styles.empty}>No headlines match your filters.</p>
          )}
        </div>

        <aside className={styles.side}>
          <Panel title="Trending topics">
            <div className={styles.tags}>
              {tagCounts.map(([tag, count]) => (
                <button key={tag} type="button" onClick={() => updateParams({ q: tag, source: "" })}>
                  #{tag} <span className={styles.count}>{count}</span>
                </button>
              ))}
            </div>
          </Panel>
          <Panel title="Sources">
            <ul className={styles.sourceList}>
              {feedSources.map((id) => (
                <li key={id}>
                  <SourceBadge source={data.sources[id]} />
                  <span className={styles.count}>{feedArticles.filter((a) => a.source === id).length} stories</span>
                </li>
              ))}
            </ul>
            <p className={styles.note}>
              Sample headlines for illustration only; they are not real articles. More sites are on{" "}
              <Link to="/links?cat=markets">Quick Links</Link>.
            </p>
          </Panel>
        </aside>
      </div>
    </>
  );
}

export default NewsPage;
