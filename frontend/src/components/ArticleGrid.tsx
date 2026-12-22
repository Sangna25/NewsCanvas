import type { ArticlePreview } from '../api/news.api';
import { ArticleCard } from './ArticleCard';

export function ArticleGrid({ articles, ranked }: { articles: ArticlePreview[]; ranked?: boolean }) {
  return <div className="story-grid">
    {articles.map((article, index) =>
      <ArticleCard key={article.id} article={article} rank={ranked ? index + 1 : undefined} />
    )}
  </div>;
}
