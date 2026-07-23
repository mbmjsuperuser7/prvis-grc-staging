export const dynamic = 'force-dynamic'
import { NextRequest, NextResponse } from 'next/server'
import { getSessionClaims } from '@/lib/session'
import { SOC2_FRAMEWORK }             from '@/lib/frameworks/soc2'
import { ISO27001_FRAMEWORK }          from '@/lib/frameworks/iso27001'
import { HIPAA_FRAMEWORK }             from '@/lib/frameworks/hipaa'
import { NIS2_FRAMEWORK }              from '@/lib/frameworks/nis2'
import { GDPR_FRAMEWORK }              from '@/lib/frameworks/gdpr'
import { PCI_DSS_FRAMEWORK }           from '@/lib/frameworks/pci-dss-v4'
import { CYBER_ESSENTIALS_FRAMEWORK }  from '@/lib/frameworks/cyber-essentials-plus'
import { ISO42001_FRAMEWORK }          from '@/lib/frameworks/iso42001'
import { DPDP_FRAMEWORK }              from '@/lib/frameworks/dpdp'
import { FEDRAMP_MODERATE_FRAMEWORK }  from '@/lib/frameworks/fedramp-moderate'

// Catalogue of available frameworks
const FRAMEWORKS = [
  { id:'soc2',               name:'SOC 2 Type II',                  category:'US Compliance',    controls: SOC2_FRAMEWORK.controls.length, available:true  },
  { id:'iso27001',           name:'ISO 27001:2022',                  category:'International',     controls: ISO27001_FRAMEWORK.controls.length, available:true  },
  { id:'fedramp-moderate',     name:'FedRAMP Moderate',            category:'US Federal',        controls:FEDRAMP_MODERATE_FRAMEWORK.controls.length,  available:true },
  { id:'hipaa',                name:'HIPAA Security Rule',          category:'US Healthcare',     controls:HIPAA_FRAMEWORK.controls.length,   available:true },
  { id:'nis2',                 name:'NIS2 Directive',               category:'EU',                controls:NIS2_FRAMEWORK.controls.length,    available:true },
  { id:'gdpr',                 name:'GDPR / UK GDPR',               category:'EU Data Protection',controls:GDPR_FRAMEWORK.controls.length,    available:true },
  { id:'pci-dss-v4',           name:'PCI DSS v4.0',                 category:'Payment Security',  controls:PCI_DSS_FRAMEWORK.controls.length,  available:true },
  { id:'cyber-essentials-plus',name:'Cyber Essentials Plus',        category:'UK Compliance',     controls:CYBER_ESSENTIALS_FRAMEWORK.controls.length, available:true },
  { id:'iso42001',             name:'ISO 42001 AI Management',      category:'AI Governance',     controls:ISO42001_FRAMEWORK.controls.length, available:true },
  { id:'dpdp',                 name:'DPDP Act 2023',                category:'India',             controls:DPDP_FRAMEWORK.controls.length,    available:true },
]

export async function GET(req: NextRequest) {
  const claims = await getSessionClaims(req)
  if (!claims) return NextResponse.json({ error: 'Unauthorised' }, { status: 401 })
  return NextResponse.json({ frameworks: FRAMEWORKS })
}
