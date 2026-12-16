export default function ErrorState({
  message,
  onRetry,
}: {
  message: string;
  onRetry?: () => void;
}) {
  return (
    <div className="notice" role="alert">
      <h3>Something went wrong.</h3>

      <p>{message}</p>

      {onRetry && (
        <button className="btn btn--small" onClick={onRetry}>
          Try again
        </button>
      )}
    </div>
  );
}
