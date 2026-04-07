export interface MovementPath {
  id: string
  fromX: number
  fromY: number
  toX: number
  toY: number
  color: string       // hex or tailwind color token
  delay: number       // seconds
  duration: number
  curve?: number      // 0 = straight, positive = right curve, negative = left curve
  loop?: boolean
}

export interface ZoneHighlight {
  x: number
  y: number
  w: number
  h: number
  color: string
  opacity: number
  label?: string
}

export interface FormationDescription {
  scheme: string
  nameKo: string
  style: '공격적' | '수비적' | '균형' | '압박형' | '카운터형'
  styleColor: string
  overview: string
  strengths: string[]
  weaknesses: string[]
  keyPosition: string
  tip: string
  movements: MovementPath[]
  zones: ZoneHighlight[]
}

export const FORMATION_DESCRIPTIONS: Record<string, FormationDescription> = {
  '4-3-3': {
    scheme: '4-3-3',
    nameKo: '4-3-3 (공격형)',
    style: '공격적',
    styleColor: '#ef4444',
    overview:
      '3명의 공격수가 넓은 폭을 활용해 상대 수비를 벌리고, 풀백의 오버래핑으로 측면 우위를 점하는 현대 축구의 대표 포메이션입니다. 전방 압박 전술에 최적화되어 있습니다.',
    strengths: ['넓은 측면 공격', '전방 압박', '풀백 오버래핑', '높은 점유율'],
    weaknesses: ['미드필드 수적 열세', '측면 수비 공간', '체력 소모 높음'],
    keyPosition: '중앙 미드필더(CM2)',
    tip: '윙어가 안으로 좁히면 풀백이 오버래핑하는 타이밍이 핵심입니다.',
    zones: [
      { x: 5, y: 5, w: 90, h: 45, color: '#ef4444', opacity: 0.06, label: '공격 구역' },
      { x: 5, y: 60, w: 90, h: 35, color: '#3b82f6', opacity: 0.06, label: '수비 구역' },
    ],
    movements: [
      // RB 오버래핑
      { id: 'rb-overlap', fromX: 80, fromY: 72, toX: 85, toY: 20, color: '#f97316', delay: 0, duration: 2.2, curve: 5, loop: true },
      // LB 오버래핑
      { id: 'lb-overlap', fromX: 20, fromY: 72, toX: 15, toY: 20, color: '#f97316', delay: 0.4, duration: 2.2, curve: -5, loop: true },
      // RW 안으로 커팅
      { id: 'rw-cut', fromX: 80, fromY: 28, toX: 55, toY: 18, color: '#a855f7', delay: 0.8, duration: 1.8, curve: -3, loop: true },
      // LW 안으로 커팅
      { id: 'lw-cut', fromX: 20, fromY: 28, toX: 45, toY: 18, color: '#a855f7', delay: 1.2, duration: 1.8, curve: 3, loop: true },
      // CM2 전진
      { id: 'cm-forward', fromX: 50, fromY: 50, toX: 50, toY: 32, color: '#22c55e', delay: 0.6, duration: 1.6, curve: 0, loop: true },
      // ST 드리블/포지션
      { id: 'st-move', fromX: 50, fromY: 22, toX: 42, toY: 15, color: '#ef4444', delay: 1.0, duration: 1.4, curve: 2, loop: true },
    ],
  },

  '4-4-2': {
    scheme: '4-4-2',
    nameKo: '4-4-2 (균형형)',
    style: '균형',
    styleColor: '#22c55e',
    overview:
      '두 줄의 견고한 4인 블록으로 수비 안정성을 확보하면서 2명의 공격수가 연계 플레이를 펼치는 클래식 포메이션입니다. 컴팩트한 조직력이 핵심입니다.',
    strengths: ['수비 안정성', '두 줄 블록', '공수 전환 빠름', '측면 폭 활용'],
    weaknesses: ['중앙 미드필드 수 부족', '상대 3미드 대응 어려움', '공격 창의성 제한'],
    keyPosition: '측면 미드필더(RM/LM)',
    tip: '두 스트라이커의 연계와 측면 미드필더의 압박이 생명입니다.',
    zones: [
      { x: 5, y: 5, w: 90, h: 40, color: '#f97316', opacity: 0.06, label: '공격 구역' },
      { x: 5, y: 45, w: 90, h: 20, color: '#22c55e', opacity: 0.07, label: '미드필드 블록' },
      { x: 5, y: 65, w: 90, h: 30, color: '#3b82f6', opacity: 0.06, label: '수비 구역' },
    ],
    movements: [
      // RM 위아래 이동
      { id: 'rm-move', fromX: 80, fromY: 50, toX: 80, toY: 22, color: '#f97316', delay: 0, duration: 2.0, curve: 3, loop: true },
      // LM 위아래 이동
      { id: 'lm-move', fromX: 20, fromY: 50, toX: 20, toY: 22, color: '#f97316', delay: 0.5, duration: 2.0, curve: -3, loop: true },
      // ST1, ST2 연계 (서로 교차)
      { id: 'st1-run', fromX: 62, fromY: 24, toX: 38, toY: 14, color: '#ef4444', delay: 0.3, duration: 1.8, curve: 0, loop: true },
      { id: 'st2-run', fromX: 38, fromY: 24, toX: 62, toY: 14, color: '#ef4444', delay: 0.8, duration: 1.8, curve: 0, loop: true },
      // CM1 전진
      { id: 'cm1-fwd', fromX: 60, fromY: 50, toX: 60, toY: 34, color: '#22c55e', delay: 1.0, duration: 1.6, curve: 0, loop: true },
    ],
  },

  '3-5-2': {
    scheme: '3-5-2',
    nameKo: '3-5-2 (윙백형)',
    style: '공격적',
    styleColor: '#f97316',
    overview:
      '3명의 수비수 앞에 5명의 미드필더를 배치해 중원을 장악하고, 윙백이 공수를 오가며 폭을 제공하는 전술입니다. 미드필드 수적 우위가 강점입니다.',
    strengths: ['중원 수적 우위', '윙백 공수 참여', '빌드업 용이', '3백 수비 안정'],
    weaknesses: ['윙백 체력 소모', '측면 수비 노출', '3백의 스피드 필요'],
    keyPosition: '윙백(RWB/LWB)',
    tip: '윙백은 공격 시 측면 최전방까지 올라가고, 수비 시 3백 옆으로 내려와 5백이 됩니다.',
    zones: [
      { x: 5, y: 40, w: 90, h: 25, color: '#22c55e', opacity: 0.09, label: '미드필드 장악' },
    ],
    movements: [
      // RWB 전진
      { id: 'rwb-fwd', fromX: 85, fromY: 52, toX: 90, toY: 18, color: '#f97316', delay: 0, duration: 2.0, curve: 4, loop: true },
      // LWB 전진
      { id: 'lwb-fwd', fromX: 15, fromY: 52, toX: 10, toY: 18, color: '#f97316', delay: 0.4, duration: 2.0, curve: -4, loop: true },
      // CM2 중앙 전진
      { id: 'cm2-fwd', fromX: 50, fromY: 48, toX: 50, toY: 30, color: '#22c55e', delay: 0.8, duration: 1.6, curve: 0, loop: true },
      // ST1, ST2 압박
      { id: 'st1-press', fromX: 62, fromY: 24, toX: 70, toY: 14, color: '#ef4444', delay: 0.2, duration: 1.4, curve: 2, loop: true },
      { id: 'st2-press', fromX: 38, fromY: 24, toX: 30, toY: 14, color: '#ef4444', delay: 0.6, duration: 1.4, curve: -2, loop: true },
      // CM1, CM3 지원
      { id: 'cm1-sup', fromX: 65, fromY: 50, toX: 72, toY: 36, color: '#3b82f6', delay: 1.2, duration: 1.8, curve: 2, loop: true },
      { id: 'cm3-sup', fromX: 35, fromY: 50, toX: 28, toY: 36, color: '#3b82f6', delay: 1.4, duration: 1.8, curve: -2, loop: true },
    ],
  },

  '4-2-3-1': {
    scheme: '4-2-3-1',
    nameKo: '4-2-3-1 (조율형)',
    style: '균형',
    styleColor: '#3b82f6',
    overview:
      '2명의 수비형 미드필더가 수비를 보호하고, 그 앞에 공격형 미드필더 3명이 창의적 플레이를 발휘하는 현대적 포메이션입니다. 볼 지배력과 수비 균형을 동시에 추구합니다.',
    strengths: ['수비 안정성', '공격 창의성', 'CAM 자유도', '측면 다양성'],
    weaknesses: ['CDM 과부하 위험', '측면 수비', 'CAM 의존도 높음'],
    keyPosition: '공격형 미드필더(CAM)',
    tip: 'CAM이 전진할 때 CDM이 공간을 메워야 합니다. 두 CDM의 포지셔닝이 핵심입니다.',
    zones: [
      { x: 5, y: 50, w: 90, h: 18, color: '#3b82f6', opacity: 0.09, label: 'CDM 커버 존' },
      { x: 20, y: 28, w: 60, h: 20, color: '#a855f7', opacity: 0.08, label: 'CAM 활동 영역' },
    ],
    movements: [
      // CAM 전진
      { id: 'cam-fwd', fromX: 50, fromY: 36, toX: 50, toY: 18, color: '#a855f7', delay: 0, duration: 1.8, curve: 0, loop: true },
      // RAM 커팅
      { id: 'ram-cut', fromX: 75, fromY: 38, toX: 58, toY: 16, color: '#f97316', delay: 0.5, duration: 1.8, curve: -2, loop: true },
      // LAM 커팅
      { id: 'lam-cut', fromX: 25, fromY: 38, toX: 42, toY: 16, color: '#f97316', delay: 0.9, duration: 1.8, curve: 2, loop: true },
      // CDM1 커버
      { id: 'cdm1-cov', fromX: 62, fromY: 58, toX: 55, toY: 46, color: '#22c55e', delay: 0.3, duration: 1.4, curve: -1, loop: true },
      // CDM2 커버
      { id: 'cdm2-cov', fromX: 38, fromY: 58, toX: 45, toY: 46, color: '#22c55e', delay: 0.7, duration: 1.4, curve: 1, loop: true },
      // ST 링크업
      { id: 'st-link', fromX: 50, fromY: 20, toX: 60, toY: 26, color: '#ef4444', delay: 1.1, duration: 1.2, curve: 2, loop: true },
    ],
  },

  '5-3-2': {
    scheme: '5-3-2',
    nameKo: '5-3-2 (수비형)',
    style: '수비적',
    styleColor: '#3b82f6',
    overview:
      '5명의 수비 라인으로 견고한 블록을 형성하고, 카운터어택으로 득점을 노리는 전술입니다. 윙백이 공격 시 올라가 폭을 제공하지만 기본적으로 수비에 집중합니다.',
    strengths: ['수비 견고함', '중앙 수비 강화', '카운터 위협', '5백 압박 저항'],
    weaknesses: ['공격 자원 부족', '볼 점유 어려움', '윙백 체력', '전방 압박 제한'],
    keyPosition: '윙백(RWB/LWB)',
    tip: '수비 블록을 낮게 유지하다가 볼을 빼앗으면 빠른 윙백 전진으로 카운터를 노립니다.',
    zones: [
      { x: 5, y: 55, w: 90, h: 40, color: '#3b82f6', opacity: 0.09, label: '수비 블록' },
      { x: 30, y: 5, w: 40, h: 30, color: '#ef4444', opacity: 0.06, label: '카운터 구역' },
    ],
    movements: [
      // RWB 카운터런
      { id: 'rwb-counter', fromX: 85, fromY: 70, toX: 88, toY: 22, color: '#f97316', delay: 0, duration: 2.4, curve: 4, loop: true },
      // LWB 카운터런
      { id: 'lwb-counter', fromX: 15, fromY: 70, toX: 12, toY: 22, color: '#f97316', delay: 0.6, duration: 2.4, curve: -4, loop: true },
      // ST1, ST2 전방 압박
      { id: 'st1-counter', fromX: 62, fromY: 24, toX: 56, toY: 12, color: '#ef4444', delay: 0.3, duration: 1.6, curve: 1, loop: true },
      { id: 'st2-counter', fromX: 38, fromY: 24, toX: 44, toY: 12, color: '#ef4444', delay: 0.8, duration: 1.6, curve: -1, loop: true },
      // CM2 전진
      { id: 'cm2-adv', fromX: 50, fromY: 48, toX: 50, toY: 34, color: '#22c55e', delay: 1.2, duration: 1.8, curve: 0, loop: true },
      // CB1, CB3 컴팩트
      { id: 'cb1-compact', fromX: 70, fromY: 72, toX: 65, toY: 68, color: '#3b82f6', delay: 0.4, duration: 1.2, curve: 0, loop: true },
      { id: 'cb3-compact', fromX: 30, fromY: 72, toX: 35, toY: 68, color: '#3b82f6', delay: 0.4, duration: 1.2, curve: 0, loop: true },
    ],
  },
}

export function getFormationDescription(scheme: string): FormationDescription | null {
  return FORMATION_DESCRIPTIONS[scheme] ?? null
}
