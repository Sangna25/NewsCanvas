import type { Theme } from "../api/user.api";
import { Link, useOutletContext, useParams } from "react-router";
import { ApiError } from "../api/client";
import { useArticle } from "../api/news.queries";
import { ArticleFooter } from "../components/ArticleFooter";
import { useReadingTracker } from "../hooks/useReadingTracker";
import "../styles/news.css";
import "../styles/article.css";

export function Article() {
  const theme = useOutletContext<Theme>();
  const editorial = theme === "Editorial";
  const { articleId = "" } = useParams();
  const id =
    /^[1-9]\d{0,9}$/.test(articleId) && Number(articleId) <= 2147483647
      ? Number(articleId)
      : null;
  const { data, error, isPending, isFetching, refetch } = useArticle(id);
  const article = data?.article;
  const missing = !id || (error instanceof ApiError && error.status === 404);
  useReadingTracker(missing ? undefined : article?.id);

  if (missing)
    return (
      <>
        <h1>Article not found</h1>
        <Link to="/home">Back to Home</Link>
      </>
    );
  if (isPending)
    return (
      <div
        className="story skeleton article-detail"
        role="status"
        aria-label="Loading article"
      />
    );

  const opening = article && (
    <>
      <div className="story-label">{article.category}</div>
      <h1>{article.title}</h1>
      {editorial && article.summary && article.summary !== article.summaryFull && (
        <p>{article.summary}</p>
      )}
      <ArticleFooter article={article} />
    </>
  );

  return (
    <>
      {error && (
        <p role="alert">
          {error.message}
          <button
            className="feed-button"
            disabled={isFetching}
            onClick={() => refetch()}
          >
            Retry
          </button>
        </p>
      )}
      {article && (
        <article className="story article-detail" key={article.id}>
          {editorial ? <header className="magazine-opening">{opening}</header> : theme === "Midnight" ? <header className="night-reading-title">{opening}</header> : opening}
          <small>AI-generated summary by CLSTR</small>
          <p className="article-summary">{article.summaryFull}</p>
          <details>
            <summary>Original Coverage ({article.sources.length})</summary>
            {article.sources.length === 0 ? (
              <p>No publisher links available.</p>
            ) : (
              <ul>
                {article.sources.map((source) => (
                  <li key={source.url}>
                    <strong>{source.sourceHost}</strong>
                    {/* _blank : new tab */}
                    <a
                      href={source.url}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {source.title || source.url}
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </details>
        </article>
      )}
    </>
  );
}
