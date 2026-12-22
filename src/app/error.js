"use client";
export default function GlobalError({ reset }) {
  return (
    <div className="container-x flex min-h-[70vh] flex-col items-center justify-center text-center">
      <h1 className="text-3xl font-semibold text-wine-900">Something went wrong</h1>
      <p className="mt-2 text-ink/65">An unexpected error occurred. You can retry or return home.</p>
      <div className="mt-6 flex gap-3"><button onClick={reset} className="btn-primary">Try again</button><a href="/" className="btn-outline">Back to home</a></div>
    </div>
  );
}