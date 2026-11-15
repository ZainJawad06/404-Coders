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
  { label: 'Analyze', to: '/analyze', icon: <Search size={15} /> },
  { label: 'Results', to: '/results', icon: <BarChart2 size={15} />, badge: '3' },
  { label: 'Map Explorer', to: '/map', icon: <Map size={15} /> },
  { label: 'Model Performance', to: '/performance', icon: <Activity size={15} /> },
  { label: 'Methodology & Glossary', to: '/methodology', icon: <BookOpen size={15} /> },
  { label: 'Datasets', to: '/datasets', icon: <Database size={15} /> },
  { label: 'Model Catalogue', to: '/models', icon: <Cpu size={15} /> },
]

function SidebarNavItem({ item }: { item: NavItem }) {
  return (
    <NavLink
      to={item.to}
      className={({ isActive }) =>
        `flex items-center gap-3 px-3 py-2.5 text-xs font-mono font-bold uppercase tracking-wider transition-all relative
        ${isActive
          ? 'bg-[#2563EB] text-[#FFFFFF] border-2 border-[#0D0D0D] shadow-[2px_2px_0_#0D0D0D]'
          : 'text-[#4B5563] hover:bg-[#EEEDE8] hover:text-[#0D0D0D] border-2 border-transparent'
        }`
      }
    >
      <span className="flex-shrink-0">{item.icon}</span>
      <span className="flex-1 truncate">{item.label}</span>
      {item.badge && (
        <span className="ml-auto bg-[#0D0D0D] text-[#FFFFFF] text-[10px] font-bold px-1.5 py-0.2 min-w-[18px] text-center font-mono">
          {item.badge}
        </span>
      )}
    </NavLink>
  )
}

function Sidebar({ onClose }: { onClose?: () => void }) {
  return (
    <div className="flex flex-col h-full bg-[#FFFFFF] text-[#0D0D0D] border-r-2 border-[#0D0D0D]">
      {/* Logo */}
      <div className="px-4 py-5 border-b-2 border-[#0D0D0D] bg-[#EEEDE8]">
        <div className="flex items-center gap-3">
          <svg width="30" height="30" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect x="1" y="1" width="30" height="30" fill="#2563EB" stroke="#0D0D0D" strokeWidth="2"/>
            <path d="M4 20 Q8 14 12 18 Q16 22 20 15 Q24 8 28 12" stroke="#FFFFFF" strokeWidth="2" fill="none" strokeLinecap="square"/>
            <path d="M6 24 Q10 20 14 22 Q18 24 22 19 Q26 14 28 18" stroke="#0D0D0D" strokeWidth="1.5" fill="none" strokeLinecap="square"/>
          </svg>
          <div>
            <div className="text-[#0D0D0D] font-black text-sm leading-tight tracking-widest uppercase">MARS ANALOG</div>
            <div className="text-[#2563EB] text-[10px] leading-tight tracking-widest uppercase font-mono font-bold">INTELLIGENCE</div>
          </div>
          {onClose && (
            <button onClick={onClose} className="ml-auto text-[#0D0D0D] hover:text-[#2563EB] lg:hidden">
              <X size={18} />
            </button>
          )}
        </div>
        <div className="mt-3 text-[#0D0D0D] text-[9px] uppercase tracking-widest font-mono font-bold border-t-2 border-[#0D0D0D] pt-2">
          Terrain Analog Retrieval
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto py-3 px-2 space-y-1">
        <div className="px-2 mb-2 mt-1 text-[9px] font-bold uppercase tracking-widest text-[#9CA3AF] font-mono">
          Workspace
        </div>
        {workspaceNav.map((item) => (
          <SidebarNavItem key={item.to} item={item} />
        ))}
      </nav>

      {/* Bottom */}
      <div className="border-t-2 border-[#0D0D0D] bg-[#EEEDE8]">
        <div className="px-4 py-2.5 flex items-center gap-3">
          <a
            href="#"
            className="flex items-center gap-2 text-[#4B5563] hover:text-[#0D0D0D] text-xs font-mono font-bold uppercase transition-colors"
          >
            <ExternalLink size={13} />
            Docs
          </a>
          <button className="ml-auto text-[#4B5563] hover:text-[#2563EB] transition-colors">
            <Settings size={15} />
          </button>
        </div>
        {/* Model footer strip */}
        <div className="bg-[#FFFFFF] px-4 py-2.5 border-t-2 border-[#0D0D0D]">
          <div className="text-[#9CA3AF] text-[9px] uppercase tracking-widest font-mono font-bold mb-0.5">Active Model</div>
          <div className="text-[#0D0D0D] font-mono text-[11px] font-bold leading-tight">earth_mars_terrain_knn</div>
          <div className="text-[#2563EB] font-mono text-[10px] font-bold mt-0.5">v1.0.0</div>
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
    crumbs.push({ label: labels[seg] ?? seg, href: path })
  }
  return crumbs
}

