import { useState } from 'react'
import { useTimeTracking } from '@/contexts/TimeTrackingContext'
import { LogIn, LogOut } from 'lucide-react'
import { cn } from '@/lib/utils'

interface ConfirmDialogProps {
    isOpen: boolean
    title: string
    message: string
    onConfirm: () => void
    onCancel: () => void
    confirmLabel: string
    confirmClass?: string
}

function ConfirmDialog({ isOpen, title, message, onConfirm, onCancel, confirmLabel, confirmClass }: ConfirmDialogProps) {
    if (!isOpen) return null
    return (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl p-6 w-full max-w-sm shadow-2xl animate-fade-in-up">
                <h3 className="font-bold text-gray-800 text-lg mb-2">{title}</h3>
                <p className="text-gray-500 text-sm mb-6">{message}</p>
                <div className="flex gap-3">
                    <button onClick={onCancel}
                        className="flex-1 py-2.5 rounded-xl border border-gray-200 text-gray-600 font-medium text-sm hover:bg-gray-50 transition-colors">
                        Cancelar
                    </button>
                    <button onClick={onConfirm}
                        className={cn("flex-1 py-2.5 rounded-xl text-white font-medium text-sm transition-colors", confirmClass)}>
                        {confirmLabel}
                    </button>
                </div>
            </div>
        </div>
    )
}

export function TimeClockControls() {
    const { currentEntry, activePause, clockIn, clockOut, isLoading } = useTimeTracking()
    const [showClockOutConfirm, setShowClockOutConfirm] = useState(false)

    const status = !currentEntry ? 'idle' : currentEntry.status === 'paused' ? 'paused' : 'working'

    const handleClockOut = () => {
        setShowClockOutConfirm(true)
    }

    const confirmClockOut = async () => {
        setShowClockOutConfirm(false)
        await clockOut()
    }

    return (
        <>
            <div className="flex flex-col sm:flex-row gap-4">
                {status === 'idle' && (
                    <button
                        onClick={clockIn}
                        disabled={isLoading}
                        className="flex-1 flex items-center justify-center gap-3 py-5 px-8 bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-bold text-lg rounded-2xl hover:from-emerald-600 hover:to-teal-700 transition-all duration-200 shadow-xl shadow-emerald-500/30 hover:shadow-emerald-500/50 disabled:opacity-70 active:scale-95"
                    >
                        {isLoading ? (
                            <span className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        ) : (
                            <>
                                <LogIn className="w-6 h-6" />
                                Entrar
                            </>
                        )}
                    </button>
                )}

                {(status === 'working' || status === 'paused') && (
                    <button
                        onClick={handleClockOut}
                        disabled={isLoading || !!activePause}
                        className="flex-1 flex items-center justify-center gap-3 py-5 px-8 bg-gradient-to-r from-red-500 to-rose-600 text-white font-bold text-lg rounded-2xl hover:from-red-600 hover:to-rose-700 transition-all duration-200 shadow-xl shadow-red-500/30 hover:shadow-red-500/50 disabled:opacity-50 active:scale-95"
                    >
                        <LogOut className="w-6 h-6" />
                        {activePause ? 'Finaliza la pausa primero' : 'Salir'}
                    </button>
                )}
            </div>

            <ConfirmDialog
                isOpen={showClockOutConfirm}
                title="¿Finalizar jornada?"
                message="Se registrará tu hora de salida y se calcularán las horas trabajadas."
                onConfirm={confirmClockOut}
                onCancel={() => setShowClockOutConfirm(false)}
                confirmLabel="Salir"
                confirmClass="bg-gradient-to-r from-red-500 to-rose-600 hover:from-red-600 hover:to-rose-700"
            />
        </>
    )
}
