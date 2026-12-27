import { NavLink } from 'react-router-dom'
import {
  AudioLines,
  LayoutDashboard,
  Inbox,
  Layers3,
  ListFilter,
  MessageSquare,
  Upload,
  Activity,
  Settings,
  ChevronsUpDown,
  CircleHelp,
} from 'lucide-react'

const workspace = [
  { label: 'Overview', path: '/', icon: LayoutDashboard },
  { label: 'Feedback Inbox', path: '/feedback', icon: Inbox },
  { label: 'Issue Clusters', path: '/clusters', icon: Layers3 },
  { label: 'Prioritization', path: '/priorities', icon: ListFilter },
  { label: 'AI Copilot', path: '/copilot', icon: MessageSquare },
]

const management = [
  { label: 'Import Feedback', path: '/import', icon: Upload },
  { label: 'Processing Logs', path: '/logs', icon: Activity },
  { label: 'Settings', path: '/settings', icon: Settings },
]

function NavSection({ title, items }) {
  return (
    <div className="mb-7">
      <p className="px-3 mb-2 text-[10px] font-semibold
        tracking-wider uppercase text-slate-400">
        {title}
      </p>

      <div className="space-y-0.5">
        {items.map(({ label, path, icon: Icon }) => (
          <NavLink
            key={path}
            to={path}
            end={path === '/'}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5
              rounded-md text-[13px] font-medium
              transition-colors ${
                isActive
                  ? 'bg-brand-50 text-brand-600'
                  : 'text-slate-600 hover:bg-slate-100'
              }`
            }
          >
            <Icon size={17} strokeWidth={1.8} />
            {label}
          </NavLink>
        ))}
      </div>
    </div>
  )
}

export default function Sidebar() {
  return (
    <aside className="w-[244px] shrink-0 h-screen sticky
      top-0 bg-white border-r border-slate-200
      flex flex-col">

      <div className="h-[72px] px-5 flex items-center
        gap-3 border-b border-slate-100">

        <div className="w-9 h-9 rounded-lg bg-brand-600
          text-white flex items-center justify-center">
          <AudioLines size={22} strokeWidth={2} />
        </div>

        <div>
          <h1 className="text-[16px] font-semibold
            tracking-tight text-slate-900">
            SignalStack
          </h1>
          <p className="text-[10px] text-slate-500">
            Product Intelligence
          </p>
        </div>
      </div>

      <div className="px-3 py-4">
        <div className="flex items-center gap-3 p-2.5
          rounded-lg border border-slate-200">

          <div className="w-8 h-8 rounded-md bg-slate-100
            flex items-center justify-center
            font-semibold text-slate-600">
            S
          </div>

          <div className="flex-1 min-w-0">
            <p className="text-xs font-semibold">
              Product Workspace
            </p>
            <p className="text-[11px] text-slate-500">
              Demo environment
            </p>
          </div>

          <ChevronsUpDown size={14}
            className="text-slate-400" />
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-3">
        <NavSection title="Workspace" items={workspace} />
        <NavSection title="Management" items={management} />
      </nav>

      <div className="border-t border-slate-200 p-4">
        <div className="flex items-center gap-2
          text-xs text-slate-500 mb-4">
          <CircleHelp size={15} />
          SignalStack v0.1
        </div>

        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full
            bg-brand-50 text-brand-600 flex
            items-center justify-center font-semibold">
            PS
          </div>

          <div>
            <p className="text-xs font-semibold">
              Prashant Sharma
            </p>
            <p className="text-[11px] text-slate-500">
              Product Workspace
            </p>
          </div>
        </div>
      </div>
    </aside>
  )
}