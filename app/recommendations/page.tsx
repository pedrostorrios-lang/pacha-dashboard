'use client'

import { useEffect, useState } from 'react'
import { AlertTriangle, CheckCircle, TrendingUp, Zap, Target, BarChart2 } from 'lucide-react'

export default function RecommendationsPage() {
  const [data, setData] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [checked, setChecked] = useState<Record<string, boolean>>({})

  useEffect(() => {
    fetch('/api/data').then(r => r.json()).then(d => { setData(d); setLoading(false) })
  }, [])

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="w-10 h-10 border-2 border-green-500 border-t-transparent rounded-full animate-spin" />
    </div>
  )

  const analysis = data?.analysis || {}
  const generalRecs = analysis?.general_recommendations || []
  const campaignRecs = analysis?.campaigns || []
  const adsetRecs = analysis?.adsets || []
  const creativeRecs = analysis?.creatives || []

  const urgencyConfig: Record<string, { color: string; bg: string; icon: React.ElementType; label: string }> = {
    alta: { color: 'text-red-400', bg: 'border-red-500/30 bg-red-500/5', icon: AlertTriangle, label: 'Alta' },
    média: { color: 'text-yellow-400', bg: 'border-yellow-500/30 bg-yellow-500/5', icon: Zap, label: 'Média' },
    baixa: { color: 'text-blue-400', bg: 'border-blue-500/30 bg-blue-500/5', icon: TrendingUp, label: 'Baixa' },
  }

  const recTypeConfig: Record<string, { color: string; label: string }> = {
    scale: { color: 'text-green-400 bg-green-500/10', label: 'Escalar' },
    maintain: { color: 'text-blue-400 bg-blue-500/10', label: 'Manter' },
    pause: { color: 'text-red-400 bg-red-500/10', label: 'Pausar' },
    test: { color: 'text-yellow-400 bg-yellow-500/10', label: 'Testar' },
  }

  const completedCount = Object.values(checked).filter(Boolean).length
  const totalActions = generalRecs.length

  return (
    <div>
      <div className="mb-6 flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Recomendações</h1>
          <p className="text-slate-400 text-sm mt-1">Ações priorizadas para melhorar performance</p>
        </div>
        <div className="bg-[#1e293b] rounded-xl px-5 py-3 border border-slate-700/50 text-center">
          <p className="text-2xl font-bold text-green-400">{completedCount}/{totalActions}</p>
          <p className="text-xs text-slate-400">ações concluídas</p>
        </div>
      </div>

      {/* Progress bar */}
      <div className="bg-slate-800 rounded-full h-2 mb-8 overflow-hidden">
        <div
          className="bg-gradient-to-r from-green-500 to-emerald-400 h-full rounded-full transition-all duration-500"
          style={{ width: `${totalActions > 0 ? (completedCount / totalActions) * 100 : 0}%` }}
        />
      </div>

      {/* Priority Actions */}
      <div className="mb-8">
        <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
          <Target size={18} className="text-green-400" />
          Ações Prioritárias
        </h2>
        <div className="space-y-4">
          {generalRecs.map((rec: any, idx: number) => {
            const urgKey = rec.urgency as string
            const urg = urgencyConfig[urgKey] || urgencyConfig['média']
            const UrgIcon = urg.icon
            const id = `gen_${idx}`
            const done = checked[id]
            return (
              <div key={id} className={`rounded-xl border p-5 transition-all ${done ? 'opacity-60' : ''} ${urg.bg}`}>
                <div className="flex items-start gap-4">
                  <button
                    onClick={() => setChecked(c => ({ ...c, [id]: !c[id] }))}
                    className={`mt-0.5 w-5 h-5 rounded border-2 flex items-center justify-center shrink-0 transition-all ${done ? 'bg-green-500 border-green-500' : 'border-slate-500 hover:border-green-400'}`}
                  >
                    {done && <CheckCircle size={14} className="text-black" />}
                  </button>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      <span className="text-xs font-bold text-slate-400">PRIORIDADE {rec.priority}</span>
                      <span className={`flex items-center gap-1 text-xs font-medium ${urg.color}`}>
                        <UrgIcon size={10} /> {urg.label}
                      </span>
                    </div>
                    <h3 className={`font-semibold text-sm mb-2 ${done ? 'line-through text-slate-500' : 'text-white'}`}>
                      {rec.action}
                    </h3>
                    <p className="text-xs text-slate-400 mb-2">{rec.rationale}</p>
                    <div className="flex items-center gap-2 text-xs">
                      <span className="text-slate-500">Impacto esperado:</span>
                      <span className="text-green-400">{rec.expected_impact}</span>
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Campaign Recommendations */}
      <div className="mb-8">
        <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
          <BarChart2 size={18} className="text-blue-400" />
          Por Campanha
        </h2>
        <div className="space-y-3">
          {campaignRecs.map((camp: any) => {
            const statusColor = camp.status_assessment === 'healthy' ? 'text-green-400 bg-green-500/10' : camp.status_assessment === 'critical' ? 'text-red-400 bg-red-500/10' : 'text-yellow-400 bg-yellow-500/10'
            const statusLabel = camp.status_assessment === 'healthy' ? 'Saudável' : camp.status_assessment === 'critical' ? 'Crítico' : 'Atenção'
            return (
              <div key={camp.id} className="bg-[#1e293b] rounded-xl p-5 border border-slate-700/50">
                <div className="flex items-start justify-between gap-3 mb-2">
                  <p className="font-medium text-white text-sm">{camp.name.replace('[V4]-', '')}</p>
                  <span className={`text-xs px-2 py-0.5 rounded font-medium ${statusColor}`}>{statusLabel}</span>
                </div>
                {camp.notes && <p className="text-xs text-slate-400">{camp.notes}</p>}
              </div>
            )
          })}
        </div>
      </div>

      {/* Adset Recommendations */}
      <div className="mb-8">
        <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
          <Zap size={18} className="text-yellow-400" />
          Por Conjunto de Anúncios
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {adsetRecs.map((adset: any) => {
            const rec = recTypeConfig[adset.recommendation] || recTypeConfig.maintain
            return (
              <div key={adset.id} className="bg-[#1e293b] rounded-xl p-5 border border-slate-700/50">
                <div className="flex items-start justify-between gap-3 mb-2">
                  <p className="font-medium text-white text-sm">{adset.name}</p>
                  <span className={`text-xs px-2 py-0.5 rounded font-medium ${rec.color}`}>{rec.label}</span>
                </div>
                {adset.metrics_7d && (
                  <div className="grid grid-cols-3 gap-2 mb-3">
                    <div><p className="text-xs text-slate-500">Gasto 7d</p><p className="text-xs font-medium text-white">R$ {adset.metrics_7d.spend?.toFixed(2)}</p></div>
                    <div><p className="text-xs text-slate-500">CTR 7d</p><p className="text-xs font-medium text-white">{adset.metrics_7d.ctr?.toFixed(2)}%</p></div>
                    <div><p className="text-xs text-slate-500">ROAS 7d</p><p className="text-xs font-medium text-green-400">{adset.metrics_7d.roas ? `${adset.metrics_7d.roas.toFixed(2)}x` : '—'}</p></div>
                  </div>
                )}
                {adset.alerts && adset.alerts.length > 0 && (
                  <div className="mb-2 space-y-1">
                    {adset.alerts.map((alert: string, i: number) => (
                      <p key={i} className="text-xs text-yellow-400 flex items-center gap-1"><AlertTriangle size={10} />{alert}</p>
                    ))}
                  </div>
                )}
                {adset.reason && <p className="text-xs text-slate-400 italic">{adset.reason}</p>}
              </div>
            )
          })}
        </div>
      </div>

      {/* Creative Recommendations */}
      <div>
        <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
          <TrendingUp size={18} className="text-purple-400" />
          Por Criativo
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {creativeRecs.map((cr: any) => {
            const rec = recTypeConfig[cr.recommendation] || recTypeConfig.maintain
            const fatigueColors: Record<string, string> = { fresh: 'text-green-400', moderate: 'text-yellow-400', high: 'text-red-400' }
            const fatigueLabels: Record<string, string> = { fresh: 'Fresco', moderate: 'Fadiga Moderada', high: 'Fadiga Alta' }
            return (
              <div key={cr.ad_id} className="bg-[#1e293b] rounded-xl p-4 border border-slate-700/50">
                <div className="flex items-start justify-between gap-2 mb-2">
                  <p className="font-medium text-white text-xs">{cr.ad_name}</p>
                  <span className={`text-xs px-2 py-0.5 rounded font-medium shrink-0 ${rec.color}`}>{rec.label}</span>
                </div>
                {cr.body_preview && <p className="text-xs text-slate-400 line-clamp-2 mb-3">{cr.body_preview}</p>}
                <div className="grid grid-cols-3 gap-2 mb-2 text-xs">
                  <div><p className="text-slate-500">CTR 7d</p><p className={`font-medium ${cr.metrics_7d?.ctr >= 2 ? 'text-green-400' : 'text-yellow-400'}`}>{cr.metrics_7d?.ctr?.toFixed(2)}%</p></div>
                  <div><p className="text-slate-500">CPC</p><p className="font-medium text-white">R$ {cr.metrics_7d?.cpc?.toFixed(2)}</p></div>
                  <div><p className="text-slate-500">Compras</p><p className="font-medium text-white">{cr.metrics_7d?.purchases || '—'}</p></div>
                </div>
                <div className="flex items-center justify-between">
                  <span className={`text-xs font-medium ${fatigueColors[cr.fatigue_status] || 'text-slate-400'}`}>
                    {fatigueLabels[cr.fatigue_status] || 'Desconhecido'}
                  </span>
                </div>
                {cr.note && <p className="text-xs text-slate-400 italic mt-2">{cr.note}</p>}
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
