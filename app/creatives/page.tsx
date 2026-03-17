'use client'

import { useEffect, useState } from 'react'
import { Image as ImageIcon, TrendingUp, TrendingDown, Minus, AlertTriangle } from 'lucide-react'

type SortKey = 'ctr' | 'cpc' | 'spend' | 'purchases'
type Period = 'last_7d' | 'last_30d'

function fmt(n: number, d = 2) { return n.toLocaleString('pt-BR', { minimumFractionDigits: d, maximumFractionDigits: d }) }
function fmtR(n: number) { return `R$ ${fmt(n)}` }

function getVal(arr: { action_type: string; value: string }[] | undefined, type: string) {
  return parseFloat(arr?.find(a => a.action_type === type)?.value || '0')
}

interface CreativeData {
  ad_id: string
  ad_name: string
  adset_id: string
  campaign_id: string
  thumbnail_url?: string
  body?: string
  title?: string
  spend: number
  impressions: number
  ctr: number
  cpc: number
  cpm: number
  frequency: number
  purchases: number
  clicks: number
  status: string
  fatigue: string
  recommendation: string
}

export default function CreativesPage() {
  const [data, setData] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [period, setPeriod] = useState<Period>('last_7d')
  const [sortBy, setSortBy] = useState<SortKey>('ctr')
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc')

  useEffect(() => {
    fetch('/api/data').then(r => r.json()).then(d => { setData(d); setLoading(false) })
  }, [])

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="w-10 h-10 border-2 border-green-500 border-t-transparent rounded-full animate-spin" />
    </div>
  )

  const adInsights = data?.insights?.ad?.[period]?.data || []
  const ads = data?.ads?.data || []
  const analysisCreatives = data?.analysis?.creatives || []

  // Merge ad data with insights
  const creatives: CreativeData[] = adInsights.map((ins: any) => {
    const ad = ads.find((a: any) => a.id === ins.ad_id)
    const analysisC = analysisCreatives.find((c: any) => c.ad_id === ins.ad_id)
    return {
      ad_id: ins.ad_id,
      ad_name: ins.ad_name,
      adset_id: ins.adset_id,
      campaign_id: ins.campaign_id,
      thumbnail_url: ad?.creative?.thumbnail_url,
      body: ad?.creative?.body,
      title: ad?.creative?.title,
      spend: parseFloat(ins.spend || '0'),
      impressions: parseInt(ins.impressions || '0'),
      ctr: parseFloat(ins.ctr || '0'),
      cpc: parseFloat(ins.cpc || '0'),
      cpm: parseFloat(ins.cpm || '0'),
      frequency: parseFloat(ins.frequency || '0'),
      purchases: getVal(ins.actions, 'purchase'),
      clicks: parseInt(ins.clicks || '0'),
      status: ad?.effective_status || 'UNKNOWN',
      fatigue: analysisC?.fatigue_status || (parseFloat(ins.frequency || '0') > 3 ? 'high' : 'fresh'),
      recommendation: analysisC?.recommendation || 'maintain',
    }
  })

  const sorted = [...creatives].sort((a, b) => {
    const v = sortDir === 'desc' ? b[sortBy] - a[sortBy] : a[sortBy] - b[sortBy]
    return v
  })

  function toggleSort(key: SortKey) {
    if (sortBy === key) setSortDir(d => d === 'desc' ? 'asc' : 'desc')
    else { setSortBy(key); setSortDir('desc') }
  }

  const recConfig: Record<string, { label: string; color: string }> = {
    scale: { label: 'Escalar', color: 'text-green-400 bg-green-500/10 border-green-500/30' },
    maintain: { label: 'Manter', color: 'text-blue-400 bg-blue-500/10 border-blue-500/30' },
    pause: { label: 'Pausar', color: 'text-red-400 bg-red-500/10 border-red-500/30' },
    test: { label: 'Testar', color: 'text-yellow-400 bg-yellow-500/10 border-yellow-500/30' },
  }
  const fatigueConfig: Record<string, { label: string; color: string }> = {
    fresh: { label: 'Fresco', color: 'text-green-400' },
    moderate: { label: 'Moderado', color: 'text-yellow-400' },
    high: { label: 'Fadiga Alta', color: 'text-red-400' },
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white">Criativos</h1>
        <p className="text-slate-400 text-sm mt-1">Performance e análise de fadiga por criativo</p>
      </div>

      <div className="flex flex-wrap gap-3 mb-6">
        <div className="flex gap-2">
          {(['last_7d', 'last_30d'] as Period[]).map(p => (
            <button key={p} onClick={() => setPeriod(p)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${period === p ? 'bg-green-500 text-black' : 'bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700'}`}>
              {p === 'last_7d' ? '7 Dias' : '30 Dias'}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2 ml-4">
          <span className="text-xs text-slate-400">Ordenar por:</span>
          {(['ctr', 'cpc', 'spend', 'purchases'] as SortKey[]).map(k => {
            const labels: Record<SortKey, string> = { ctr: 'CTR', cpc: 'CPC', spend: 'Gasto', purchases: 'Compras' }
            return (
              <button key={k} onClick={() => toggleSort(k)}
                className={`flex items-center gap-1 px-3 py-1.5 rounded text-xs font-medium transition-all ${sortBy === k ? 'bg-slate-600 text-white' : 'bg-slate-800 text-slate-400 hover:text-white'}`}>
                {labels[k]}
                {sortBy === k && (sortDir === 'desc' ? <TrendingDown size={10} /> : <TrendingUp size={10} />)}
              </button>
            )
          })}
        </div>
      </div>

      {/* Summary stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
        {[
          { label: 'Total Criativos', value: sorted.length.toString() },
          { label: 'CTR Médio', value: `${fmt(sorted.reduce((s, c) => s + c.ctr, 0) / Math.max(sorted.length, 1))}%` },
          { label: 'Gasto Total', value: fmtR(sorted.reduce((s, c) => s + c.spend, 0)) },
          { label: 'Total Compras', value: sorted.reduce((s, c) => s + c.purchases, 0).toString() },
        ].map(stat => (
          <div key={stat.label} className="bg-[#1e293b] rounded-xl p-4 border border-slate-700/50">
            <p className="text-xs text-slate-400 mb-1">{stat.label}</p>
            <p className="text-xl font-bold text-white">{stat.value}</p>
          </div>
        ))}
      </div>

      {/* Creatives grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {sorted.map((cr, idx) => {
          const rec = recConfig[cr.recommendation] || recConfig.maintain
          const fatigue = fatigueConfig[cr.fatigue] || fatigueConfig.fresh
          const analysisC = analysisCreatives.find((c: any) => c.ad_id === cr.ad_id)
          return (
            <div key={cr.ad_id + idx} className="bg-[#1e293b] rounded-xl border border-slate-700/50 overflow-hidden flex flex-col">
              {/* Thumbnail */}
              <div className="relative h-40 bg-slate-800">
                {cr.thumbnail_url ? (
                  <img
                    src={cr.thumbnail_url}
                    alt={cr.ad_name}
                    className="w-full h-full object-cover"
                    onError={(e) => { (e.target as HTMLImageElement).style.display = 'none' }}
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <ImageIcon size={40} className="text-slate-600" />
                  </div>
                )}
                {/* Rank badge */}
                <div className="absolute top-2 left-2 w-7 h-7 bg-black/70 rounded-full flex items-center justify-center">
                  <span className="text-xs font-bold text-white">#{idx + 1}</span>
                </div>
                {/* Status badges */}
                <div className="absolute top-2 right-2 flex flex-col gap-1 items-end">
                  <span className={`text-xs px-2 py-0.5 rounded-full border ${rec.color} font-medium`}>{rec.label}</span>
                  <span className={`text-xs font-medium ${fatigue.color}`}>{fatigue.label}</span>
                </div>
                {/* Status indicator */}
                <div className="absolute bottom-2 left-2">
                  <span className={`flex items-center gap-1 text-xs px-2 py-0.5 rounded-full ${cr.status === 'ACTIVE' ? 'bg-green-500/20 text-green-400' : 'bg-slate-700/80 text-slate-400'}`}>
                    <span className={`w-1.5 h-1.5 rounded-full ${cr.status === 'ACTIVE' ? 'bg-green-400' : 'bg-slate-500'}`} />
                    {cr.status === 'ACTIVE' ? 'Ativo' : 'Pausado'}
                  </span>
                </div>
              </div>

              {/* Content */}
              <div className="p-4 flex-1 flex flex-col">
                <p className="text-sm font-semibold text-white mb-1">{cr.ad_name}</p>
                {cr.body && (
                  <p className="text-xs text-slate-400 line-clamp-2 mb-3 flex-1">{cr.body}</p>
                )}

                {/* Metrics */}
                <div className="grid grid-cols-3 gap-2 mt-auto">
                  <div className="text-center">
                    <p className="text-xs text-slate-500">CTR</p>
                    <p className={`text-sm font-bold ${cr.ctr >= 2 ? 'text-green-400' : cr.ctr >= 1.5 ? 'text-yellow-400' : 'text-red-400'}`}>{fmt(cr.ctr)}%</p>
                  </div>
                  <div className="text-center">
                    <p className="text-xs text-slate-500">CPC</p>
                    <p className={`text-sm font-bold ${cr.cpc <= 1 ? 'text-green-400' : cr.cpc <= 2 ? 'text-yellow-400' : 'text-red-400'}`}>{cr.cpc > 0 ? fmtR(cr.cpc) : '—'}</p>
                  </div>
                  <div className="text-center">
                    <p className="text-xs text-slate-500">Gasto</p>
                    <p className="text-sm font-bold text-white">{fmtR(cr.spend)}</p>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-2 mt-2">
                  <div className="text-center">
                    <p className="text-xs text-slate-500">CPM</p>
                    <p className={`text-sm font-medium ${cr.cpm <= 15 ? 'text-green-400' : 'text-yellow-400'}`}>{fmtR(cr.cpm)}</p>
                  </div>
                  <div className="text-center">
                    <p className="text-xs text-slate-500">Compras</p>
                    <p className="text-sm font-medium text-white">{cr.purchases > 0 ? cr.purchases : '—'}</p>
                  </div>
                  <div className="text-center">
                    <p className="text-xs text-slate-500">Freq</p>
                    <p className={`text-sm font-medium ${cr.frequency > 3 ? 'text-yellow-400' : 'text-white'}`}>{fmt(cr.frequency)}</p>
                  </div>
                </div>

                {analysisC?.note && (
                  <div className="mt-3 p-2 bg-slate-800/50 rounded-lg">
                    <p className="text-xs text-slate-400 italic">{analysisC.note}</p>
                  </div>
                )}
              </div>
            </div>
          )
        })}
        {sorted.length === 0 && (
          <div className="col-span-3 text-center py-12 text-slate-500">
            <ImageIcon size={48} className="mx-auto mb-3 opacity-30" />
            <p>Nenhum criativo com dados para o período</p>
          </div>
        )}
      </div>
    </div>
  )
}
