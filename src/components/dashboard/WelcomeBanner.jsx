import Button from '../ui/Button'
import { useGreeting } from '../../hooks/useGreeting'
import { useAccount } from '../../hooks/useAccount'

function WelcomeBanner() {
  const greeting = useGreeting()
  const { account } = useAccount()

  return (
    <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-linear-to-r from-midnight via-plum to-mauve p-6 text-white md:p-8">
      <div>
        <h2 className="text-2xl font-bold md:text-3xl">
          {greeting.text}, {account?.firstName}! <span aria-hidden="true">{greeting.icon}</span>
        </h2>
        <p className="mt-1 text-white/90">
          Ready to review a website design? Upload a screenshot to get started.
        </p>
        <p className="mt-2 text-sm text-white/75">Signed in as {account?.email}</p>
      </div>
      <Button to="/analyze" variant="secondary">
        New Analysis
      </Button>
    </section>
  )
}

export default WelcomeBanner
