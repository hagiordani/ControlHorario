// ============================
// Auth Types
// ============================
export interface Profile {
    id: string
    full_name: string
    avatar_url?: string | null
    created_at: string
    updated_at: string
}

// ============================
// Time Tracking Types
// ============================
export type TimeEntryStatus = 'active' | 'paused' | 'completed'
export type PauseType = 'meal' | 'break' | 'other'

export interface TimeEntry {
    id: string
    user_id: string
    date: string
    clock_in: string
    clock_out: string | null
    total_hours: number | null
    status: TimeEntryStatus
    edited_manually: boolean
    notes?: string | null
    created_at: string
    updated_at: string
    pauses?: Pause[]
}

export interface Pause {
    id: string
    time_entry_id: string
    start_time: string
    end_time: string | null
    type: PauseType
    duration: number | null
    created_at: string
    updated_at: string
}

// ============================
// Stats Types
// ============================
export interface DailyStats {
    date: string
    totalWorked: number
    totalPaused: number
    entries: number
}

export interface WeeklyStats {
    totalHours: number
    averageDaily: number
    daysWorked: number
    dailyBreakdown: { day: string; hours: number; date: string }[]
}

export interface MonthlyStats {
    totalHours: number
    averageDaily: number
    daysWorked: number
    monthlyBreakdown: { week: string; hours: number }[]
}

// ============================
// Form Types
// ============================
export interface LoginFormData {
    email: string
    password: string
}

export interface RegisterFormData {
    fullName: string
    email: string
    password: string
    confirmPassword: string
    acceptTerms: boolean
}

export interface ForgotPasswordFormData {
    email: string
}

export interface EditTimeEntryData {
    clock_in: string
    clock_out: string | null
    notes?: string
}

// ============================
// Filter Types
// ============================
export type DateFilterType = 'day' | 'week' | 'month' | 'custom'

export interface DateRange {
    from: Date
    to: Date
}
