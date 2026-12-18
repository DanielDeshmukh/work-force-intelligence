import { Link } from 'react-router-dom'

export function HomePage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-slate-950 px-4 text-center text-white">
      <h1 className="text-3xl font-semibold tracking-tight">Overseas Workforce Intelligence</h1>
      <p className="max-w-md text-sm text-slate-400">
        Vite + React + TypeScript + Tailwind CSS + React Router. Agent UI will be ported from{' '}
        <code className="text-emerald-400">index.html</code> next.
      </p>
      <Link
        to="/about"
        className="rounded-full bg-emerald-600 px-5 py-2 text-sm font-medium text-white hover:bg-emerald-500"
      >
        About
      </Link>
    </div>
  )
}