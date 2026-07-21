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

export default function LibrariesPage() {
  return (
    <PageWrapper variant="full">
      <PageHeader>
        <PageHeaderContent>
          <PageHeaderTitle>Libraries</PageHeaderTitle>
          <PageHeaderDescription>
            Fund documents and the Q&amp;A bank used to ground AI-matched answers
          </PageHeaderDescription>
        </PageHeaderContent>
        <PageHeaderActions>
          <Button>Upload document</Button>
        </PageHeaderActions>
      </PageHeader>
      <PageContent>
        <Card>
          <CardContent className="py-12 text-center text-sm text-muted-foreground">
            No documents yet. Upload a fund document to start building the library.
          </CardContent>
        </Card>
      </PageContent>
    </PageWrapper>
  )
}
