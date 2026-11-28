interface ProgressCardProps {
  label: string
  progress: number
  color: 'emerald' | 'sky' | 'rose' | 'amber'
}

export function ProgressCard({ label, progress, color }: ProgressCardProps) {
  const colorClass = {
    emerald: 'bg-emerald-400',
    sky: 'bg-sky-400',
    rose: 'bg-rose-400',
    amber: 'bg-amber-400',
  }[color]

  return (
    <div className="rounded-3xl border border-slate-800 bg-slate-900 p-5 shadow-xl shadow-slate-950/20">
      <div className="flex items-center justify-between gap-4">
        <p className="text-sm text-slate-400">{label}</p>
        <p className="text-lg font-semibold text-white">{progress}%</p>
      </div>
      <div className="mt-4 h-2 rounded-full bg-slate-800">
        <div className={`h-full rounded-full ${colorClass}`} style={{ width: `${progress}%` }} />
      </div>
    </div>
  )
}
