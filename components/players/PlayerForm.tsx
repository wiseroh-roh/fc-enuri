'use client'

import { useState, useTransition } from 'react'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import { Button } from '@/components/ui/Button'
import { uploadPlayerPhoto } from '@/lib/actions/player.actions'
import type { Player } from '@/lib/types'
import Image from 'next/image'
import { User } from 'lucide-react'

const POSITIONS = [
  'GK', 'CB', 'LB', 'RB', 'LWB', 'RWB',
  'CDM', 'CM', 'CAM', 'LM', 'RM',
  'LW', 'RW', 'ST',
].map((p) => ({ value: p, label: p }))

const STATUSES = [
  { value: 'active', label: '활성' },
  { value: 'injured', label: '부상' },
  { value: 'inactive', label: '비활성' },
]

interface PlayerFormProps {
  player?: Player
  action: (formData: FormData) => Promise<void>
  submitLabel?: string
}

export function PlayerForm({ player, action, submitLabel = '저장' }: PlayerFormProps) {
  const [isPending, startTransition] = useTransition()
  const [photoUrl, setPhotoUrl] = useState(player?.photo_url ?? '')
  const [uploading, setUploading] = useState(false)

  async function handlePhotoChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true)
    try {
      const fd = new FormData()
      fd.append('file', file)
      const url = await uploadPlayerPhoto(fd)
      setPhotoUrl(url)
    } finally {
      setUploading(false)
    }
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const fd = new FormData(e.currentTarget)
    fd.set('photo_url', photoUrl)
    startTransition(() => action(fd))
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5 max-w-lg">
      {/* Photo upload */}
      <div className="flex items-center gap-4">
        <div className="relative h-20 w-20 rounded-full overflow-hidden bg-gray-100 flex items-center justify-center flex-shrink-0">
          {photoUrl ? (
            <Image src={photoUrl} alt="player photo" fill className="object-cover" />
          ) : (
            <User size={36} className="text-gray-400" />
          )}
        </div>
        <div>
          <label className="cursor-pointer">
            <span className="inline-flex items-center rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50">
              {uploading ? '업로드 중...' : '사진 변경'}
            </span>
            <input type="file" accept="image/*" className="hidden" onChange={handlePhotoChange} disabled={uploading} />
          </label>
          <p className="mt-1 text-xs text-gray-500">JPG, PNG, WEBP (최대 5MB)</p>
        </div>
      </div>

      <Input
        id="name"
        name="name"
        label="이름"
        required
        defaultValue={player?.name}
        placeholder="홍길동"
      />
      <div className="grid grid-cols-2 gap-4">
        <Select
          id="position"
          name="position"
          label="포지션"
          options={POSITIONS}
          defaultValue={player?.position ?? 'ST'}
        />
        <Input
          id="number"
          name="number"
          label="등번호"
          type="number"
          min={1}
          max={99}
          defaultValue={player?.number ?? ''}
          placeholder="10"
        />
      </div>
      <Select
        id="status"
        name="status"
        label="상태"
        options={STATUSES}
        defaultValue={player?.status ?? 'active'}
      />

      <Button type="submit" disabled={isPending || uploading} className="w-full" size="lg">
        {isPending ? '저장 중...' : submitLabel}
      </Button>
    </form>
  )
}
