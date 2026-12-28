import { redirect } from 'next/navigation'

export default function PlatformDashboardRedirectPage() {
  redirect('/?space=platform')
}
