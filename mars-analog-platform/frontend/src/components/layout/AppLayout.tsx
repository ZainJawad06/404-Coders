import { useState } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import {
  Search,
  BarChart2,
  Map,
  Activity,
  BookOpen,
  Database,
  Cpu,
  ExternalLink,
  Settings,
  Menu,
  X,
} from 'lucide-react'

interface NavItem {
  label: string
  to: string
  icon: React.ReactNode
  badge?: string
}

const workspaceNav: NavItem[] = [
  { label: 'Analyze', to: '/analyze', icon: <Search size={16} /> },
  { label: 'Results', to: '/results', icon: <BarChart2 size={16} />, badge: '3' },
  { label: 'Map Explorer', to: '/map', icon: <Map size={16} /> },
  { label: 'Model Performance', to: '/performance', icon: <Activity size={16} /> },
  { label: 'Methodology & Glossary', to: '/methodology', icon: <BookOpen size={16} /> },
  { label: 'Datasets', to: '/datasets', icon: <Database size={16} /> },
  { label: 'Model Catalogue', to: '/models', icon: <Cpu size={16} /> },
]

function SidebarNavItem({ item }: { item: NavItem }) {
  return (
    <NavLink
      to={item.to}
      className={({ isActive }) =>
        `flex items-center gap-3 px-4 py-2 text-sm rounded-sm transition-colors relative group
        ${isActive
          ? 'bg-white/10 text-white border-l-2 border-mars-red pl-[14px]'
          : 'text-white/70 hover:bg-white/10 hover:text-white border-l-2 border-transparent pl-[14px]'
        }`
      }
    >
      <span className="flex-shrink-0">{item.icon}</span>
      <span className="flex-1 truncate">{item.label}</span>
      {item.badge && (
        <span className="ml-auto bg-mars-red text-white text-xs font-semibold rounded-full px-1.5 py-0.5 min-w-[20px] text-center">
          {item.badge}
        </span>
      )}
    </NavLink>
  )
}

function Sidebar({ onClose }: { onClose?: () => void }) {
  return (
    <div className="flex flex-col h-full bg-navy text-white">
      {/* Logo */}
      <div className="px-4 py-5 border-b border-white/10">
        <div className="flex items-center gap-3">
          {/* Mars terrain SVG icon */}
          <svg width="32" height="32" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
            <circle cx="16" cy="16" r="15" fill="#C11720" stroke="#679CBC" strokeWidth="1.5" />
            <path d="M4 20 Q8 14 12 18 Q16 22 20 15 Q24 8 28 12" stroke="#FEF1D5" strokeWidth="1.5" fill="none" strokeLinecap="round" />
            <path d="M6 24 Q10 20 14 22 Q18 24 22 19 Q26 14 28 18" stroke="#679CBC" strokeWidth="1" fill="none" strokeLinecap="round" />
            <circle cx="10" cy="12" r="2" fill="#FEF1D5" opacity="0.4" />
            <circle cx="22" cy="22" r="1.5" fill="#FEF1D5" opacity="0.3" />
          </svg>
          <div>
            <div className="text-white font-bold text-sm leading-tight tracking-wide">MARS ANALOG</div>
            <div className="text-white/70 text-xs leading-tight">INTELLIGENCE</div>
          </div>
          {onClose && (
            <button onClick={onClose} className="ml-auto text-white/60 hover:text-white lg:hidden">
              <X size={18} />
            </button>
          )}
        </div>
        <div className="mt-2 text-cream/60 text-[9px] uppercase tracking-widest font-mono">
          Terrain Analog Retrieval
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto py-4 space-y-1 px-2">
        {/* WORKSPACE */}
        <div className="px-2 mb-1 text-[9px] font-semibold uppercase tracking-widest text-white/40">
          Workspace
        </div>
        {workspaceNav.map((item) => (
          <SidebarNavItem key={item.to} item={item} />
        ))}
      </nav>

      {/* Bottom */}
      <div className="border-t border-white/10">
        <div className="px-4 py-2 flex items-center gap-3">
          <a
            href="#"
            className="flex items-center gap-2 text-white/60 hover:text-white text-xs transition-colors"
          >
            <ExternalLink size={14} />
            Documentation
          </a>
          <button className="ml-auto text-white/60 hover:text-white transition-colors">
            <Settings size={16} />
          </button>
        </div>
        {/* Model footer strip */}
        <div className="bg-cream px-4 py-2">
          <div className="text-navy/60 text-[9px] uppercase tracking-widest font-mono mb-0.5">Model</div>
          <div className="text-navy font-mono text-[11px] font-medium leading-tight">earth_mars_terrain_knn</div>
          <div className="text-navy/60 font-mono text-[10px]">v1.0.0</div>
        </div>
      </div>
    </div>
  )
}

