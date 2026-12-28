import { redirect } from 'next/navigation'

export default function ProDashboardRedirectPage() {
  redirect('/?space=pro')
}
