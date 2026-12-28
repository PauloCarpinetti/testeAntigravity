import { AccountsManager } from '@/components/accounts/accounts-manager'
import { getAccountsWithBalances } from '@/lib/queries/finance'

export default async function AccountsPage() {
  const accounts = await getAccountsWithBalances(true)
  return <AccountsManager accounts={accounts} />
}
