import { motion } from 'framer-motion'

interface FeaturePageProps {
  title: string
  description: string
  note?: string
}

export default function FeaturePage({ title, description, note }: FeaturePageProps) {
  return (
    <div className="max-w-6xl mx-auto px-6 py-10">
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="rounded-3xl border border-slate-800 bg-slate-900/80 p-10 shadow-xl shadow-slate-950/30"
      >
        <h1 className="text-4xl font-semibold text-white mb-4">{title}</h1>
        <p className="text-slate-400 leading-relaxed mb-6">{description}</p>
        {note ? (
          <div className="rounded-3xl border border-slate-700 bg-slate-800/80 px-5 py-4 text-slate-300">
            {note}
          </div>
        ) : null}
      </motion.section>
    </div>
  )
}
