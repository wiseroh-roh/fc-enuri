import type { FormationSlot } from '@/lib/types'

type SlotDef = Omit<FormationSlot, 'player_id' | 'player'>

const FORMATIONS: Record<string, SlotDef[]> = {
  '4-3-3': [
    { slot: 'GK', x: 50, y: 88 },
    { slot: 'RB', x: 80, y: 72 },
    { slot: 'CB1', x: 62, y: 72 },
    { slot: 'CB2', x: 38, y: 72 },
    { slot: 'LB', x: 20, y: 72 },
    { slot: 'CM1', x: 70, y: 52 },
    { slot: 'CM2', x: 50, y: 50 },
    { slot: 'CM3', x: 30, y: 52 },
    { slot: 'RW', x: 80, y: 28 },
    { slot: 'ST', x: 50, y: 22 },
    { slot: 'LW', x: 20, y: 28 },
  ],
  '4-4-2': [
    { slot: 'GK', x: 50, y: 88 },
    { slot: 'RB', x: 80, y: 72 },
    { slot: 'CB1', x: 62, y: 72 },
    { slot: 'CB2', x: 38, y: 72 },
    { slot: 'LB', x: 20, y: 72 },
    { slot: 'RM', x: 80, y: 50 },
    { slot: 'CM1', x: 60, y: 50 },
    { slot: 'CM2', x: 40, y: 50 },
    { slot: 'LM', x: 20, y: 50 },
    { slot: 'ST1', x: 62, y: 24 },
    { slot: 'ST2', x: 38, y: 24 },
  ],
  '3-5-2': [
    { slot: 'GK', x: 50, y: 88 },
    { slot: 'CB1', x: 70, y: 72 },
    { slot: 'CB2', x: 50, y: 72 },
    { slot: 'CB3', x: 30, y: 72 },
    { slot: 'RWB', x: 85, y: 52 },
    { slot: 'CM1', x: 65, y: 50 },
    { slot: 'CM2', x: 50, y: 48 },
    { slot: 'CM3', x: 35, y: 50 },
    { slot: 'LWB', x: 15, y: 52 },
    { slot: 'ST1', x: 62, y: 24 },
    { slot: 'ST2', x: 38, y: 24 },
  ],
  '4-2-3-1': [
    { slot: 'GK', x: 50, y: 88 },
    { slot: 'RB', x: 80, y: 72 },
    { slot: 'CB1', x: 62, y: 72 },
    { slot: 'CB2', x: 38, y: 72 },
    { slot: 'LB', x: 20, y: 72 },
    { slot: 'CDM1', x: 62, y: 58 },
    { slot: 'CDM2', x: 38, y: 58 },
    { slot: 'RAM', x: 75, y: 38 },
    { slot: 'CAM', x: 50, y: 36 },
    { slot: 'LAM', x: 25, y: 38 },
    { slot: 'ST', x: 50, y: 20 },
  ],
  '5-3-2': [
    { slot: 'GK', x: 50, y: 88 },
    { slot: 'RWB', x: 85, y: 70 },
    { slot: 'CB1', x: 70, y: 72 },
    { slot: 'CB2', x: 50, y: 74 },
    { slot: 'CB3', x: 30, y: 72 },
    { slot: 'LWB', x: 15, y: 70 },
    { slot: 'CM1', x: 65, y: 50 },
    { slot: 'CM2', x: 50, y: 48 },
    { slot: 'CM3', x: 35, y: 50 },
    { slot: 'ST1', x: 62, y: 24 },
    { slot: 'ST2', x: 38, y: 24 },
  ],
}

export const FORMATION_SCHEMES = Object.keys(FORMATIONS)

export function getFormationSlots(scheme: string): SlotDef[] {
  return FORMATIONS[scheme] ?? FORMATIONS['4-3-3']
}

export function initFormationPositions(scheme: string): FormationSlot[] {
  return getFormationSlots(scheme).map((s) => ({ ...s, player_id: null }))
}
