"use client"

import { useMemo, useState } from "react"
import { toast } from "sonner"
import { PageWrapper, PageContent } from "@/components/vui/layout/page-layout"
import { usePageHeader } from "@/components/page-header-context"
import { Card, CardContent } from "@/components/vui/card"
import { Badge } from "@/components/vui/badge"
import { Input } from "@/components/vui/input"
import { Button } from "@/components/vui/button"
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/vui/table"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/vui/dialog"
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/vui/dropdown-menu"
import { Label } from "@/components/vui/label"
import { TagPicker } from "@/components/tag-picker"
import { initialLps, lpTagOptions, type Lp, type LpStatus } from "@/lib/lps-data"
import { cn } from "@/lib/utils"
import {
  ArchiveIcon,
  ChevronDownIcon,
  PencilIcon,
  PlusIcon,
  SearchIcon,
} from "lucide-react"

const statusBadgeClass: Record<LpStatus, string> = {
  Active: "bg-status-positive/15 text-status-positive",
  Archived: "bg-status-neutral text-status-neutral-foreground",
}

const allLpStatuses: LpStatus[] = ["Active", "Archived"]

export default function LpsPage() {
  const [lps, setLps] = useState<Lp[]>(initialLps)
  const [query, setQuery] = useState("")
  const [statusFilter, setStatusFilter] = useState<Set<LpStatus>>(new Set(allLpStatuses))
  const [editingLp, setEditingLp] = useState<Lp | null>(null)
  const [draftName, setDraftName] = useState("")
  const [draftEmail, setDraftEmail] = useState("")

  const [addOpen, setAddOpen] = useState(false)
  const [newName, setNewName] = useState("")
  const [newEmail, setNewEmail] = useState("")

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return lps.filter((lp) => {
      const matchesQuery =
        !q || lp.name.toLowerCase().includes(q) || lp.contactEmail.toLowerCase().includes(q)
      return matchesQuery && statusFilter.has(lp.status)
    })
  }, [lps, query, statusFilter])

  function toggleStatusFilter(status: LpStatus, checked: boolean) {
    setStatusFilter((prev) => {
      const next = new Set(prev)
      if (checked) next.add(status)
      else next.delete(status)
      return next
    })
  }

  const statusFilterLabel =
    statusFilter.size === allLpStatuses.length
      ? "All"
      : statusFilter.size === 0
        ? "None"
        : [...statusFilter].join(", ")

  function openEdit(lp: Lp) {
    setEditingLp(lp)
    setDraftName(lp.name)
    setDraftEmail(lp.contactEmail)
  }

  function saveEdit() {
    if (!editingLp || !draftName.trim() || !draftEmail.trim()) return
    const id = editingLp.id
    setLps((prev) =>
      prev.map((lp) =>
        lp.id === id ? { ...lp, name: draftName.trim(), contactEmail: draftEmail.trim() } : lp,
      ),
    )
    setEditingLp(null)
    toast.success("LP updated")
  }

  function showUndoToast(message: string, onUndo: () => void) {
    toast.custom(
      (id) => (
        <div className="flex w-80 items-center gap-3 rounded-lg border bg-toaster px-4 py-3 shadow-lg">
          <p className="min-w-0 flex-1 truncate text-sm">{message}</p>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              onUndo()
              toast.dismiss(id)
            }}
          >
            Undo
          </Button>
        </div>
      ),
      { duration: 5000 },
    )
  }

  function toggleArchive(lp: Lp) {
    const previousStatus = lp.status
    const nextStatus: LpStatus = lp.status === "Active" ? "Archived" : "Active"
    setLps((prev) => prev.map((l) => (l.id === lp.id ? { ...l, status: nextStatus } : l)))
    showUndoToast(`${lp.name} ${nextStatus === "Archived" ? "archived" : "restored"}`, () =>
      setLps((prev) => prev.map((l) => (l.id === lp.id ? { ...l, status: previousStatus } : l))),
    )
  }

  function setTags(lpId: string, tags: string[]) {
    setLps((prev) => prev.map((l) => (l.id === lpId ? { ...l, tags } : l)))
  }

  function resetAddForm() {
    setNewName("")
    setNewEmail("")
  }

  function addLp() {
    if (!newName.trim() || !newEmail.trim()) return
    setLps((prev) => [
      ...prev,
      {
        id: `lp-${prev.length + 1}`,
        name: newName.trim(),
        contactEmail: newEmail.trim(),
        tags: [],
        status: "Active",
      },
    ])
    resetAddForm()
    setAddOpen(false)
    toast.success("LP added")
  }

  usePageHeader(
    <h1 className="truncate text-lg font-semibold">LPs</h1>,
    <Button onClick={() => setAddOpen(true)}>
      <PlusIcon />
      Add LP
    </Button>,
  )

  return (
    <PageWrapper variant="full">
      <PageContent className="border-t-0! pt-0!">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative w-full max-w-sm">
            <SearchIcon className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search"
              className="pl-9"
            />
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" className="justify-between gap-2 font-normal">
                {statusFilterLabel}
                <ChevronDownIcon className="size-4 text-muted-foreground" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start">
              <DropdownMenuLabel>Status</DropdownMenuLabel>
              <DropdownMenuSeparator />
              {allLpStatuses.map((status) => (
                <DropdownMenuCheckboxItem
                  key={status}
                  checked={statusFilter.has(status)}
                  onCheckedChange={(checked) => toggleStatusFilter(status, checked)}
                >
                  {status}
                </DropdownMenuCheckboxItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {filtered.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center text-sm text-muted-foreground">
              No LPs match this search.
            </CardContent>
          </Card>
        ) : (
          <Card className="gap-0 border-none py-0 shadow-none">
            <CardContent className="px-0">
              <Table className="table-fixed">
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[22%]">Name</TableHead>
                    <TableHead className="w-[24%]">Contact email</TableHead>
                    <TableHead className="w-[24%]">Tags</TableHead>
                    <TableHead className="w-[12%]">Status</TableHead>
                    <TableHead className="w-[18%]" />
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filtered.map((lp) => (
                    <TableRow key={lp.id}>
                      <TableCell className="py-3 font-medium">
                        <span className="block truncate">{lp.name}</span>
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        <span className="block truncate">{lp.contactEmail}</span>
                      </TableCell>
                      <TableCell>
                        <TagPicker
                          tags={lp.tags}
                          options={lpTagOptions}
                          onChange={(next) => setTags(lp.id, next)}
                          multiple
                        />
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary" className={statusBadgeClass[lp.status]}>
                          {lp.status}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center justify-end gap-2">
                          <Button variant="outline" size="sm" onClick={() => openEdit(lp)}>
                            <PencilIcon />
                            Edit
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            className={cn(lp.status === "Active" && "text-destructive hover:text-destructive")}
                            onClick={() => toggleArchive(lp)}
                          >
                            <ArchiveIcon />
                            {lp.status === "Active" ? "Archive" : "Restore"}
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        )}
      </PageContent>

      <Dialog open={!!editingLp} onOpenChange={(open) => !open && setEditingLp(null)}>
        <DialogContent showCloseButton={false} className="sm:max-w-sm outline-4 outline-accent border">
          <DialogHeader className="mb-4 sr-only">
            <DialogTitle>Edit LP</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="lp-name">Name</Label>
              <Input id="lp-name" value={draftName} onChange={(e) => setDraftName(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="lp-email">Contact email</Label>
              <Input
                id="lp-email"
                type="email"
                value={draftEmail}
                onChange={(e) => setDraftEmail(e.target.value)}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditingLp(null)}>
              Cancel
            </Button>
            <Button disabled={!draftName.trim() || !draftEmail.trim()} onClick={saveEdit}>
              Save changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog
        open={addOpen}
        onOpenChange={(open) => {
          setAddOpen(open)
          if (!open) resetAddForm()
        }}
      >
        <DialogContent showCloseButton={false} className="sm:max-w-sm outline-4 outline-accent border">
          <DialogHeader className="mb-4 sr-only">
            <DialogTitle>Add LP</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="new-lp-name">Name</Label>
              <Input
                id="new-lp-name"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="e.g. Northgate Family Office"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="new-lp-email">Contact email</Label>
              <Input
                id="new-lp-email"
                type="email"
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
                placeholder="e.g. ddq@northgate-fo.example"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAddOpen(false)}>
              Cancel
            </Button>
            <Button disabled={!newName.trim() || !newEmail.trim()} onClick={addLp}>
              Add LP
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </PageWrapper>
  )
}
