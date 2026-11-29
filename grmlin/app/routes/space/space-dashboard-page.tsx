import { Link } from "react-router"

import { Button } from "~ui/primitives/button"
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "~ui/primitives/card"
import { PageBody, PageHeader } from "~/shell/shell-page-header"
import {
  PlanGate,
  usePlan,
} from "~/features/billing/components/billing-plan-gate"
import { useSpace } from "~/features/space/space-current"

export const meta = () => [
  { title: "Dashboard" },
  { name: "robots", content: "noindex" },
]

export default function AppHome() {
  const { user } = useSpace()
  const firstName = user.name.split(" ")[0]
  const { planName } = usePlan()
  return (
    <>
      <PageHeader
        crumb="Overview"
        title={`Welcome${firstName ? `, ${firstName}` : ""}`}
        description="This is your dashboard. Build your app's first screen here."
      />
      <PageBody>
        <Card>
          <CardHeader>
            <CardTitle>You're signed in</CardTitle>
            <CardDescription>
              Auth, sessions and the database are wired up. Add routes under{" "}
              <code>app/routes/space/</code> (or a module) and they'll be
              protected automatically.
            </CardDescription>
          </CardHeader>
        </Card>
        {/* Example of a paid feature: replace with your own, or delete. */}
        <PlanGate min="pro" feature="This example feature">
          <Card>
            <CardHeader>
              <CardTitle>A Pro feature</CardTitle>
              <CardDescription>
                You're on {planName}, so this is unlocked. Wrap anything in{" "}
                <code>{'<PlanGate min="pro">'}</code> to do the same.
              </CardDescription>
            </CardHeader>
          </Card>
        </PlanGate>
        <div>
          <Button
            render={<Link to="/account" />}
            nativeButton={false}
            variant="outline"
          >
            Your account
          </Button>
        </div>
      </PageBody>
    </>
  )
}
