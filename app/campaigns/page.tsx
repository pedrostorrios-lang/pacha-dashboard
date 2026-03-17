'use client'

import { useEffect, useState } from 'react'
import { ChevronDown, ChevronRight, TrendingUp, TrendingDown, AlertTriangle, CheckCircle, XCircle } from 'lucide-react'

type Period = 'today' | 'last_3d' | 'last_7d' | 'last_14d' | 'last_30d'
const periodLabels: Record<Period, string> = {
  today: 'Hoje', last_3d: '3 Dias', last_7d: '7 Dias', last_14d: '14 Dias', last_30d: '30 Dias'
}

function getVal(arr: { action_type: string; value: string }[] | undefined, type: string) {
  return parseFloat(arr?.find(a => a.action_type === type)?.value || '0')
}
function fmt(n: number, d = 2) { return n.toLocaleString('pt-BR', { minimumFractionDigits: d, maximumFractionDigits: d }) }
function fmtR(n: number) { return `R$ ${fmt(n)}` }

function MetricBadge({ label, value, status }: { label: string; value: string; status?: 'good' | 'warn' | 'bad' | 'neutral' }) {
  const colors = { good: 'text-green-400 bg-green-500/10', warn: 'text-yellow-400 bg-yellow-500/10', bad: 'text-red-400 bg-red-500/10', neutral: 'text-slate-300 bg-slate-700/50' }
  const c = colors[status || 'neutral']
  return (
    <div className={`rounded-lg px-3 py-2 ${c}`}>
      <p className="text-xs opacity-70 mb-0.5">{label}</p>
      <p className="font-bold text-sm">{value}</p>
    </div>
  )
}

