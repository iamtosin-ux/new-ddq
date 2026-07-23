"use client"

import { PageWrapper, PageContent } from "@/components/vui/layout/page-layout"
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/vui/card"
import { usePageHeader } from "@/components/page-header-context"

export default function SettingsPage() {
  usePageHeader(<h1 className="truncate text-lg font-semibold">Settings</h1>)

  return (
    <PageWrapper variant="slim">
      <PageContent>
        <Card>
          <CardHeader>
            <CardTitle>General</CardTitle>
            <CardDescription>Configure your account settings</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              Settings content goes here. Use the VUI Field and Input components to build out this form.
            </p>
          </CardContent>
        </Card>
      </PageContent>
    </PageWrapper>
  )
}