function useBreadcrumbs() {
  const location = useLocation()
  const segments = location.pathname.split('/').filter(Boolean)
  if (segments.length === 0) return [{ label: 'Analyze', href: '/analyze' }]

  const labels: Record<string, string> = {
    analyze: 'Analyze',
    results: 'Results',
    map: 'Map Explorer',
    performance: 'Model Performance',
    methodology: 'Methodology & Glossary',
    datasets: 'Datasets',
    models: 'Model Catalogue',
    preview: 'Preview',
    processing: 'Processing',
    error: 'Input Error',
    candidates: 'Candidate Explorer',
  }

  const crumbs: { label: string; href: string }[] = []
  let path = ''
  for (const seg of segments) {
    path += '/' + seg
    crumbs.push({
      label: labels[seg] ?? seg,
      href: path,
    })
  }
  return crumbs
}

function TopBar({ onMenuClick }: { onMenuClick: () => void }) {
  const crumbs = useBreadcrumbs()
  return (
    <header className="fixed top-0 left-0 right-0 lg:left-64 h-16 bg-white border-b border-gray-200 flex items-center px-6 gap-4 z-10">
      <button
        onClick={onMenuClick}
        className="lg:hidden text-gray-500 hover:text-gray-900 transition-colors"
      >
        <Menu size={20} />
      </button>

      {/* Breadcrumbs */}
      <nav className="flex items-center gap-1 text-sm flex-1 min-w-0">
        {crumbs.map((crumb, i) => (
          <span key={crumb.href} className="flex items-center gap-1">
            {i > 0 && <span className="text-gray-400">/</span>}
            {i === crumbs.length - 1 ? (
              <span className="text-gray-900 font-medium truncate">{crumb.label}</span>
            ) : (
              <NavLink to={crumb.href} className="text-gray-500 hover:text-gray-900 transition-colors">
                {crumb.label}
              </NavLink>
            )}
          </span>
        ))}
      </nav>

      {/* Right side */}
      <div className="flex items-center gap-4 flex-shrink-0">
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <span className="w-2 h-2 bg-green-500 rounded-full inline-block" />
          <span className="hidden sm:inline">System operational</span>
        </div>
        <div className="w-8 h-8 rounded-full bg-navy flex items-center justify-center text-white text-xs font-semibold">
          MA
        </div>
      </div>
    </header>
  )
}

export function AppLayout({ children }: { children: React.ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false)

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Desktop sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:fixed lg:inset-y-0 lg:left-0 lg:w-64 z-20">
        <Sidebar />
      </aside>

      {/* Mobile sidebar drawer */}
      {sidebarOpen && (
        <>
          <div
            className="fixed inset-0 bg-black/50 z-30 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="fixed inset-y-0 left-0 w-64 z-40 lg:hidden flex flex-col">
            <Sidebar onClose={() => setSidebarOpen(false)} />
          </aside>
        </>
      )}

      <TopBar onMenuClick={() => setSidebarOpen(true)} />

      {/* Main content */}
      <main className="lg:ml-64 mt-16 p-8 min-h-screen">
        {children}
      </main>
    </div>
  )
}
