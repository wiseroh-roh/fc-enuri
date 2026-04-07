import { Badge } from '@/components/ui/Badge'
import type { PlayerStatus } from '@/lib/types'

const STATUS_MAP: Record<PlayerStatus, { label: string; variant: 'green' | 'yellow' | 'gray' }> = {
  active: { label: '활성', variant: 'green' },
  injured: { label: '부상', variant: 'yellow' },
  inactive: { label: '비활성', variant: 'gray' },
}

export function PlayerStatusBadge({ status }: { status: PlayerStatus }) {
  const { label, variant } = STATUS_MAP[status] ?? STATUS_MAP.active
  return <Badge variant={variant}>{label}</Badge>
}
