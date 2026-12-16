export default function Skeleton({ className = "" }: { className?: string }) {
  return <div className={`skeleton ${className}`} aria-hidden="true" />;
}

export function BookSkeleton() {
  return (
    <div className="book-card book-card--loading" aria-hidden="true">
      <Skeleton className="skeleton--cover" />
      <Skeleton className="skeleton--line" />
      <Skeleton className="skeleton--short" />
      <Skeleton className="skeleton--line" />
    </div>
  );
}

export function DetailSkeleton() {
  return (
    <div className="detail-layout" role="status" aria-label="Loading book">
      <div>
        <Skeleton className="skeleton--heading" />
        <Skeleton className="skeleton--short" />

        {Array.from({ length: 7 }, (_, index) => (
          <Skeleton key={index} className="skeleton--line" />
        ))}
      </div>

      <Skeleton className="skeleton--detail-cover" />
    </div>
  );
}
