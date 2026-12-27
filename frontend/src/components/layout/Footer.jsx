
import { ExternalLink } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function Footer() {
  return (
    <footer className="mt-10 border-t border-slate-200 px-4 py-8">

      <div className="flex flex-col items-center gap-2 text-center">

        <p className="text-sm font-medium text-slate-700">
          Made with ❤️ by Prashant
        </p>

        <p className="text-xs text-slate-400">
          Built for better product decisions.
        </p>

        <div className="mt-3 flex flex-wrap items-center justify-center gap-3 text-xs text-slate-500">

          <a
            href="https://github.com/PrashantSharmaIt/signalstack-ai"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 hover:text-indigo-600"
          >
            GitHub
            <ExternalLink size={11} />
          </a>

          <span className="text-slate-300">·</span>

          <a
            href="https://github.com/PrashantSharmaIt/signalstack-ai#readme"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-indigo-600"
          >
            Documentation
          </a>

          <span className="text-slate-300">·</span>

          <Link
            to="/settings"
            className="hover:text-indigo-600"
          >
            About
          </Link>

          <span className="text-slate-300">·</span>

          <span className="rounded-md bg-slate-100 px-2 py-1 font-medium text-slate-500">
            v0.1
          </span>

        </div>

        <p className="mt-3 text-[11px] text-slate-400">
          SignalStack AI — Product Intelligence Platform
        </p>

      </div>

    </footer>
  )
}
