'use client'

import { useEffect, useState } from 'react'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts'
import { DollarSign, Users, Eye, MousePointerClick, TrendingUp, ShoppingCart, Activity, Zap } from 'lucide-react'

type Period = 'today' | 'last_3d' | 'last_7d' | 'last_14d' | 'last_30d'

const periodLabels: Record<Period, string> = {
  today: 'Hoje',
  last_3d: '3 Dias',
  last_7d: '7 Dias',
  last_14d: '14 Dias',
  last_30d: '30 Dias',
}

interface Insight {
  campaign_id: string
  campaign_name: string
  impressions: string
  reach: string
  frequency: string
  clicks: string
  ctr: string
  cpc?: string
  cpm: string
  spend: string
  actions?: { action_type: string; value: string }[]
  action_values?: { action_type: string; value: string }[]
}

function getVal(arr: { action_type: string; value: string }[] | undefined, type: string) {
  return parseFloat(arr?.find(a => a.action_type === type)?.value || '0')
}

function fmt(n: number, decimals = 2) {
  return n.toLocaleString('pt-BR', { minimumFractionDigits: decimals, maximumFractionDigits: decimals })
}

function fmtCurrency(n: number) {
  return `R$ ${fmt(n)}`
}

function KpiCard({ label, value, sub, icon: Icon, color = 'green' }: {
  label: string; value: string; sub?: string; icon: React.ElementType; color?: string
}) {
  const colors: Record<string, string> = {
    green: 'from-green-500/20 to-emerald-600/10 border-green-500/30',
    blue: 'from-blue-500/20 to-blue-600/10 border-blue-500/30',
    orange: 'from-orange-500/20 to-orange-600/10 border-orange-500/30',
    purple: 'from-purple-500/20 to-purple-600/10 border-purple-500/30',
    red: 'from-red-500/20 to-red-600/10 border-red-500/30',
    cyan: 'from-cyan-500/20 to-cyan-600/10 border-cyan-500/30',
  }
  const iconColors: Record<string, string> = {
    green: 'text-green-400', blue: 'text-blue-400', orange: 'text-orange-400',
    purple: 'text-purple-400', red: 'text-red-400', cyan: 'text-cyan-400',
  }
  return (
    <div className={`bg-gradient-to-br ${colors[color]} border rounded-xl p-5`}>
      <div className="flex items-start justify-between mb-3">
        <p className="text-xs text-slate-400 uppercase tracking-wider font-medium">{label}</p>
        <Icon size={18} className={iconColors[color]} />
      </div>
      <p className="text-2xl font-bold text-white">{value}</p>
      {sub && <p className="text-xs text-slate-400 mt-1">{sub}</p>}
    </div>
  )
}

