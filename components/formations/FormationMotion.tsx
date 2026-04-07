'use client'

import { useEffect, useRef, useState } from 'react'
import { getFormationSlots } from '@/lib/formations/presets'
import { getFormationDescription, type MovementPath } from '@/lib/formations/descriptions'

interface FormationMotionProps {
  scheme: string
  size?: number
}

// 곡선 경로 SVG 생성 (quadratic bezier)
function buildPath(m: MovementPath, w: number, h: number): string {
  const x1 = (m.fromX / 100) * w
  const y1 = (m.fromY / 100) * h
  const x2 = (m.toX / 100) * w
  const y2 = (m.toY / 100) * h

  if (!m.curve) return `M ${x1} ${y1} L ${x2} ${y2}`

  // 수직 방향에 수평 오프셋으로 베지어 제어점 계산
  const mx = (x1 + x2) / 2 + m.curve * 6
  const my = (y1 + y2) / 2
  return `M ${x1} ${y1} Q ${mx} ${my} ${x2} ${y2}`
}

function pathLength(m: MovementPath, w: number, h: number): number {
  const dx = ((m.toX - m.fromX) / 100) * w
  const dy = ((m.toY - m.fromY) / 100) * h
  return Math.sqrt(dx * dx + dy * dy) * (m.curve ? 1.15 : 1)
}

// 화살촉 방향 계산 (끝점 기준)
function arrowAngle(m: MovementPath): number {
  const dx = m.toX - m.fromX
  const dy = m.toY - m.fromY
  return Math.atan2(dy, dx) * (180 / Math.PI)
}

