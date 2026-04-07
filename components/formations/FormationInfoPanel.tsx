'use client'

import { useState } from 'react'
import { getFormationDescription } from '@/lib/formations/descriptions'
import { FormationMotion } from './FormationMotion'
import { ChevronDown, ChevronUp, Lightbulb, TrendingUp, TrendingDown, Star } from 'lucide-react'

interface FormationInfoPanelProps {
  scheme: string
}

export function FormationInfoPanel({ scheme }: FormationInfoPanelProps) {
  const [expanded, setExpanded] = useState(true)
  const desc = getFormationDescription(scheme)
  if (!desc) return null

  return (
    <div className="rounded-xl border border-gray-200 bg-white overflow-hidden shadow-sm">
      {/* Header */}
      <button
        onClick={() => setExpanded((v) => !v)}
        className="w-full flex items-center justify-between px-4 py-3 hover:bg-gray-50 transition-colors"
      >
        <div className="flex items-center gap-3">
          <span className="text-base font-bold text-gray-900">{desc.nameKo}</span>
          <span
            className="text-xs font-semibold px-2 py-0.5 rounded-full text-white"
            style={{ background: desc.styleColor }}
          >
            {desc.style}
          </span>
        </div>
        {expanded ? <ChevronUp size={16} className="text-gray-400" /> : <ChevronDown size={16} className="text-gray-400" />}
      </button>

      {expanded && (
        <div className="border-t border-gray-100">
          <div className="flex flex-col lg:flex-row">
            {/* 애니메이션 */}
            <div className="flex items-center justify-center p-4 bg-gray-900/95 lg:w-64 flex-shrink-0">
              <FormationMotion scheme={scheme} size={200} />
            </div>

            {/* 설명 */}
            <div className="flex-1 p-4 space-y-4">
              {/* 개요 */}
              <p className="text-sm text-gray-600 leading-relaxed">{desc.overview}</p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* 강점 */}
                <div>
                  <div className="flex items-center gap-1.5 mb-2">
                    <TrendingUp size={13} className="text-green-600" />
                    <span className="text-xs font-semibold text-green-700">강점</span>
                  </div>
                  <ul className="space-y-1">
                    {desc.strengths.map((s) => (
                      <li key={s} className="flex items-start gap-1.5 text-xs text-gray-600">
                        <span className="text-green-500 mt-0.5 flex-shrink-0">✓</span>
                        {s}
                      </li>
                    ))}
                  </ul>
                </div>

                {/* 약점 */}
                <div>
                  <div className="flex items-center gap-1.5 mb-2">
                    <TrendingDown size={13} className="text-red-500" />
                    <span className="text-xs font-semibold text-red-600">약점</span>
                  </div>
                  <ul className="space-y-1">
                    {desc.weaknesses.map((w) => (
                      <li key={w} className="flex items-start gap-1.5 text-xs text-gray-600">
                        <span className="text-red-400 mt-0.5 flex-shrink-0">✕</span>
                        {w}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-2">
                {/* 핵심 포지션 */}
                <div className="flex items-center gap-2 bg-yellow-50 border border-yellow-200 rounded-lg px-3 py-2 flex-1">
                  <Star size={13} className="text-yellow-500 flex-shrink-0" />
                  <div>
                    <p className="text-[10px] font-semibold text-yellow-700 uppercase tracking-wide">핵심 포지션</p>
                    <p className="text-xs font-medium text-gray-800 mt-0.5">{desc.keyPosition}</p>
                  </div>
                </div>

                {/* 전술 팁 */}
                <div className="flex items-start gap-2 bg-blue-50 border border-blue-200 rounded-lg px-3 py-2 flex-1">
                  <Lightbulb size={13} className="text-blue-500 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="text-[10px] font-semibold text-blue-700 uppercase tracking-wide">전술 팁</p>
                    <p className="text-xs text-gray-700 mt-0.5 leading-relaxed">{desc.tip}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
