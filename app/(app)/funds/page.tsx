import {
  PageWrapper,
  PageContent,
  PageHeader,
  PageHeaderContent,
  PageHeaderTitle,
  PageHeaderDescription,
  PageHeaderActions,
} from "@/components/vui/layout/page-layout"
import { Card, CardContent } from "@/components/vui/card"
import { Button } from "@/components/vui/button"

export default function FundsPage() {
  return (
    <PageWrapper variant="full">
      <PageHeader>
        <PageHeaderContent>
          <PageHeaderTitle>Funds</PageHeaderTitle>
          <PageHeaderDescription>
            Funds on the platform, each with its own document library and DDQ cases
          </PageHeaderDescription>
        </PageHeaderContent>
        <PageHeaderActions>
          <Button>Add fund</Button>
        </PageHeaderActions>
      </PageHeader>
      <PageContent>
        <Card>
          <CardContent className="py-12 text-center text-sm text-muted-foreground">
            No funds yet. Add a fund to start creating DDQ cases against it.
          </CardContent>
        </Card>
      </PageContent>
    </PageWrapper>
  )
}