export function FormationMotion({ scheme, size = 320 }: FormationMotionProps) {
  const desc = getFormationDescription(scheme)
  const slots = getFormationSlots(scheme)
  const [tick, setTick] = useState(0)
  const rafRef = useRef<number | null>(null)
  const startRef = useRef<number | null>(null)

  // 애니메이션 루프
  useEffect(() => {
    startRef.current = null
    const animate = (ts: number) => {
      if (!startRef.current) startRef.current = ts
      setTick(ts - startRef.current)
      rafRef.current = requestAnimationFrame(animate)
    }
    rafRef.current = requestAnimationFrame(animate)
    return () => { if (rafRef.current) cancelAnimationFrame(rafRef.current) }
  }, [scheme])

  if (!desc) return null

  const W = size
  const H = size * (10 / 7)

  // 각 화살표의 진행도 계산 (0~1, 루프)
  function getProgress(m: MovementPath): number {
    const totalMs = m.duration * 1000
    const delayMs = m.delay * 1000
    const elapsed = tick - delayMs
    if (elapsed < 0) return 0
    const cycle = totalMs * 1.6 // 이동 후 잠시 대기
    const pos = elapsed % cycle
    if (pos > totalMs) return 1 // 대기 구간
    return pos / totalMs
  }

  return (
    <div className="relative" style={{ width: W, height: H }}>
      {/* 잔디 배경 */}
      <div
        className="absolute inset-0 rounded-xl overflow-hidden"
        style={{ background: 'linear-gradient(180deg, #1a5c28 0%, #246b30 40%, #246b30 60%, #1a5c28 100%)' }}
      >
        {/* 잔디 줄무늬 */}
        {Array.from({ length: 8 }).map((_, i) => (
          <div
            key={i}
            className="absolute left-0 right-0"
            style={{
              top: `${i * 12.5}%`,
              height: '12.5%',
              background: i % 2 === 0 ? 'rgba(255,255,255,0.03)' : 'transparent',
            }}
          />
        ))}
      </div>

      {/* SVG 레이어: 존 하이라이트 + 화살표 */}
      <svg
        className="absolute inset-0"
        width={W}
        height={H}
        viewBox={`0 0 ${W} ${H}`}
        style={{ overflow: 'visible' }}
      >
        <defs>
          {/* 그라데이션 화살표용 마커 */}
          {desc.movements.map((m) => (
            <marker
              key={`arrow-${m.id}`}
              id={`arrow-${m.id}`}
              markerWidth="6"
              markerHeight="6"
              refX="5"
              refY="3"
              orient="auto"
            >
              <path d="M0,0 L0,6 L6,3 z" fill={m.color} opacity="0.9" />
            </marker>
          ))}
        </defs>

        {/* 존 하이라이트 */}
        {desc.zones.map((z, i) => (
          <rect
            key={i}
            x={(z.x / 100) * W}
            y={(z.y / 100) * H}
            width={(z.w / 100) * W}
            height={(z.h / 100) * H}
            rx="8"
            fill={z.color}
            opacity={z.opacity}
          />
        ))}

        {/* 필드 라인 */}
        <circle cx={W / 2} cy={H / 2} r={W * 0.15} stroke="rgba(255,255,255,0.25)" strokeWidth="1.5" fill="none" />
        <line x1={W * 0.05} y1={H / 2} x2={W * 0.95} y2={H / 2} stroke="rgba(255,255,255,0.25)" strokeWidth="1.5" />
        <rect x={W * 0.25} y={H * 0.04} width={W * 0.5} height={H * 0.18} rx="2" stroke="rgba(255,255,255,0.2)" strokeWidth="1.5" fill="none" />
        <rect x={W * 0.25} y={H * 0.78} width={W * 0.5} height={H * 0.18} rx="2" stroke="rgba(255,255,255,0.2)" strokeWidth="1.5" fill="none" />
        <circle cx={W / 2} cy={H / 2} r="3" fill="rgba(255,255,255,0.3)" />

        {/* 이동 경로 (점선 배경) */}
        {desc.movements.map((m) => {
          const d = buildPath(m, W, H)
          const len = pathLength(m, W, H)
          return (
            <path
              key={`trail-${m.id}`}
              d={d}
              stroke={m.color}
              strokeWidth="1"
              strokeDasharray="4 6"
              fill="none"
              opacity="0.2"
            />
          )
        })}

        {/* 애니메이션 이동 공 + 꼬리 */}
        {desc.movements.map((m) => {
          const progress = getProgress(m)
          const d = buildPath(m, W, H)
          const len = pathLength(m, W, H)

          // SVG getPointAtLength 대신 직접 보간 (bezier midpoint 근사)
          const t = progress
          let px: number, py: number

          if (!m.curve) {
            px = ((m.fromX + (m.toX - m.fromX) * t) / 100) * W
            py = ((m.fromY + (m.toY - m.fromY) * t) / 100) * H
          } else {
            // Quadratic bezier: B(t) = (1-t)²P0 + 2(1-t)tP1 + t²P2
            const x0 = (m.fromX / 100) * W
            const y0 = (m.fromY / 100) * H
            const x2 = (m.toX / 100) * W
            const y2 = (m.toY / 100) * H
            const x1 = (x0 + x2) / 2 + m.curve * 6
            const y1 = (y0 + y2) / 2
            px = (1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * x1 + t * t * x2
            py = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * y1 + t * t * y2
          }

          // 꼬리 그라데이션 (진행 반대 방향 짧은 선)
          const tailT = Math.max(0, t - 0.2)
          let tx: number, ty: number
          if (!m.curve) {
            tx = ((m.fromX + (m.toX - m.fromX) * tailT) / 100) * W
            ty = ((m.fromY + (m.toY - m.fromY) * tailT) / 100) * H
          } else {
            const x0 = (m.fromX / 100) * W
            const y0 = (m.fromY / 100) * H
            const x2e = (m.toX / 100) * W
            const y2e = (m.toY / 100) * H
            const x1e = (x0 + x2e) / 2 + m.curve * 6
            const y1e = (y0 + y2e) / 2
            tx = (1 - tailT) * (1 - tailT) * x0 + 2 * (1 - tailT) * tailT * x1e + tailT * tailT * x2e
            ty = (1 - tailT) * (1 - tailT) * y0 + 2 * (1 - tailT) * tailT * y1e + tailT * tailT * y2e
          }

          const opacity = progress < 0.05 ? progress / 0.05 : progress > 0.9 ? (1 - progress) / 0.1 : 1

          return (
            <g key={`anim-${m.id}`} opacity={opacity}>
              {/* 꼬리 */}
              <line
                x1={tx} y1={ty}
                x2={px} y2={py}
                stroke={m.color}
                strokeWidth="2.5"
                strokeLinecap="round"
                opacity="0.5"
              />
              {/* 이동 공 */}
              <circle cx={px} cy={py} r="4.5" fill={m.color} opacity="0.95" />
              <circle cx={px} cy={py} r="7" fill={m.color} opacity="0.15" />
            </g>
          )
        })}

        {/* 선수 슬롯 */}
        {slots.map((s, i) => {
          const cx = (s.x / 100) * W
          const cy = (s.y / 100) * H
          return (
            <g key={i}>
              <circle cx={cx} cy={cy} r="14" fill="rgba(255,255,255,0.15)" stroke="rgba(255,255,255,0.5)" strokeWidth="1.5" />
              <text
                x={cx}
                y={cy + 1}
                textAnchor="middle"
                dominantBaseline="middle"
                fontSize="8"
                fontWeight="bold"
                fill="white"
                opacity="0.9"
              >
                {s.slot.replace(/\d+$/, '')}
              </text>
              <text
                x={cx}
                y={cy + 22}
                textAnchor="middle"
                fontSize="7"
                fill="rgba(255,255,255,0.7)"
              >
                {s.slot}
              </text>
            </g>
          )
        })}
      </svg>
    </div>
  )
}
