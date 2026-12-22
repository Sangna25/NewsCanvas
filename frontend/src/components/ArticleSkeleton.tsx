export function ArticleSkeleton({ featured = false }: { featured?: boolean }) {
  return <div role="status" aria-label="Loading stories">
    {featured && <div className="story skeleton story-featured" />}
    <div className="story-grid">
      {[1, 2, 3].map(id => <div key={id} className="story skeleton" />)}
    </div>
  </div>;
}
