import type { ReactNode } from 'react'
import { ProShell } from '@/components/layout/pro-shell'

export default function ProLayout({ children }: { children: ReactNode }) {
  return <ProShell>{children}</ProShell>
}
