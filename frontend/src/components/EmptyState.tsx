export function EmptyState({ message }: { message: string }) {
  return <p className="feed-empty" role="status">{message}</p>;
}