function TopBar({ onMenuClick }: { onMenuClick: () => void }) {
  const crumbs = useBreadcrumbs()
  return (
    <header className="fixed top-0 left-0 right-0 lg:left-64 h-14 bg-[#FFFFFF] border-b-2 border-[#0D0D0D] flex items-center px-5 gap-4 z-10">
      <button
        onClick={onMenuClick}
        className="lg:hidden text-[#0D0D0D] hover:text-[#2563EB] transition-colors"
      >
        <Menu size={18} />
      </button>

      {/* Breadcrumbs */}
      <nav className="flex items-center gap-1 text-xs flex-1 min-w-0 font-mono">
        {crumbs.map((crumb, i) => (
          <span key={crumb.href} className="flex items-center gap-1">
            {i > 0 && <span className="text-[#9CA3AF]">/</span>}
            {i === crumbs.length - 1 ? (
              <span className="text-[#0D0D0D] font-black uppercase tracking-wide truncate">{crumb.label}</span>
            ) : (
              <NavLink to={crumb.href} className="text-[#4B5563] hover:text-[#2563EB] transition-colors uppercase tracking-wide">
                {crumb.label}
              </NavLink>
            )}
          </span>
        ))}
      </nav>

      {/* Right side */}
      <div className="flex items-center gap-4 flex-shrink-0">
        <div className="flex items-center gap-2 text-xs text-[#0D0D0D] font-mono font-bold">
          <span className="w-2 h-2 bg-[#16A34A] border border-[#0D0D0D] inline-block" />
          <span className="hidden sm:inline uppercase tracking-wider text-[11px]">Sys. Operational</span>
        </div>
        <div className="w-7 h-7 bg-[#2563EB] border-2 border-[#0D0D0D] shadow-[2px_2px_0_#0D0D0D] flex items-center justify-center text-[#FFFFFF] text-[10px] font-black tracking-widest">
          MA
        </div>
      </div>
    </header>
  )
}

export function AppLayout({ children }: { children: React.ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false)

  return (
    <div className="min-h-screen bg-[#F4F3EE]">
      {/* Desktop sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:fixed lg:inset-y-0 lg:left-0 lg:w-64 z-20">
        <Sidebar />
      </aside>

      {/* Mobile sidebar drawer */}
      {sidebarOpen && (
        <>
          <div
            className="fixed inset-0 bg-[#0D0D0D]/60 z-30 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="fixed inset-y-0 left-0 w-64 z-40 lg:hidden flex flex-col">
            <Sidebar onClose={() => setSidebarOpen(false)} />
          </aside>
        </>
      )}

      <TopBar onMenuClick={() => setSidebarOpen(true)} />

      {/* Main content */}
      <main className="lg:ml-64 mt-14 p-6 min-h-screen bg-[#F4F3EE]">
        {children}
      </main>
    </div>
  )
}

export default AppLayout
