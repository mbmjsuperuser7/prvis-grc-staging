import { requireUser } from '@/lib/guard'
import Client from './_Client'

export const dynamic = 'force-dynamic'

export default async function Page() {
  const claims = await requireUser()
  return <Client claims={claims} />
}
