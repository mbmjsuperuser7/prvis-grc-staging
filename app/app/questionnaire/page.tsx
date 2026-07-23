import { requireUser } from '@/lib/guard'
import Client from './_Client'

export const dynamic = 'force-dynamic'

export default async function Page() {
  await requireUser()
  return <Client />
}
