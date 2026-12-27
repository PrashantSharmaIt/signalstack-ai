
import { useEffect } from 'react'

import {
  Outlet,
  Link,
  useLocation,
  useNavigate,
} from 'react-router-dom'

import {
  ChevronRight,
  ArrowLeft,
  ArrowRight,
} from 'lucide-react'

import Sidebar from './Sidebar'
import Footer from './Footer'

const pageNames = {
  '/': 'Overview',
  '/feedback': 'Feedback Inbox',
  '/clusters': 'Issue Clusters',
  '/priorities': 'Prioritization',
  '/copilot': 'AI Copilot',
  '/import': 'Import Feedback',
  '/logs': 'Processing Logs',
  '/settings': 'Settings',
}

export default function AppLayout() {
  const location = useLocation()
  const navigate = useNavigate()

  const pathname = location.pathname

  const isConversation =
    pathname.startsWith('/copilot/chat/')

  const isCopilot =
    pathname === '/copilot' || isConversation

  const pageName = isConversation
    ? 'AI Copilot'
    : pageNames[pathname] || 'Workspace'

  useEffect(() => {
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: 'instant',
    })

    document.title =
      `${pageName} | SignalStack AI`

  }, [pathname, pageName])

  return (
    <div className="flex min-h-screen bg-slate-50">

      {/* Sidebar */}

      <Sidebar />

      {/* Main workspace */}

      <div className="flex min-w-0 flex-1 flex-col">

        {/* Top navigation */}

        <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between gap-4 border-b border-slate-200 bg-white px-6">

          <div className="flex min-w-0 items-center gap-4">

            {/* Navigation history */}

            <div className="flex shrink-0 items-center gap-1">

              <button
                type="button"
                onClick={() => navigate(-1)}
                title="Go back"
                aria-label="Go back"
                className="rounded-md p-2 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900"
              >
                <ArrowLeft size={17} />
              </button>

              <button
                type="button"
                onClick={() => navigate(1)}
                title="Go forward"
                aria-label="Go forward"
                className="rounded-md p-2 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900"
              >
                <ArrowRight size={17} />
              </button>

            </div>

            <div className="h-5 w-px shrink-0 bg-slate-200" />

            {/* Breadcrumb */}

            <nav
              aria-label="Breadcrumb"
              className="flex min-w-0 items-center gap-2 text-xs"
            >

              <Link
                to="/"
                className="shrink-0 text-slate-500 hover:text-indigo-600"
              >
                Workspace
              </Link>

              <ChevronRight
                size={14}
                className="shrink-0 text-slate-300"
              />

              {isConversation ? (

                <>
                  <Link
                    to="/copilot"
                    className="shrink-0 text-slate-500 hover:text-indigo-600"
                  >
                    AI Copilot
                  </Link>

                  <ChevronRight
                    size={14}
                    className="shrink-0 text-slate-300"
                  />

                  <span className="truncate font-medium text-slate-800">
                    Conversation
                  </span>
                </>

              ) : (

                <span className="truncate font-medium text-slate-800">
                  {pageName}
                </span>

              )}

            </nav>

          </div>

          {/* Environment and profile */}

          <div className="flex shrink-0 items-center gap-4">

            <div className="hidden items-center gap-2 rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1.5 sm:flex">

              <span className="h-1.5 w-1.5 rounded-full bg-indigo-500" />

              <span className="text-[11px] font-medium text-slate-600">
                Demo workspace
              </span>

            </div>

            <Link
              to="/settings"
              title="Workspace settings"
              className="flex h-8 w-8 items-center justify-center rounded-full bg-indigo-100 text-[11px] font-semibold text-indigo-700 transition-colors hover:bg-indigo-200"
            >
              PS
            </Link>

          </div>

        </header>

        {/* Page content */}

        <main className="mx-auto flex w-full max-w-[1600px] flex-1 flex-col px-5 py-6 lg:px-8 lg:py-8">

          <div className="min-w-0 flex-1">
            <Outlet />
          </div>

          {/* Keep Copilot chat layout independent */}

          {!isCopilot && pathname !== '/' && <Footer />}

        </main>

      </div>

    </div>
  )
}
