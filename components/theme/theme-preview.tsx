"use client"

import * as React from "react"
import {
  InfoIcon,
  MoreHorizontalIcon,
  PlusIcon,
  SearchIcon,
  SlidersHorizontalIcon,
  Trash2Icon,
} from "lucide-react"

import { ThemeCustomizer } from "@/components/theme/theme-customizer"
import { ThemeSwitcher } from "@/components/theme/theme-switcher"
import { useAppearance } from "@/components/theme/appearance-provider"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button, buttonVariants } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { ScrollArea } from "@/components/ui/scroll-area"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Separator } from "@/components/ui/separator"
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { Skeleton } from "@/components/ui/skeleton"
import { Switch } from "@/components/ui/switch"
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import {
  DENSITY_OPTIONS,
  RADIUS_OPTIONS,
  THEME_PRESET_OPTIONS,
} from "@/lib/config/theme"
import { normalizeHex } from "@/lib/utils/color"
import { cn } from "@/lib/utils"

function SectionHeading({
  title,
  description,
}: {
  title: string
  description: string
}) {
  return (
    <div className="grid gap-1">
      <h2 className="text-lg font-semibold tracking-tight">{title}</h2>
      <p className="max-w-2xl text-sm text-muted-foreground">{description}</p>
    </div>
  )
}

function TokenSwatch({
  label,
  className,
}: {
  label: string
  className: string
}) {
  return (
    <div className="grid gap-1.5">
      <span
        aria-hidden="true"
        className={cn("h-8 rounded-md border border-border/60", className)}
      />
      <span className="text-xs text-muted-foreground">{label}</span>
    </div>
  )
}

