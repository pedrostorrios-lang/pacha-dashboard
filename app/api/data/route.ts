import { NextResponse } from 'next/server'
import fs from 'fs'
import path from 'path'

function readJson(filename: string) {
  try {
    const filePath = path.join(process.cwd(), 'data', 'raw', filename)
    const content = fs.readFileSync(filePath, 'utf-8')
    return JSON.parse(content)
  } catch {
    return { data: [] }
  }
}

function readReport(filename: string) {
  try {
    const filePath = path.join(process.cwd(), 'data', 'reports', filename)
    const content = fs.readFileSync(filePath, 'utf-8')
    return JSON.parse(content)
  } catch {
    return {}
  }
}

export async function GET() {
  const data = {
    metadata: readJson('metadata.json'),
    campaigns: readJson('campaigns.json'),
    adsets: readJson('adsets.json'),
    ads: readJson('ads.json'),
    insights: {
      campaign: {
        today: readJson('insights_campaign_today.json'),
        last_3d: readJson('insights_campaign_last_3d.json'),
        last_7d: readJson('insights_campaign_last_7d.json'),
        last_14d: readJson('insights_campaign_last_14d.json'),
        last_30d: readJson('insights_campaign_last_30d.json'),
      },
      adset: {
        today: readJson('insights_adset_today.json'),
        last_3d: readJson('insights_adset_last_3d.json'),
        last_7d: readJson('insights_adset_last_7d.json'),
        last_14d: readJson('insights_adset_last_14d.json'),
        last_30d: readJson('insights_adset_last_30d.json'),
      },
      ad: {
        today: readJson('insights_ad_today.json'),
        last_3d: readJson('insights_ad_last_3d.json'),
        last_7d: readJson('insights_ad_last_7d.json'),
        last_14d: readJson('insights_ad_last_14d.json'),
        last_30d: readJson('insights_ad_last_30d.json'),
      }
    },
    analysis: readReport('analysis.json'),
  }
  return NextResponse.json(data)
}
