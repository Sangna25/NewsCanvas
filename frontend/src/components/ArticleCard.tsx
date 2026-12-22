import { ArticleFooter } from './ArticleFooter';
import { Link } from 'react-router';
import type { ArticlePreview } from '../api/news.api';
import '../styles/news.css';

interface CardProps {
  article: ArticlePreview;
  rank?: number;
  featured?: boolean;
}

export function ArticleCard({ article, rank, featured }: CardProps) {
  return <article data-category={article.category} className={featured ? 'story story-featured' : 'story'}>
    <div className="story-label">
      {rank && <span className="story-rank">#{rank}</span>}
      <span>{article.category}</span>
    </div>
    <h2><Link to={`/article/${article.id}`}>{article.title}</Link></h2>
    <p>{article.summary}</p>
    <ArticleFooter article={article} />
  </article>;
}
