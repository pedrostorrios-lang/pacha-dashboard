'use client'

import { useEffect, useState } from 'react'
import { Download, FileText, FileJson, Table, CheckCircle } from 'lucide-react'

function fmt(n: number, d = 2) { return n.toLocaleString('pt-BR', { minimumFractionDigits: d, maximumFractionDigits: d }) }
function getVal(arr: { action_type: string; value: string }[] | undefined, type: string) {
  return parseFloat(arr?.find(a => a.action_type === type)?.value || '0')
}

export default function ExportPage() {
  const [data, setData] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [exported, setExported] = useState<Record<string, boolean>>({})

  useEffect(() => {
    fetch('/api/data').then(r => r.json()).then(d => { setData(d); setLoading(false) })
  }, [])

  function markExported(key: string) {
    setExported(e => ({ ...e, [key]: true }))
    setTimeout(() => setExported(e => ({ ...e, [key]: false })), 3000)
  }

  function downloadJSON(filename: string, obj: unknown) {
    const blob = new Blob([JSON.stringify(obj, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a'); a.href = url; a.download = filename; a.click()
    URL.revokeObjectURL(url)
    markExported(filename)
  }

  function downloadCSV(filename: string, rows: Record<string, unknown>[]) {
    if (!rows.length) return
    const headers = Object.keys(rows[0])
    const csvContent = [
      headers.join(';'),
      ...rows.map(r => headers.map(h => {
        const v = r[h]
        const s = v === null || v === undefined ? '' : String(v)
        return `"${s.replace(/"/g, '""')}"`
      }).join(';'))
    ].join('\r\n')
    const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a'); a.href = url; a.download = filename; a.click()
    URL.revokeObjectURL(url)
    markExported(filename)
  }

  function downloadText(filename: string, text: string) {
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a'); a.href = url; a.download = filename; a.click()
    URL.revokeObjectURL(url)
    markExported(filename)
  }

  function exportCampaignsCSV() {
    if (!data) return
    const insights7d = data.insights.campaign.last_7d?.data || []
    const insights30d = data.insights.campaign.last_30d?.data || []
    const campaigns = data.campaigns?.data || []
    const rows = campaigns.map((c: any) => {
      const i7 = insights7d.find((i: any) => i.campaign_id === c.id) || {}
      const i30 = insights30d.find((i: any) => i.campaign_id === c.id) || {}
      const spend7 = parseFloat(i7.spend || '0')
      const spend30 = parseFloat(i30.spend || '0')
      const rev7 = getVal(i7.action_values, 'purchase')
      const rev30 = getVal(i30.action_values, 'purchase')
      return {
        'ID': c.id,
        'Nome': c.name,
        'Objetivo': c.objective,
        'Status': c.status,
        'Gasto 7d (R$)': fmt(spend7),
        'Impressões 7d': i7.impressions || '0',
        'Alcance 7d': i7.reach || '0',
        'CTR 7d (%)': fmt(parseFloat(i7.ctr || '0')),
        'CPC 7d (R$)': fmt(parseFloat(i7.cpc || '0')),
        'CPM 7d (R$)': fmt(parseFloat(i7.cpm || '0')),
        'Compras 7d': getVal(i7.actions, 'purchase'),
        'Receita 7d (R$)': fmt(rev7),
        'ROAS 7d': spend7 > 0 && rev7 > 0 ? fmt(rev7 / spend7) : '—',
        'Gasto 30d (R$)': fmt(spend30),
        'Impressões 30d': i30.impressions || '0',
        'Compras 30d': getVal(i30.actions, 'purchase'),
        'Receita 30d (R$)': fmt(rev30),
        'ROAS 30d': spend30 > 0 && rev30 > 0 ? fmt(rev30 / spend30) : '—',
      }
    })
    downloadCSV('pacha-mama_campanhas.csv', rows)
  }

  function exportAdsetsCSV() {
    if (!data) return
    const insights7d = data.insights.adset.last_7d?.data || []
    const adsets = data.adsets?.data || []
    const rows = adsets.map((as: any) => {
      const i = insights7d.find((ins: any) => ins.adset_id === as.id) || {}
      const spend = parseFloat(i.spend || '0')
      const rev = getVal(i.action_values, 'purchase')
      return {
        'ID': as.id,
        'Nome': as.name,
        'Campanha ID': as.campaign_id,
        'Status': as.status,
        'Budget Diário (R$)': fmt(parseFloat(as.daily_budget || '0') / 100),
        'Otimização': as.optimization_goal,
        'Gasto 7d (R$)': fmt(spend),
        'Impressões 7d': i.impressions || '0',
        'Alcance 7d': i.reach || '0',
        'Frequência 7d': fmt(parseFloat(i.frequency || '0')),
        'CTR 7d (%)': fmt(parseFloat(i.ctr || '0')),
        'CPC 7d (R$)': fmt(parseFloat(i.cpc || '0')),
        'CPM 7d (R$)': fmt(parseFloat(i.cpm || '0')),
        'Compras 7d': getVal(i.actions, 'purchase'),
        'Receita 7d (R$)': fmt(rev),
        'ROAS 7d': spend > 0 && rev > 0 ? fmt(rev / spend) : '—',
      }
    })
    downloadCSV('pacha-mama_conjuntos.csv', rows)
  }

  function exportAdsCSV() {
    if (!data) return
    const insights7d = data.insights.ad.last_7d?.data || []
    const ads = data.ads?.data || []
    const rows = insights7d.map((i: any) => {
      const ad = ads.find((a: any) => a.id === i.ad_id) || {}
      return {
        'ID': i.ad_id,
        'Nome': i.ad_name,
        'Adset ID': i.adset_id,
        'Campanha ID': i.campaign_id,
        'Status': ad.effective_status || '—',
        'Gasto 7d (R$)': fmt(parseFloat(i.spend || '0')),
        'Impressões': i.impressions || '0',
        'Alcance': i.reach || '0',
        'Frequência': fmt(parseFloat(i.frequency || '0')),
        'CTR (%)': fmt(parseFloat(i.ctr || '0')),
        'CPC (R$)': fmt(parseFloat(i.cpc || '0')),
        'CPM (R$)': fmt(parseFloat(i.cpm || '0')),
        'Cliques': i.clicks || '0',
        'Compras': getVal(i.actions, 'purchase'),
        'Texto criativo': ad.creative?.body?.substring(0, 100) || '—',
      }
    })
    downloadCSV('pacha-mama_anuncios.csv', rows)
  }

  function exportAnalysisJSON() {
    if (!data) return
    downloadJSON('pacha-mama_analysis.json', data.analysis)
  }

  function exportFullJSON() {
    if (!data) return
    downloadJSON('pacha-mama_dados_completos.json', data)
  }

  function exportReport() {
    // Generate markdown report as text
    const analysis = data?.analysis || {}
    const lines = [
      '# Relatório de Performance — CA: PACHA MAMA',
      `Gerado em: ${new Date().toLocaleDateString('pt-BR')}`,
      '',
      '## Resumo',
      `- Campanhas ativas: ${analysis.summary?.active_campaigns || 0}`,
      `- Conjuntos ativos: ${analysis.summary?.active_adsets || 0}`,
      `- Anúncios ativos: ${analysis.summary?.active_ads || 0}`,
      '',
      '## Campanhas',
      ...(analysis.campaigns || []).map((c: any) => [
        `### ${c.name}`,
        `Status: ${c.status_assessment}`,
        `Objetivo: ${c.objective}`,
        `ROAS 30d: ${c.metrics?.last_30d?.roas?.toFixed(2) || '—'}x`,
        `Notas: ${c.notes || '—'}`,
        '',
      ].join('\n')),
      '## Recomendações Prioritárias',
      ...(analysis.general_recommendations || []).map((r: any) =>
        `${r.priority}. [${r.urgency?.toUpperCase()}] ${r.action}\n   ${r.rationale}\n   Impacto: ${r.expected_impact}`
      ),
    ]
    downloadText('pacha-mama_relatorio.md', lines.join('\n'))
  }

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="w-10 h-10 border-2 border-green-500 border-t-transparent rounded-full animate-spin" />
    </div>
  )

  const exportOptions = [
    {
      group: 'CSV — Planilhas',
      icon: Table,
      color: 'text-green-400',
      items: [
        { id: 'campaigns_csv', label: 'Campanhas (CSV)', desc: 'Performance completa por campanha com todos os períodos', action: exportCampaignsCSV },
        { id: 'adsets_csv', label: 'Conjuntos de Anúncios (CSV)', desc: 'Performance dos adsets com métricas de 7 dias', action: exportAdsetsCSV },
        { id: 'ads_csv', label: 'Anúncios / Criativos (CSV)', desc: 'Performance individual de cada anúncio', action: exportAdsCSV },
      ]
    },
    {
      group: 'JSON — Dados Brutos',
      icon: FileJson,
      color: 'text-blue-400',
      items: [
        { id: 'analysis_json', label: 'Análise Completa (JSON)', desc: 'Arquivo de análise com recomendações e métricas calculadas', action: exportAnalysisJSON },
        { id: 'full_json', label: 'Dados Completos (JSON)', desc: 'Todos os dados da API incluindo insights por período', action: exportFullJSON },
      ]
    },
    {
      group: 'Relatório',
      icon: FileText,
      color: 'text-purple-400',
      items: [
        { id: 'report_md', label: 'Relatório (Markdown)', desc: 'Relatório executivo em português com análise e recomendações', action: exportReport },
      ]
    }
  ]

  const analysis = data?.analysis || {}

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white">Exportação</h1>
        <p className="text-slate-400 text-sm mt-1">Exporte dados e relatórios em diferentes formatos</p>
      </div>

      {/* Summary stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
        {[
          { label: 'Campanhas', value: analysis.summary?.total_campaigns || 0 },
          { label: 'Conjuntos', value: analysis.summary?.total_adsets || 0 },
          { label: 'Anúncios', value: analysis.summary?.total_ads || 0 },
          { label: 'Períodos', value: 5 },
        ].map(s => (
          <div key={s.label} className="bg-[#1e293b] rounded-xl p-4 border border-slate-700/50 text-center">
            <p className="text-2xl font-bold text-white">{s.value}</p>
            <p className="text-xs text-slate-400 mt-1">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Export options */}
      <div className="space-y-6">
        {exportOptions.map(group => {
          const GroupIcon = group.icon
          return (
            <div key={group.group}>
              <h2 className="text-sm font-semibold text-slate-300 mb-3 flex items-center gap-2">
                <GroupIcon size={15} className={group.color} />
                {group.group}
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {group.items.map(item => {
                  const done = exported[item.id]
                  return (
                    <button
                      key={item.id}
                      onClick={item.action}
                      className={`relative bg-[#1e293b] rounded-xl p-5 border text-left hover:border-slate-500 transition-all group ${done ? 'border-green-500/50' : 'border-slate-700/50'}`}
                    >
                      <div className="flex items-start justify-between mb-3">
                        <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${done ? 'bg-green-500/20' : 'bg-slate-700/50 group-hover:bg-slate-700'} transition-all`}>
                          {done ? <CheckCircle size={18} className="text-green-400" /> : <Download size={18} className="text-slate-400 group-hover:text-white" />}
                        </div>
                        {done && (
                          <span className="text-xs text-green-400 font-medium">Exportado!</span>
                        )}
                      </div>
                      <p className="font-medium text-white text-sm mb-1">{item.label}</p>
                      <p className="text-xs text-slate-400">{item.desc}</p>
                    </button>
                  )
                })}
              </div>
            </div>
          )
        })}
      </div>

      {/* Info */}
      <div className="mt-8 bg-slate-800/30 rounded-xl p-5 border border-slate-700/30">
        <h3 className="text-sm font-semibold text-slate-300 mb-2">Informações dos dados</h3>
        <div className="grid grid-cols-2 gap-4 text-xs text-slate-400">
          <div>
            <p><span className="text-slate-300">Conta:</span> {data?.metadata?.name}</p>
            <p><span className="text-slate-300">Empresa:</span> {data?.metadata?.business_name}</p>
          </div>
          <div>
            <p><span className="text-slate-300">Moeda:</span> {data?.metadata?.currency}</p>
            <p><span className="text-slate-300">Fuso:</span> {data?.metadata?.timezone_name}</p>
          </div>
        </div>
        <p className="text-xs text-slate-500 mt-3">Dados coletados via Meta Graph API v21.0 em 17/03/2026</p>
      </div>
    </div>
  )
}
