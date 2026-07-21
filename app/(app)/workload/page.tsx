import {
  PageWrapper,
  PageContent,
  PageHeader,
  PageHeaderContent,
  PageHeaderTitle,
  PageHeaderDescription,
} from "@/components/vui/layout/page-layout"
import { Card, CardContent } from "@/components/vui/card"

export default function WorkloadPage() {
  return (
    <PageWrapper variant="full">
      <PageHeader>
        <PageHeaderContent>
          <PageHeaderTitle>Workload</PageHeaderTitle>
          <PageHeaderDescription>
            Questions assigned to you, across every case
          </PageHeaderDescription>
        </PageHeaderContent>
      </PageHeader>
      <PageContent>
        <Card>
          <CardContent className="py-12 text-center text-sm text-muted-foreground">
            Nothing assigned to you right now.
          </CardContent>
        </Card>
      </PageContent>
    </PageWrapper>
  )
}
