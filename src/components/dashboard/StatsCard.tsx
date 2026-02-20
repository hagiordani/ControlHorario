import { ReactNode } from 'react'
import { cn } from '@/lib/utils'
import { LucideIcon } from 'lucide-react'

interface StatsCardProps {
    title: string
    value: string
    subtitle?: string
    icon: LucideIcon
    color: 'blue' | 'purple' | 'green' | 'amber'
    trend?: { value: string; positive: boolean }
    children?: ReactNode
}

const colorMap = {
    blue: {
        bg: 'from-blue-500/10 to-blue-600/5',
        icon: 'bg-blue-500/10 text-blue-600',
        text: 'text-blue-600',
        badge: 'bg-blue-50 text-blue-700',
    },
    purple: {
        bg: 'from-purple-500/10 to-purple-600/5',
        icon: 'bg-purple-500/10 text-purple-600',
        text: 'text-purple-600',
        badge: 'bg-purple-50 text-purple-700',
    },
    green: {
        bg: 'from-emerald-500/10 to-emerald-600/5',
        icon: 'bg-emerald-500/10 text-emerald-600',
        text: 'text-emerald-600',
        badge: 'bg-emerald-50 text-emerald-700',
    },
    amber: {
        bg: 'from-amber-500/10 to-amber-600/5',
        icon: 'bg-amber-500/10 text-amber-600',
        text: 'text-amber-600',
        badge: 'bg-amber-50 text-amber-700',
    },
}

export function StatsCard({ title, value, subtitle, icon: Icon, color, trend, children }: StatsCardProps) {
    const c = colorMap[color]
    return (
        <div className={cn(
            "rounded-2xl p-5 bg-gradient-to-br border border-white shadow-sm hover:shadow-md transition-all duration-200",
            c.bg
        )}>
            <div className="flex items-start justify-between mb-3">
                <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center", c.icon)}>
                    <Icon className="w-5 h-5" />
                </div>
                {trend && (
                    <span className={cn(
                        "text-xs font-semibold px-2 py-1 rounded-full",
                        trend.positive ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'
                    )}>
                        {trend.positive ? '↑' : '↓'} {trend.value}
                    </span>
                )}
            </div>
            <p className="text-gray-500 text-xs font-medium uppercase tracking-wider mb-1">{title}</p>
            <p className={cn("text-2xl font-bold", c.text)}>{value}</p>
            {subtitle && <p className="text-gray-400 text-xs mt-1">{subtitle}</p>}
            {children}
        </div>
    )
}
