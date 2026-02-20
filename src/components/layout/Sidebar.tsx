import { NavLink } from 'react-router-dom'
import { LayoutDashboard, Clock, BarChart2, User, X } from 'lucide-react'
import { cn } from '@/lib/utils'

const navItems = [
    { to: '/', icon: LayoutDashboard, label: 'Dashboard', end: true },
    { to: '/history', icon: Clock, label: 'Historial', end: false },
    { to: '/reports', icon: BarChart2, label: 'Reportes', end: false },
    { to: '/profile', icon: User, label: 'Perfil', end: false },
]

interface SidebarProps {
    isOpen: boolean
    onClose: () => void
}

export function Sidebar({ isOpen, onClose }: SidebarProps) {
    return (
        <>
            {/* Mobile Overlay */}
            {isOpen && (
                <div
                    className="fixed inset-0 bg-black/50 z-30 lg:hidden"
                    onClick={onClose}
                />
            )}

            {/* Sidebar */}
            <aside className={cn(
                "fixed top-0 left-0 h-full w-64 bg-sidebar-gradient flex flex-col z-40 transition-transform duration-300",
                "lg:relative lg:translate-x-0 lg:flex lg:flex-shrink-0",
                isOpen ? "translate-x-0" : "-translate-x-full"
            )}>
                {/* Logo */}
                <div className="flex items-center justify-between p-6 border-b border-white/5">
                    <div className="flex items-center gap-3">
                        <div className="w-9 h-9 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/30">
                            <Clock className="w-5 h-5 text-white" />
                        </div>
                        <div>
                            <p className="text-white font-bold text-sm">Control</p>
                            <p className="text-blue-300/70 text-xs">Horario</p>
                        </div>
                    </div>
                    <button onClick={onClose} className="lg:hidden text-white/50 hover:text-white transition-colors p-1">
                        <X className="w-5 h-5" />
                    </button>
                </div>

                {/* Navigation */}
                <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
                    <p className="text-white/30 text-xs font-semibold uppercase tracking-wider px-3 py-2 mb-2">Menú</p>
                    {navItems.map(({ to, icon: Icon, label, end }) => (
                        <NavLink
                            key={to}
                            to={to}
                            end={end}
                            onClick={onClose}
                            className={({ isActive }) => cn(
                                "flex items-center gap-3 px-3 py-3 rounded-xl transition-all duration-200 group",
                                isActive
                                    ? "sidebar-item-active text-white"
                                    : "text-white/50 hover:bg-white/5 hover:text-white"
                            )}
                        >
                            <Icon className="w-5 h-5 flex-shrink-0" />
                            <span className="font-medium text-sm">{label}</span>
                        </NavLink>
                    ))}
                </nav>

                {/* Footer */}
                <div className="p-4 border-t border-white/5">
                    <p className="text-white/20 text-xs text-center">Control Horario v1.0</p>
                </div>
            </aside>
        </>
    )
}