export default function CampaignsPage() {
  const [data, setData] = useState<any>(null)
  const [period, setPeriod] = useState<Period>('last_7d')
  const [expanded, setExpanded] = useState<Record<string, boolean>>({})
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/data').then(r => r.json()).then(d => { setData(d); setLoading(false) })
  }, [])

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="w-10 h-10 border-2 border-green-500 border-t-transparent rounded-full animate-spin mx-auto" />
    </div>
  )

  const campaignInsights = data?.insights?.campaign?.[period]?.data || []
  const adsetInsights = data?.insights?.adset?.[period]?.data || []
  const campaigns = data?.campaigns?.data || []
  const adsets = data?.adsets?.data || []
  const analysis = data?.analysis || {}

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white">Campanhas</h1>
        <p className="text-slate-400 text-sm mt-1">Performance detalhada por campanha e conjunto de anúncios</p>
      </div>

      <div className="flex gap-2 mb-6">
        {(Object.keys(periodLabels) as Period[]).map(p => (
          <button key={p} onClick={() => setPeriod(p)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${period === p ? 'bg-green-500 text-black' : 'bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700'}`}>
            {periodLabels[p]}
          </button>
        ))}
      </div>

      <div className="space-y-4">
        {campaigns.map((camp: any) => {
          const insight = campaignInsights.find((i: any) => i.campaign_id === camp.id)
          const campAdsets = adsets.filter((as: any) => as.campaign_id === camp.id)
          const analysisItem = analysis?.campaigns?.find((c: any) => c.id === camp.id)
          const isExpanded = expanded[camp.id]

          const spend = parseFloat(insight?.spend || '0')
          const ctr = parseFloat(insight?.ctr || '0')
          const cpm = parseFloat(insight?.cpm || '0')
          const cpc = parseFloat(insight?.cpc || '0')
          const freq = parseFloat(insight?.frequency || '0')
          const purchases = getVal(insight?.actions, 'purchase')
          const revenue = getVal(insight?.action_values, 'purchase')
          const roas = spend > 0 && revenue > 0 ? revenue / spend : 0

          const assessment = analysisItem?.status_assessment || 'attention'
          const StatusIcon = assessment === 'healthy' ? CheckCircle : assessment === 'critical' ? XCircle : AlertTriangle
          const statusColor = assessment === 'healthy' ? 'text-green-400' : assessment === 'critical' ? 'text-red-400' : 'text-yellow-400'
          const statusLabel = assessment === 'healthy' ? 'Saudável' : assessment === 'critical' ? 'Crítico' : 'Atenção'

          return (
            <div key={camp.id} className="bg-[#1e293b] rounded-xl border border-slate-700/50 overflow-hidden">
              <div
                className="p-5 cursor-pointer hover:bg-slate-700/20 transition-colors"
                onClick={() => setExpanded(e => ({ ...e, [camp.id]: !e[camp.id] }))}
              >
                <div className="flex items-start gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 mb-1">
                      <span className={`flex items-center gap-1.5 text-xs font-medium ${statusColor}`}>
                        <StatusIcon size={13} />
                        {statusLabel}
                      </span>
                      <span className="text-xs text-slate-500 bg-slate-700/50 px-2 py-0.5 rounded">
                        {camp.objective?.replace('OUTCOME_', '')}
                      </span>
                    </div>
                    <h3 className="font-semibold text-white text-sm">{camp.name}</h3>
                    {analysisItem?.notes && (
                      <p className="text-xs text-slate-400 mt-1 line-clamp-2">{analysisItem.notes}</p>
                    )}
                  </div>
                  <div className="flex items-center gap-6 shrink-0">
                    {insight ? (
                      <div className="grid grid-cols-4 gap-3">
                        <MetricBadge label="Gasto" value={fmtR(spend)} status="neutral" />
                        <MetricBadge label="CTR" value={`${fmt(ctr)}%`} status={ctr >= 1.5 ? 'good' : ctr >= 1 ? 'warn' : 'bad'} />
                        <MetricBadge label="CPM" value={fmtR(cpm)} status={cpm <= 15 ? 'good' : cpm <= 20 ? 'warn' : 'bad'} />
                        <MetricBadge label="ROAS" value={roas > 0 ? `${fmt(roas)}x` : '—'} status={roas >= 3 ? 'good' : roas >= 2 ? 'warn' : roas > 0 ? 'bad' : 'neutral'} />
                      </div>
                    ) : (
                      <p className="text-slate-500 text-xs">Sem dados para o período</p>
                    )}
                    <div className={`transition-transform ${isExpanded ? 'rotate-90' : ''}`}>
                      <ChevronRight size={18} className="text-slate-400" />
                    </div>
                  </div>
                </div>
              </div>

              {isExpanded && (
                <div className="border-t border-slate-700/50">
                  {/* Full metrics row */}
                  {insight && (
                    <div className="px-5 py-4 bg-slate-800/30 grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3 border-b border-slate-700/30">
                      {[
                        { label: 'Impressões', value: parseInt(insight.impressions).toLocaleString('pt-BR') },
                        { label: 'Alcance', value: parseInt(insight.reach).toLocaleString('pt-BR') },
                        { label: 'Frequência', value: fmt(freq), warn: freq > 3 },
                        { label: 'Cliques', value: parseInt(insight.clicks).toLocaleString('pt-BR') },
                        { label: 'CPC', value: cpc > 0 ? fmtR(cpc) : '—' },
                        { label: 'Compras', value: purchases > 0 ? purchases.toString() : '—' },
                        { label: 'Receita', value: revenue > 0 ? fmtR(revenue) : '—' },
                        { label: 'CPA', value: purchases > 0 ? fmtR(spend / purchases) : '—' },
                      ].map(({ label, value, warn }) => (
                        <div key={label} className="text-center">
                          <p className="text-xs text-slate-500 mb-1">{label}</p>
                          <p className={`font-semibold text-sm ${warn ? 'text-yellow-400' : 'text-white'}`}>{value}</p>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Adsets */}
                  <div className="p-5">
                    <p className="text-xs text-slate-400 uppercase tracking-wider font-medium mb-3">Conjuntos de Anúncios</p>
                    <div className="space-y-2">
                      {campAdsets.map((adset: any) => {
                        const asInsight = adsetInsights.find((i: any) => i.adset_id === adset.id)
                        const asAnalysis = analysis?.adsets?.find((a: any) => a.id === adset.id)
                        const asSpend = parseFloat(asInsight?.spend || '0')
                        const asCtr = parseFloat(asInsight?.ctr || '0')
                        const asCpc = parseFloat(asInsight?.cpc || '0')
                        const asFreq = parseFloat(asInsight?.frequency || '0')
                        const asPurchases = getVal(asInsight?.actions, 'purchase')
                        const asRevenue = getVal(asInsight?.action_values, 'purchase')
                        const asRoas = asSpend > 0 && asRevenue > 0 ? asRevenue / asSpend : 0
                        const rec = asAnalysis?.recommendation || 'maintain'
                        const recColors: Record<string, string> = {
                          scale: 'text-green-400 bg-green-500/10',
                          maintain: 'text-blue-400 bg-blue-500/10',
                          pause: 'text-red-400 bg-red-500/10',
                          test: 'text-yellow-400 bg-yellow-500/10',
                        }
                        const recLabels: Record<string, string> = {
                          scale: 'Escalar', maintain: 'Manter', pause: 'Pausar', test: 'Testar'
                        }
                        return (
                          <div key={adset.id} className="bg-slate-800/50 rounded-lg p-4 border border-slate-700/30">
                            <div className="flex items-center justify-between mb-2">
                              <div className="flex items-center gap-2">
                                <span className={`w-1.5 h-1.5 rounded-full ${adset.status === 'ACTIVE' ? 'bg-green-400' : 'bg-slate-500'}`} />
                                <p className="text-sm font-medium text-white">{adset.name}</p>
                                <span className={`text-xs px-2 py-0.5 rounded font-medium ${recColors[rec]}`}>{recLabels[rec]}</span>
                              </div>
                              <p className="text-xs text-slate-500">Budget: {fmtR(parseFloat(adset.daily_budget || '0') / 100)}/dia</p>
                            </div>
                            {asInsight ? (
                              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 text-xs">
                                <div><p className="text-slate-500">Gasto</p><p className="text-white font-medium">{fmtR(asSpend)}</p></div>
                                <div><p className="text-slate-500">CTR</p><p className={`font-medium ${asCtr >= 1.5 ? 'text-green-400' : asCtr >= 1 ? 'text-yellow-400' : 'text-red-400'}`}>{fmt(asCtr)}%</p></div>
                                <div><p className="text-slate-500">CPC</p><p className={`font-medium ${asCpc <= 2 ? 'text-green-400' : 'text-red-400'}`}>{fmtR(asCpc)}</p></div>
                                <div><p className="text-slate-500">Freq</p><p className={`font-medium ${asFreq > 3 ? 'text-yellow-400' : 'text-white'}`}>{fmt(asFreq)}</p></div>
                                <div><p className="text-slate-500">Compras</p><p className="text-white font-medium">{asPurchases > 0 ? asPurchases : '—'}</p></div>
                                <div><p className="text-slate-500">ROAS</p><p className={`font-medium ${asRoas >= 3 ? 'text-green-400' : asRoas > 0 ? 'text-yellow-400' : 'text-slate-400'}`}>{asRoas > 0 ? `${fmt(asRoas)}x` : '—'}</p></div>
                              </div>
                            ) : (
                              <p className="text-xs text-slate-500">Sem dados de insights para este período</p>
                            )}
                            {asAnalysis?.alerts && asAnalysis.alerts.length > 0 && (
                              <div className="mt-2 space-y-1">
                                {asAnalysis.alerts.map((alert: string, i: number) => (
                                  <p key={i} className="text-xs text-yellow-400 flex items-center gap-1"><AlertTriangle size={10} />{alert}</p>
                                ))}
                              </div>
                            )}
                            {asAnalysis?.reason && (
                              <p className="text-xs text-slate-400 mt-2 italic">{asAnalysis.reason}</p>
                            )}
                          </div>
                        )
                      })}
                      {campAdsets.length === 0 && <p className="text-slate-500 text-sm">Nenhum conjunto de anúncios encontrado</p>}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
