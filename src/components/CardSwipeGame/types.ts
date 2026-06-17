export type Phase = 'idle' | 'playing' | 'feedback' | 'victory' | 'gameover'
export type SwipeResult = 'none' | 'success' | 'too_fast' | 'too_slow'

export const SPEED_MIN_S = 0.3
export const SPEED_MAX_S = 4.0
export const CARD_W = 96
export const TRACK_PADDING = 16
