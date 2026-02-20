import { Menu, Bell } from 'lucide-react'
import { useAuth } from '@/contexts/AuthContext'
import { getInitials, formatDate } from '@/lib/utils'
import { Link } from 'react-router-dom'

interface HeaderProps {
    onMenuToggle: () => void
}

export function Header({ onMenuToggle }: HeaderProps) {
    const { profile, user } = useAuth()
    const name = profile?.full_name ?? user?.email?.split('@')[0] ?? 'Usuario'
    const initials = getInitials(name)
    const today = formatDate(new Date())

    return (
        <header className="sticky top-0 z-20 bg-white/80 backdrop-blur-md border-b border-gray-100 px-4 lg:px-6 py-3">
            <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                    <button
                        onClick={onMenuToggle}
                        className="lg:hidden p-2 rounded-lg hover:bg-gray-100 transition-colors text-gray-600"
                    >
                        <Menu className="w-5 h-5" />
                    </button>
                    <div>
                        <p className="text-gray-800 font-semibold text-sm">
                            ¡Hola, <span className="gradient-text">{name.split(' ')[0]}</span>!
                        </p>
                        <p className="text-gray-400 text-xs">{today}</p>
                    </div>
                </div>

                <div className="flex items-center gap-2">
                    <button className="relative p-2 rounded-lg hover:bg-gray-100 transition-colors text-gray-500 hover:text-gray-700">
                        <Bell className="w-5 h-5" />
                    </button>

                    <Link to="/profile" className="flex items-center gap-2 group">
                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white text-xs font-bold shadow-md shadow-blue-500/20 group-hover:shadow-blue-500/40 transition-shadow">
                            {initials}
                        </div>
                    </Link>
                </div>
            </div>
        </header>
    )
}
