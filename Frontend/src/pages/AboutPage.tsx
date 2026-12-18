import { Link } from 'react-router-dom'

export function AboutPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-slate-950 px-4 text-center text-white">
      <h1 className="text-2xl font-semibold">About</h1>
      <p className="text-sm text-slate-400">React shell for the WFI agent and screening flows.</p>
      <Link to="/" className="text-sm text-emerald-400 hover:underline">
        Back home
      </Link>
    </div>
  )
}