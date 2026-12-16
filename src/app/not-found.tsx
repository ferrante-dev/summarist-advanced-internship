import Link from "next/link";

export default function NotFound() {
  return (
    <main className="error-page">
      <div className="error-page__content">
        <h1 className="error-page__code">404</h1>

        <h2>Page not found</h2>

        <p>The page you&apos;re looking for doesn&apos;t exist or may have been moved.</p>

        <Link href="/" className="btn">
          Return home
        </Link>
      </div>
    </main>
  );
}
