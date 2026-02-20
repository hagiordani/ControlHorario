import { useState, useEffect } from 'react'
import { useTimeTracking } from '@/contexts/TimeTrackingContext'
import { calculateLiveWorkedSeconds, formatDuration } from '@/lib/calculations'
import { Activity, Coffee, Clock } from 'lucide-react'
import { cn } from '@/lib/utils'

export function CurrentStatus() {
    const { currentEntry, activePause } = useTimeTracking()
    const [elapsedSeconds, setElapsedSeconds] = useState(0)

    useEffect(() => {
        if (!currentEntry) {
            setElapsedSeconds(0)
            return
        }
        const tick = () => {
            setElapsedSeconds(
                calculateLiveWorkedSeconds(
                    currentEntry.clock_in,
                    activePause?.start_time ?? null
                )
            )
        }
        tick()
        const id = setInterval(tick, 1000)
        return () => clearInterval(id)
    }, [currentEntry, activePause])

    const status = !currentEntry ? 'idle' : currentEntry.status === 'paused' ? 'paused' : 'working'

    const statusConfig = {
        idle: {
            label: 'Fuera de jornada',
            sublabel: 'Pulsa "Entrar" para comenzar',
            color: 'text-gray-400',
            bg: 'bg-gray-100',
            ring: 'bg-gray-400',
            icon: Clock,
        },
        working: {
            label: 'Trabajando',
            sublabel: 'Jornada en progreso',
            color: 'text-emerald-600',
            bg: 'bg-emerald-50',
            ring: 'bg-emerald-400',
            icon: Activity,
        },
        paused: {
            label: 'En pausa',
            sublabel: 'Descansando',
            color: 'text-amber-600',
            bg: 'bg-amber-50',
            ring: 'bg-amber-400',
            icon: Coffee,
        },
    }

    const cfg = statusConfig[status]
    const Icon = cfg.icon

    return (
        <div className={cn(
            "rounded-2xl p-6 flex flex-col items-center gap-4 transition-all duration-500",
            cfg.bg
        )}>
            {/* Status indicator */}
            <div className="relative flex items-center justify-center">
                {status !== 'idle' && (
                    <span className={cn(
                        "absolute w-16 h-16 rounded-full opacity-30 animate-ping",
                        cfg.ring
                    )} />
                )}
                <div className={cn(
                    "w-14 h-14 rounded-full flex items-center justify-center shadow-md",
                    status === 'working' ? 'bg-emerald-500' : status === 'paused' ? 'bg-amber-500' : 'bg-gray-300'
                )}>
                    <Icon className="w-7 h-7 text-white" />
                </div>
            </div>

            {/* Status text */}
            <div className="text-center">
                <p className={cn("font-bold text-lg", cfg.color)}>{cfg.label}</p>
                <p className="text-gray-400 text-sm">{cfg.sublabel}</p>
            </div>

            {/* Timer */}
            {currentEntry && (
                <div className="text-center">
                    <p className={cn("font-mono text-4xl font-bold tracking-widest", cfg.color)}>
                        {formatDuration(elapsedSeconds)}
                    </p>
                    <p className="text-xs text-gray-400 mt-1">tiempo trabajado</p>
                </div>
            )}
        </div>
    )
}