export default function HomePage() {
  const [data, setData] = useState<any>(null)
  const [period, setPeriod] = useState<Period>('last_7d')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/data').then(r => r.json()).then(d => { setData(d); setLoading(false) })
  }, [])

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="w-10 h-10 border-2 border-green-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          <p className="text-slate-400 text-sm">Carregando dados...</p>
        </div>
      </div>
    )
  }

  const insights: Insight[] = data?.insights?.campaign?.[period]?.data || []

  const totalSpend = insights.reduce((s, i) => s + parseFloat(i.spend || '0'), 0)
  const totalImpressions = insights.reduce((s, i) => s + parseInt(i.impressions || '0'), 0)
  const totalReach = insights.reduce((s, i) => s + parseInt(i.reach || '0'), 0)
  const totalClicks = insights.reduce((s, i) => s + parseInt(i.clicks || '0'), 0)
  const avgCtr = totalImpressions > 0 ? (totalClicks / totalImpressions) * 100 : 0
  const avgCpm = totalImpressions > 0 ? (totalSpend / totalImpressions) * 1000 : 0
  const avgCpc = totalClicks > 0 ? totalSpend / totalClicks : 0

  let totalPurchases = 0
  let totalRevenue = 0
  insights.forEach(i => {
    totalPurchases += getVal(i.actions, 'purchase')
    totalRevenue += getVal(i.action_values, 'purchase')
  })
  const roas = totalSpend > 0 && totalRevenue > 0 ? totalRevenue / totalSpend : 0

  // Chart data
  const periods: Period[] = ['today', 'last_3d', 'last_7d', 'last_14d', 'last_30d']
  const chartData = periods.map(p => {
    const ins: Insight[] = data?.insights?.campaign?.[p]?.data || []
    const spend = ins.reduce((s, i) => s + parseFloat(i.spend || '0'), 0)
    const impr = ins.reduce((s, i) => s + parseInt(i.impressions || '0'), 0)
    const clk = ins.reduce((s, i) => s + parseInt(i.clicks || '0'), 0)
    const rev = ins.reduce((s, i) => s + getVal(i.action_values, 'purchase'), 0)
    return { period: periodLabels[p], spend: parseFloat(spend.toFixed(2)), impressions: impr, clicks: clk, revenue: parseFloat(rev.toFixed(2)) }
  })

  const campaigns = data?.insights?.campaign?.[period]?.data || []
  const analysis = data?.analysis || {}

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white">Visão Geral</h1>
            <p className="text-slate-400 text-sm mt-1">
              {data?.metadata?.business_name} — {data?.metadata?.currency} | {data?.metadata?.timezone_name}
            </p>
          </div>
          <div className="text-right">
            <p className="text-xs text-slate-500">Última atualização</p>
            <p className="text-sm text-slate-300 font-medium">17/03/2026</p>
          </div>
        </div>
      </div>

      {/* Period Selector */}
      <div className="flex gap-2 mb-6">
        {(Object.keys(periodLabels) as Period[]).map(p => (
          <button
            key={p}
            onClick={() => setPeriod(p)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              period === p
                ? 'bg-green-500 text-black'
                : 'bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700'
            }`}
          >
            {periodLabels[p]}
          </button>
        ))}
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <KpiCard label="Gasto Total" value={fmtCurrency(totalSpend)} sub={`${insights.length} campanhas`} icon={DollarSign} color="green" />
        <KpiCard label="Alcance" value={totalReach.toLocaleString('pt-BR')} sub={`${totalImpressions.toLocaleString('pt-BR')} impressões`} icon={Users} color="blue" />
        <KpiCard label="CTR Médio" value={`${fmt(avgCtr)}%`} sub={`${totalClicks.toLocaleString('pt-BR')} cliques`} icon={MousePointerClick} color="purple" />
        <KpiCard label="CPM Médio" value={fmtCurrency(avgCpm)} sub={`CPC: ${fmtCurrency(avgCpc)}`} icon={Eye} color="cyan" />
        <KpiCard label="Compras" value={totalPurchases.toString()} sub="conversões atribuídas" icon={ShoppingCart} color="orange" />
        <KpiCard label="Receita Atribuída" value={fmtCurrency(totalRevenue)} sub="Meta pixel" icon={TrendingUp} color="green" />
        <KpiCard label="ROAS" value={roas > 0 ? `${fmt(roas)}x` : '—'} sub="retorno sobre investimento" icon={Activity} color={roas >= 3 ? 'green' : roas >= 2 ? 'orange' : 'red'} />
        <KpiCard label="Frequência Média" value={fmt(insights.reduce((s, i) => s + parseFloat(i.frequency || '0'), 0) / Math.max(insights.length, 1))} sub="impactos por pessoa" icon={Zap} color="blue" />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <div className="bg-[#1e293b] rounded-xl p-6 border border-slate-700/50">
          <h3 className="text-sm font-semibold text-slate-300 mb-4">Evolução do Gasto (R$)</h3>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
              <XAxis dataKey="period" tick={{ fill: '#94a3b8', fontSize: 11 }} />
              <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} />
              <Tooltip
                contentStyle={{ background: '#0f172a', border: '1px solid #334155', borderRadius: 8 }}
                labelStyle={{ color: '#f1f5f9' }}
                formatter={(v: number) => [`R$ ${v.toFixed(2)}`, 'Gasto']}
              />
              <Line type="monotone" dataKey="spend" stroke="#22c55e" strokeWidth={2} dot={{ fill: '#22c55e' }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
        <div className="bg-[#1e293b] rounded-xl p-6 border border-slate-700/50">
          <h3 className="text-sm font-semibold text-slate-300 mb-4">Cliques vs Impressões</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
              <XAxis dataKey="period" tick={{ fill: '#94a3b8', fontSize: 11 }} />
              <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} />
              <Tooltip
                contentStyle={{ background: '#0f172a', border: '1px solid #334155', borderRadius: 8 }}
                labelStyle={{ color: '#f1f5f9' }}
              />
              <Bar dataKey="clicks" fill="#22c55e" name="Cliques" radius={[4, 4, 0, 0]} />
              <Bar dataKey="revenue" fill="#f97316" name="Receita (R$)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Campaigns Table */}
      <div className="bg-[#1e293b] rounded-xl border border-slate-700/50 overflow-hidden">
        <div className="p-5 border-b border-slate-700/50">
          <h3 className="font-semibold text-white">Resumo das Campanhas</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-700/50">
                <th className="text-left px-5 py-3 text-xs text-slate-400 uppercase tracking-wider font-medium">Campanha</th>
                <th className="text-right px-4 py-3 text-xs text-slate-400 uppercase tracking-wider font-medium">Gasto</th>
                <th className="text-right px-4 py-3 text-xs text-slate-400 uppercase tracking-wider font-medium">Alcance</th>
                <th className="text-right px-4 py-3 text-xs text-slate-400 uppercase tracking-wider font-medium">CTR</th>
                <th className="text-right px-4 py-3 text-xs text-slate-400 uppercase tracking-wider font-medium">CPC</th>
                <th className="text-right px-4 py-3 text-xs text-slate-400 uppercase tracking-wider font-medium">CPM</th>
                <th className="text-right px-4 py-3 text-xs text-slate-400 uppercase tracking-wider font-medium">Compras</th>
                <th className="text-right px-4 py-3 text-xs text-slate-400 uppercase tracking-wider font-medium">ROAS</th>
                <th className="text-center px-4 py-3 text-xs text-slate-400 uppercase tracking-wider font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {campaigns.map((c: Insight, idx: number) => {
                const spend = parseFloat(c.spend)
                const ctr = parseFloat(c.ctr || '0')
                const cpm = parseFloat(c.cpm || '0')
                const cpc = parseFloat(c.cpc || '0')
                const purchases = getVal(c.actions, 'purchase')
                const revenue = getVal(c.action_values, 'purchase')
                const roasVal = spend > 0 && revenue > 0 ? revenue / spend : 0

                const assessment = analysis?.campaigns?.find((ac: any) => ac.id === c.campaign_id)?.status_assessment || 'attention'
                const statusColor = assessment === 'healthy' ? 'text-green-400 bg-green-500/10' : assessment === 'critical' ? 'text-red-400 bg-red-500/10' : 'text-yellow-400 bg-yellow-500/10'
                const statusLabel = assessment === 'healthy' ? 'Saudável' : assessment === 'critical' ? 'Crítico' : 'Atenção'

                return (
                  <tr key={idx} className="border-b border-slate-700/30 hover:bg-slate-700/20 transition-colors">
                    <td className="px-5 py-4">
                      <p className="text-white font-medium text-xs">{c.campaign_name.replace(/\[V4\]-/, '')}</p>
                      <p className="text-slate-500 text-xs mt-0.5">Freq: {parseFloat(c.frequency).toFixed(2)}</p>
                    </td>
                    <td className="text-right px-4 py-4 text-white font-semibold">{fmtCurrency(spend)}</td>
                    <td className="text-right px-4 py-4 text-slate-300">{parseInt(c.reach).toLocaleString('pt-BR')}</td>
                    <td className={`text-right px-4 py-4 font-medium ${ctr >= 1.5 ? 'text-green-400' : ctr >= 1 ? 'text-yellow-400' : 'text-red-400'}`}>
                      {fmt(ctr)}%
                    </td>
                    <td className={`text-right px-4 py-4 font-medium ${cpc > 0 && cpc <= 2 ? 'text-green-400' : cpc > 2 ? 'text-red-400' : 'text-slate-400'}`}>
                      {cpc > 0 ? fmtCurrency(cpc) : '—'}
                    </td>
                    <td className={`text-right px-4 py-4 font-medium ${cpm <= 15 ? 'text-green-400' : 'text-yellow-400'}`}>
                      {fmtCurrency(cpm)}
                    </td>
                    <td className="text-right px-4 py-4 text-slate-300">{purchases > 0 ? purchases : '—'}</td>
                    <td className={`text-right px-4 py-4 font-semibold ${roasVal >= 3 ? 'text-green-400' : roasVal >= 2 ? 'text-yellow-400' : roasVal > 0 ? 'text-red-400' : 'text-slate-500'}`}>
                      {roasVal > 0 ? `${fmt(roasVal)}x` : '—'}
                    </td>
                    <td className="text-center px-4 py-4">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${statusColor}`}>
                        {statusLabel}
                      </span>
                    </td>
                  </tr>
                )
              })}
              {campaigns.length === 0 && (
                <tr><td colSpan={9} className="text-center py-8 text-slate-500">Sem dados para o período selecionado</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
