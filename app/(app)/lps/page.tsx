import {
  PageWrapper,
  PageContent,
  PageHeader,
  PageHeaderContent,
  PageHeaderTitle,
  PageHeaderDescription,
} from "@/components/vui/layout/page-layout"
import { Card, CardContent } from "@/components/vui/card"

export default function LpsPage() {
  return (
    <PageWrapper variant="full">
      <PageHeader>
        <PageHeaderContent>
          <PageHeaderTitle>LPs</PageHeaderTitle>
          <PageHeaderDescription>
            Limited partners with a DDQ case on file, and their contact details
          </PageHeaderDescription>
        </PageHeaderContent>
      </PageHeader>
      <PageContent>
        <Card>
          <CardContent className="py-12 text-center text-sm text-muted-foreground">
            No LPs yet. LP profiles are created automatically the first time you
            name one while creating a DDQ case.
          </CardContent>
        </Card>
      </PageContent>
    </PageWrapper>
  )
}
