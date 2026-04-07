export type PlayerStatus = 'active' | 'injured' | 'inactive'
export type MatchResult = 'win' | 'draw' | 'loss'
export type EventType = 'training' | 'match' | 'meeting'
export type AttendanceStatus = 'present' | 'absent' | 'late' | 'excused'

export interface Player {
  id: string
  user_id: string
  name: string
  position: string
  number: number | null
  photo_url: string | null
  status: PlayerStatus
  created_at: string
  updated_at: string
}

export interface FormationSlot {
  slot: string
  x: number
  y: number
  player_id: string | null
  player?: Player
}

export interface Formation {
  id: string
  user_id: string
  name: string
  scheme: string
  positions: FormationSlot[]
  created_at: string
  updated_at: string
}

export interface Season {
  id: string
  user_id: string
  name: string
  start_date: string | null
  end_date: string | null
  is_active: boolean
  created_at: string
}

export interface Match {
  id: string
  user_id: string
  match_date: string
  opponent: string
  our_score: number
  their_score: number
  result: MatchResult
  formation_id: string | null
  season_id: string | null
  note: string | null
  created_at: string
  updated_at: string
  formations?: Formation
  seasons?: Season
}

export interface MatchPlayer {
  id: string
  match_id: string
  player_id: string
  goals: number
  assists: number
  players?: Player
}

export interface MatchReview {
  id: string
  match_id: string
  tactical_note: string | null
  what_worked: string | null
  what_to_improve: string | null
  mvp_player_id: string | null
  rating: number | null
  created_at: string
  updated_at: string
  players?: Player
}

export interface CalendarEvent {
  id: string
  user_id: string
  title: string
  event_type: EventType
  start_at: string
  end_at: string | null
  location: string | null
  note: string | null
  created_at: string
}

export interface Attendance {
  id: string
  event_id: string
  player_id: string
  status: AttendanceStatus
  players?: Player
}

export interface MatchStats {
  total: number
  wins: number
  draws: number
  losses: number
  winRate: number
  goalsFor: number
  goalsAgainst: number
  goalDiff: number
  form: MatchResult[]
  streak: string
}
