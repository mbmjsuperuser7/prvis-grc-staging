export const dynamic = 'force-dynamic'
import { redirect } from 'next/navigation'

// The approved catalogue is the main library entry. Its destination verifies
// the session and global_admin role before loading any catalogue content.
export default async function ControlLibraryPage() {
  redirect('/admin/ccl/iso-27001')
}