export function DesignSystemPreview() {
  const { config } = useAppearance()
  const [emailUpdates, setEmailUpdates] = React.useState(true)
  const [auditTrail, setAuditTrail] = React.useState(true)
  const [digest, setDigest] = React.useState("weekly")
  const [showOwner, setShowOwner] = React.useState(true)
  const [showUpdated, setShowUpdated] = React.useState(false)
  const [actionNotice, setActionNotice] = React.useState<string | null>(null)
  const [demoNotice, setDemoNotice] = React.useState<string | null>(null)

  function announceDemo(action: string) {
    setDemoNotice(`Action: ${action}`)
  }

  const preset = THEME_PRESET_OPTIONS.find((item) => item.id === config.preset)
  const radius = RADIUS_OPTIONS.find((item) => item.value === config.radius)
  const density = DENSITY_OPTIONS.find((item) => item.value === config.density)
  const accent = config.accentColor
    ? (normalizeHex(config.accentColor) ?? "Invalid HEX")
    : "Preset accent"

  return (
    <TooltipProvider>
      <div className="min-h-svh bg-muted/30">
        <header className="sticky top-0 z-40 border-b border-border bg-background/85 backdrop-blur supports-[backdrop-filter]:bg-background/70">
          <div className="mx-auto flex w-full max-w-[1440px] flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
            <div className="flex items-center gap-3">
              <div
                aria-hidden="true"
                className="grid size-9 place-items-center rounded-lg bg-primary text-xs font-semibold text-primary-foreground shadow-sm"
              >
                UA
              </div>
              <div>
                <p className="text-sm font-medium">Universal Admin</p>
                <p className="text-xs text-muted-foreground">
                  Design system preview
                </p>
              </div>
            </div>
            <ThemeSwitcher />
          </div>
        </header>

        <nav
          aria-label="Preview sections"
          className="border-b border-border/70 bg-background/60"
        >
          <div className="mx-auto flex w-full max-w-[1440px] flex-wrap gap-1 px-4 py-2 text-xs sm:px-6 lg:px-8">
            {[
              ["appearance", "Appearance"],
              ["buttons", "Buttons"],
              ["fields", "Fields"],
              ["data", "Data"],
              ["states", "States"],
              ["overlays", "Overlays"],
              ["search", "Search"],
            ].map(([id, label]) => (
              <a
                key={id}
                href={`#${id}`}
                className="shrink-0 rounded-md px-2 py-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                {label}
              </a>
            ))}
          </div>
        </nav>

        <main className="mx-auto grid w-full max-w-[1440px] gap-10 px-4 py-8 sm:px-6 lg:px-8">
          <section className="grid gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="outline">Phase 2</Badge>
              <Badge variant="secondary">Temporary route</Badge>
            </div>
            <div className="max-w-3xl">
              <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
                Design system bench
              </h1>
              <p className="mt-1 text-sm leading-6 text-muted-foreground">
                Primitive states, theme controls, and density behavior in one
                place. This page is temporary. Phase 3 replaces it with the
                dashboard route.
              </p>
            </div>
          </section>

          <section
            id="appearance"
            className="grid scroll-mt-24 gap-6 lg:grid-cols-[1.25fr_0.75fr]"
          >
            <ThemeCustomizer />
            <Card>
              <CardHeader>
                <CardTitle>Current configuration</CardTitle>
                <CardDescription>
                  Values from the appearance provider.
                </CardDescription>
              </CardHeader>
              <CardContent className="grid gap-4">
                <dl className="grid gap-3 text-sm">
                  <div className="flex items-center justify-between gap-4">
                    <dt className="text-muted-foreground">Preset</dt>
                    <dd className="font-medium">
                      {preset?.label ?? "Unknown"}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-4">
                    <dt className="text-muted-foreground">Accent</dt>
                    <dd className="font-mono text-xs">{accent}</dd>
                  </div>
                  <div className="flex items-center justify-between gap-4">
                    <dt className="text-muted-foreground">Radius</dt>
                    <dd className="font-medium">
                      {radius?.label ?? "Unknown"}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-4">
                    <dt className="text-muted-foreground">Density</dt>
                    <dd className="font-medium">
                      {density?.label ?? "Unknown"}
                    </dd>
                  </div>
                </dl>
                <Separator />
                <div className="grid grid-cols-3 gap-3">
                  <TokenSwatch label="Primary" className="bg-primary" />
                  <TokenSwatch label="Success" className="bg-success" />
                  <TokenSwatch label="Warning" className="bg-warning" />
                  <TokenSwatch label="Info" className="bg-info" />
                  <TokenSwatch label="Muted" className="bg-muted" />
                  <TokenSwatch label="Border" className="bg-border" />
                </div>
              </CardContent>
            </Card>
          </section>

          <section id="buttons" className="grid scroll-mt-24 gap-4">
            <SectionHeading
              title="Buttons"
              description="Every variant and size, including disabled and icon-only states."
            />
            <Card>
              <CardContent className="grid gap-5">
                <div className="flex flex-wrap items-center gap-2">
                  <Button
                    type="button"
                    onClick={() => announceDemo("Create record")}
                  >
                    Create record
                  </Button>
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={() => announceDemo("Save draft")}
                  >
                    Save draft
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => announceDemo("Cancel")}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={() => announceDemo("Skip")}
                  >
                    Skip
                  </Button>
                  <Button
                    type="button"
                    variant="destructive"
                    onClick={() => announceDemo("Delete")}
                  >
                    Delete
                  </Button>
                  <Button
                    type="button"
                    variant="link"
                    onClick={() => announceDemo("View details")}
                  >
                    View details
                  </Button>
                </div>
                <div className="flex flex-wrap items-end gap-2">
                  <Button
                    type="button"
                    size="xs"
                    onClick={() => announceDemo("Extra small")}
                  >
                    Extra small
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => announceDemo("Small")}
                  >
                    Small
                  </Button>
                  <Button type="button" onClick={() => announceDemo("Default")}>
                    Default
                  </Button>
                  <Button
                    type="button"
                    size="lg"
                    onClick={() => announceDemo("Large")}
                  >
                    Large
                  </Button>
                  <Button
                    type="button"
                    size="icon"
                    aria-label="Add record"
                    onClick={() => announceDemo("Add record")}
                  >
                    <PlusIcon aria-hidden="true" />
                  </Button>
                  <Button type="button" disabled>
                    Disabled
                  </Button>
                </div>
                <div
                  role="status"
                  aria-live="polite"
                  className="min-h-5 text-xs text-muted-foreground"
                >
                  {demoNotice ?? "Button actions report here."}
                </div>
              </CardContent>
            </Card>
          </section>

          <section id="fields" className="grid scroll-mt-24 gap-4">
            <SectionHeading
              title="Fields"
              description="Labels, helper text, validation, and selection controls."
            />
            <Card>
              <CardHeader>
                <CardTitle>Record details</CardTitle>
                <CardDescription>
                  A sample form surface for reviewing density and focus states.
                </CardDescription>
              </CardHeader>
              <CardContent className="grid gap-5 md:grid-cols-2">
                <div className="grid gap-2">
                  <Label htmlFor="preview-email">Email</Label>
                  <Input
                    id="preview-email"
                    type="email"
                    placeholder="you@example.com"
                  />
                  <p className="text-xs text-muted-foreground">
                    Used for account notices only.
                  </p>
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="preview-role">Role</Label>
                  <Select defaultValue="editor">
                    <SelectTrigger id="preview-role">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="viewer">Viewer</SelectItem>
                      <SelectItem value="editor">Editor</SelectItem>
                      <SelectItem value="admin">Administrator</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid gap-2 md:col-span-2">
                  <Label htmlFor="preview-note">Note</Label>
                  <Textarea
                    id="preview-note"
                    placeholder="Add context for the next reviewer."
                  />
                </div>
                <div className="grid gap-3">
                  <span className="text-sm font-medium">Notifications</span>
                  <Label
                    htmlFor="preview-email-updates"
                    className="font-normal"
                  >
                    <Checkbox
                      id="preview-email-updates"
                      checked={emailUpdates}
                      onCheckedChange={(checked) =>
                        setEmailUpdates(Boolean(checked))
                      }
                    />
                    Email me when a sync fails
                  </Label>
                  <Label htmlFor="preview-audit" className="font-normal">
                    <Switch
                      id="preview-audit"
                      checked={auditTrail}
                      onCheckedChange={(checked) =>
                        setAuditTrail(Boolean(checked))
                      }
                    />
                    Keep an audit trail
                  </Label>
                </div>
                <div className="grid gap-3">
                  <span className="text-sm font-medium">Digest</span>
                  <RadioGroup
                    value={digest}
                    onValueChange={(value) => setDigest(String(value))}
                  >
                    <Label htmlFor="digest-daily" className="font-normal">
                      <RadioGroupItem id="digest-daily" value="daily" />
                      Daily
                    </Label>
                    <Label htmlFor="digest-weekly" className="font-normal">
                      <RadioGroupItem id="digest-weekly" value="weekly" />
                      Weekly
                    </Label>
                    <Label htmlFor="digest-monthly" className="font-normal">
                      <RadioGroupItem id="digest-monthly" value="monthly" />
                      Monthly
                    </Label>
                  </RadioGroup>
                </div>
                <div className="grid gap-2 md:col-span-2">
                  <Label htmlFor="preview-slug">Workspace slug</Label>
                  <Input
                    id="preview-slug"
                    defaultValue="admin dashboard"
                    aria-invalid="true"
                    aria-describedby="preview-slug-error"
                  />
                  <p
                    id="preview-slug-error"
                    className="text-xs text-destructive"
                  >
                    Use lowercase letters and hyphens only.
                  </p>
                </div>
              </CardContent>
            </Card>
          </section>

          <section id="data" className="grid scroll-mt-24 gap-4">
            <SectionHeading
              title="Data display"
              description="Density, status, tables, tabs, and loading states."
            />
            <Card>
              <CardHeader>
                <CardTitle>Sample records</CardTitle>
                <CardDescription>
                  Illustrative rows only. No product data is stored here.
                </CardDescription>
              </CardHeader>
              <CardContent className="grid gap-5">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge>Default</Badge>
                  <Badge variant="secondary">Secondary</Badge>
                  <Badge variant="outline">Outline</Badge>
                  <Badge variant="success">Success</Badge>
                  <Badge variant="warning">Warning</Badge>
                  <Badge variant="info">Info</Badge>
                  <Badge variant="destructive">Destructive</Badge>
                </div>
                <div className="overflow-hidden rounded-md border">
                  <Table>
                    <TableCaption>Sample rows for density review.</TableCaption>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Record</TableHead>
                        {showOwner ? <TableHead>Owner</TableHead> : null}
                        <TableHead>Status</TableHead>
                        {showUpdated ? (
                          <TableHead className="text-right">Updated</TableHead>
                        ) : null}
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      <TableRow>
                        <TableCell className="font-medium">
                          Sample record 01
                        </TableCell>
                        {showOwner ? <TableCell>Unassigned</TableCell> : null}
                        <TableCell>
                          <Badge variant="success">Active</Badge>
                        </TableCell>
                        {showUpdated ? (
                          <TableCell className="text-right text-muted-foreground">
                            Today
                          </TableCell>
                        ) : null}
                      </TableRow>
                      <TableRow>
                        <TableCell className="font-medium">
                          Sample record 02
                        </TableCell>
                        {showOwner ? <TableCell>Demo account</TableCell> : null}
                        <TableCell>
                          <Badge variant="warning">Review</Badge>
                        </TableCell>
                        {showUpdated ? (
                          <TableCell className="text-right text-muted-foreground">
                            Yesterday
                          </TableCell>
                        ) : null}
                      </TableRow>
                      <TableRow>
                        <TableCell className="font-medium">
                          Sample record 03
                        </TableCell>
                        {showOwner ? <TableCell>Unassigned</TableCell> : null}
                        <TableCell>
                          <Badge variant="secondary">Draft</Badge>
                        </TableCell>
                        {showUpdated ? (
                          <TableCell className="text-right text-muted-foreground">
                            Last week
                          </TableCell>
                        ) : null}
                      </TableRow>
                    </TableBody>
                  </Table>
                </div>
                <Tabs defaultValue="overview">
                  <TabsList>
                    <TabsTrigger value="overview">Overview</TabsTrigger>
                    <TabsTrigger value="activity">Activity</TabsTrigger>
                    <TabsTrigger value="settings">Settings</TabsTrigger>
                  </TabsList>
                  <TabsContent value="overview" className="pt-3">
                    <p className="text-sm text-muted-foreground">
                      Tab panels inherit the same surface, radius, and focus
                      treatment as the rest of the system.
                    </p>
                  </TabsContent>
                  <TabsContent value="activity" className="pt-3">
                    <p className="text-sm text-muted-foreground">
                      Activity content can use the table or feed primitives.
                    </p>
                  </TabsContent>
                  <TabsContent value="settings" className="pt-3">
                    <p className="text-sm text-muted-foreground">
                      Settings content uses the same labeled field pattern.
                    </p>
                  </TabsContent>
                </Tabs>
                <div className="grid gap-4 sm:grid-cols-[auto_1fr] sm:items-start">
                  <Avatar>
                    <AvatarFallback>UA</AvatarFallback>
                  </Avatar>
                  <div className="grid gap-3">
                    <div>
                      <p className="text-sm font-medium">Scrollable list</p>
                      <p className="text-xs text-muted-foreground">
                        A bounded region with its own scroll behavior.
                      </p>
                    </div>
                    <ScrollArea className="h-36 rounded-md border p-3">
                      <div className="grid gap-2 text-sm">
                        {Array.from({ length: 6 }, (_, index) => (
                          <div
                            key={index}
                            className="flex items-center justify-between gap-3 rounded-sm border border-border/60 px-2 py-1.5"
                          >
                            <span>Sample item {index + 1}</span>
                            <span className="text-xs text-muted-foreground">
                              Ready
                            </span>
                          </div>
                        ))}
                      </div>
                    </ScrollArea>
                  </div>
                </div>
                <div aria-hidden="true" className="grid gap-2">
                  <Skeleton className="h-3 w-48" />
                  <Skeleton className="h-3 w-72" />
                  <Skeleton className="h-3 w-56" />
                </div>
                <span className="sr-only">Loading sample content</span>
              </CardContent>
            </Card>
          </section>

          <section id="states" className="grid scroll-mt-24 gap-4">
            <SectionHeading
              title="States"
              description="Empty and error treatments for data views."
            />
            <Card>
              <CardContent className="grid gap-4 md:grid-cols-2">
                <div className="grid place-items-center gap-2 rounded-md border border-dashed p-6 text-center">
                  <p className="text-sm font-medium">No sample records</p>
                  <p className="max-w-xs text-xs text-muted-foreground">
                    The table is empty. Restore the sample rows to continue the
                    review.
                  </p>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => announceDemo("Restore sample records")}
                  >
                    Restore sample
                  </Button>
                </div>
                <div className="grid place-items-center gap-2 rounded-md border border-destructive/30 bg-destructive/5 p-6 text-center">
                  <p className="text-sm font-medium">Could not load records</p>
                  <p className="max-w-xs text-xs text-muted-foreground">
                    Check the connection, then retry the request.
                  </p>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => announceDemo("Retry load")}
                  >
                    Try again
                  </Button>
                </div>
              </CardContent>
            </Card>
          </section>

          <section id="overlays" className="grid scroll-mt-24 gap-4">
            <SectionHeading
              title="Overlays"
              description="Dialog, alert, sheet, menu, popover, and tooltip surfaces."
            />
            <Card>
              <CardContent className="grid gap-4">
                <div className="flex flex-wrap items-center gap-2">
                  <Dialog>
                    <DialogTrigger
                      className={buttonVariants({
                        variant: "outline",
                        size: "sm",
                      })}
                    >
                      Open dialog
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Review changes</DialogTitle>
                        <DialogDescription>
                          This is a dialog surface with a clear title and two
                          actions.
                        </DialogDescription>
                      </DialogHeader>
                      <DialogFooter>
                        <DialogClose
                          className={buttonVariants({
                            variant: "outline",
                            size: "sm",
                          })}
                        >
                          Close
                        </DialogClose>
                        <DialogClose
                          className={buttonVariants({ size: "sm" })}
                          onClick={() => setActionNotice("Changes saved.")}
                        >
                          Save changes
                        </DialogClose>
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>

                  <AlertDialog>
                    <AlertDialogTrigger
                      className={buttonVariants({
                        variant: "destructive",
                        size: "sm",
                      })}
                    >
                      Confirm action
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>
                          Confirm destructive action
                        </AlertDialogTitle>
                        <AlertDialogDescription>
                          This is a preview. No product data is removed when you
                          confirm.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction
                          onClick={() =>
                            setActionNotice("Destructive action confirmed.")
                          }
                        >
                          Confirm
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>

                  <Sheet>
                    <SheetTrigger
                      className={buttonVariants({
                        variant: "outline",
                        size: "sm",
                      })}
                    >
                      Open filters
                    </SheetTrigger>
                    <SheetContent>
                      <SheetHeader>
                        <SheetTitle>Filters</SheetTitle>
                        <SheetDescription>
                          A drawer for longer filter and form content.
                        </SheetDescription>
                      </SheetHeader>
                      <div className="grid gap-4 py-2">
                        <div className="grid gap-2">
                          <Label htmlFor="filter-owner">Owner</Label>
                          <Input id="filter-owner" placeholder="Any owner" />
                        </div>
                        <Label htmlFor="filter-active" className="font-normal">
                          <Checkbox id="filter-active" defaultChecked />
                          Only active records
                        </Label>
                      </div>
                      <SheetFooter>
                        <SheetClose
                          className={buttonVariants({
                            variant: "outline",
                            size: "sm",
                          })}
                          onClick={() => setActionNotice("Filters closed.")}
                        >
                          Close filters
                        </SheetClose>
                      </SheetFooter>
                    </SheetContent>
                  </Sheet>

                  <DropdownMenu>
                    <DropdownMenuTrigger
                      className={buttonVariants({
                        variant: "outline",
                        size: "sm",
                      })}
                    >
                      Row actions
                      <MoreHorizontalIcon aria-hidden="true" />
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="start">
                      <DropdownMenuGroup>
                        <DropdownMenuLabel>Record</DropdownMenuLabel>
                        <DropdownMenuItem
                          onClick={() => setActionNotice("Rename selected.")}
                        >
                          Rename
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => setActionNotice("Duplicate selected.")}
                        >
                          Duplicate
                        </DropdownMenuItem>
                      </DropdownMenuGroup>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem
                        variant="destructive"
                        onClick={() => setActionNotice("Delete selected.")}
                      >
                        <Trash2Icon aria-hidden="true" />
                        Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>

                  <Popover>
                    <PopoverTrigger
                      className={buttonVariants({
                        variant: "outline",
                        size: "sm",
                      })}
                    >
                      <SlidersHorizontalIcon aria-hidden="true" />
                      Column settings
                    </PopoverTrigger>
                    <PopoverContent className="w-64">
                      <PopoverHeader>
                        <PopoverTitle>Visible columns</PopoverTitle>
                        <PopoverDescription>
                          Choose the fields shown in the sample table.
                        </PopoverDescription>
                      </PopoverHeader>
                      <div className="grid gap-3 pt-4">
                        <Label htmlFor="show-owner" className="font-normal">
                          <Checkbox
                            id="show-owner"
                            checked={showOwner}
                            onCheckedChange={(checked) =>
                              setShowOwner(Boolean(checked))
                            }
                          />
                          Show owner
                        </Label>
                        <Label htmlFor="show-updated" className="font-normal">
                          <Checkbox
                            id="show-updated"
                            checked={showUpdated}
                            onCheckedChange={(checked) =>
                              setShowUpdated(Boolean(checked))
                            }
                          />
                          Show updated
                        </Label>
                      </div>
                    </PopoverContent>
                  </Popover>

                  <Tooltip>
                    <TooltipTrigger
                      className={buttonVariants({
                        variant: "ghost",
                        size: "icon-sm",
                      })}
                      aria-label="Density details"
                    >
                      <InfoIcon aria-hidden="true" />
                    </TooltipTrigger>
                    <TooltipContent>
                      Density changes control height and table padding.
                    </TooltipContent>
                  </Tooltip>
                </div>
                <div
                  role="status"
                  aria-live="polite"
                  className="min-h-5 text-xs text-muted-foreground"
                >
                  {actionNotice ?? "Choose an overlay action to test it."}
                </div>
              </CardContent>
            </Card>
          </section>

          <section id="search" className="grid scroll-mt-24 gap-4">
            <SectionHeading
              title="Search"
              description="Search input and icon button treatment."
            />
            <Card>
              <CardContent className="grid gap-3">
                <Label htmlFor="preview-search">Search records</Label>
                <div className="flex flex-col gap-2 sm:flex-row">
                  <div className="relative flex-1">
                    <SearchIcon
                      aria-hidden="true"
                      className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground"
                    />
                    <Input
                      id="preview-search"
                      placeholder="Search sample records"
                      className="pl-8"
                    />
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => announceDemo("Search submitted")}
                  >
                    Search
                  </Button>
                </div>
              </CardContent>
            </Card>
          </section>

          <footer className="border-t py-4 text-xs text-muted-foreground">
            Temporary design system preview. Route replacement happens after the
            dashboard route exists.
          </footer>
        </main>
      </div>
    </TooltipProvider>
  )
}
