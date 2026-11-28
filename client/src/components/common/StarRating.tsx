import { Star } from 'lucide-react'

interface StarRatingProps {
  value: number
  onChange?: (value: number) => void
  readOnly?: boolean
  size?: 'sm' | 'md'
}

export function StarRating({ value, onChange, readOnly = false, size = 'md' }: StarRatingProps) {
  const stars = Array.from({ length: 5 }, (_, index) => index + 1)

  return (
    <div className="flex items-center gap-1">
      {stars.map((star) => {
        const isActive = star <= value
        return (
          <button
            key={star}
            type="button"
            disabled={readOnly}
            onClick={() => onChange?.(star)}
            className={readOnly ? 'cursor-default' : 'cursor-pointer'}
          >
            <Star
              className={`${size === 'sm' ? 'w-4 h-4' : 'w-5 h-5'} ${isActive ? 'fill-amber-400 text-amber-400' : 'text-slate-600'}`}
            />
          </button>
        )
      })}
    </div>
  )
}
