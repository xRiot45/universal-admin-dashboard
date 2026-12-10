import type {
  SupportMessage,
  SupportTicket,
  TicketCategory,
  TicketPriority,
  TicketStatus,
} from "@/features/support/types/support.types"

import { fixtureId, fixtureTimestamp } from "./shared"

interface TicketSeed {
  subject: string
  requesterId: string
  assigneeId?: string
  category: TicketCategory
  priority: TicketPriority
  status: TicketStatus
  messages: Array<{ authorId: string; body: string }>
}

const TICKETS: TicketSeed[] = [
  {
    subject: "Cannot export report CSV",
    requesterId: "usr_0006",
    assigneeId: "usr_0004",
    category: "technical",
    priority: "high",
    status: "in_progress",
    messages: [
      {
        authorId: "usr_0006",
        body: "The report detail page shows the table, but the CSV button does not start a download for me.",
      },
      {
        authorId: "usr_0004",
        body: "Thanks for the report. I am checking the export action with the Reports module now.",
      },
      {
        authorId: "usr_0004",
        body: "The demo now downloads a CSV file. Please retry and tell us if your browser blocks the file.",
      },
    ],
  },
  {
    subject: "Invoice shows the wrong plan",
    requesterId: "usr_0007",
    assigneeId: "usr_0003",
    category: "billing",
    priority: "high",
    status: "resolved",
    messages: [
      {
        authorId: "usr_0007",
        body: "The latest invoice lists Growth, but the billing overview says the workspace is on Scale.",
      },
      {
        authorId: "usr_0003",
        body: "We are reviewing the invoice snapshot. Billing data is read-only in this demo.",
      },
      {
        authorId: "usr_0003",
        body: "Confirmed: the invoice fixture and current plan intentionally differ. No payment was taken.",
      },
    ],
  },
  {
    subject: "Need help resetting demo access",
    requesterId: "usr_0008",
    category: "account",
    priority: "normal",
    status: "open",
    messages: [
      {
        authorId: "usr_0008",
        body: "I cleared my session while testing and would like to confirm which demo account to use.",
      },
      {
        authorId: "usr_0008",
        body: "The demo password is the same for every account. I only need the correct role.",
      },
      {
        authorId: "usr_0003",
        body: "Use the Super Admin demo account for this workspace. The sign-in page lists all five accounts.",
      },
    ],
  },
  {
    subject: "Bulk status update feedback",
    requesterId: "usr_0009",
    assigneeId: "usr_0002",
    category: "feedback",
    priority: "low",
    status: "closed",
    messages: [
      {
        authorId: "usr_0009",
        body: "The bulk status action worked. I would like a clearer success count when some rows fail.",
      },
      {
        authorId: "usr_0002",
        body: "The partial success message is now part of the core users module. Closing this feedback.",
      },
    ],
  },
  {
    subject: "File preview is blank",
    requesterId: "usr_0010",
    assigneeId: "usr_0004",
    category: "technical",
    priority: "normal",
    status: "waiting",
    messages: [
      {
        authorId: "usr_0010",
        body: "A seeded PDF shows the metadata but the preview area stays blank.",
      },
      {
        authorId: "usr_0004",
        body: "Seeded files do not include binary content in this demo. Only freshly uploaded files preview their content.",
      },
      {
        authorId: "usr_0004",
        body: "Please upload a small PDF and confirm whether the preview works for that file.",
      },
    ],
  },
  {
    subject: "Add another workspace seat",
    requesterId: "usr_0011",
    assigneeId: "usr_0003",
    category: "billing",
    priority: "normal",
    status: "open",
    messages: [
      {
        authorId: "usr_0011",
        body: "We are onboarding two more teammates next week. How do we add seats to the current plan?",
      },
      {
        authorId: "usr_0013",
        body: "I have the same question for the support team.",
      },
    ],
  },
  {
    subject: "Notification preferences not applying",
    requesterId: "usr_0012",
    assigneeId: "usr_0004",
    category: "technical",
    priority: "normal",
    status: "in_progress",
    messages: [
      {
        authorId: "usr_0012",
        body: "I turned off billing notifications, but older fixture notifications are still in my inbox.",
      },
      {
        authorId: "usr_0004",
        body: "Preferences are saved per user but do not filter existing fixtures. We are clarifying that note in the UI.",
      },
      {
        authorId: "usr_0012",
        body: "Understood. The note explains it well now.",
      },
    ],
  },
  {
    subject: "Please add a dark theme preset",
    requesterId: "usr_0013",
    assigneeId: "usr_0002",
    category: "feedback",
    priority: "low",
    status: "waiting",
    messages: [
      {
        authorId: "usr_0013",
        body: "The current themes are good. A dedicated high-contrast dark preset would help late shifts.",
      },
      {
        authorId: "usr_0002",
        body: "Thanks. High-contrast themes are tracked separately from the current appearance presets.",
      },
    ],
  },
  {
    subject: "Audit log filter question",
    requesterId: "usr_0014",
    assigneeId: "usr_0003",
    category: "other",
    priority: "low",
    status: "resolved",
    messages: [
      {
        authorId: "usr_0014",
        body: "Can I filter audit logs by actor and date at the same time?",
      },
      {
        authorId: "usr_0003",
        body: "Yes. The audit toolbar combines actor, action, entity, and date filters.",
      },
      {
        authorId: "usr_0014",
        body: "Confirmed. The filters work as expected.",
      },
    ],
  },
  {
    subject: "Role permissions look different after login",
    requesterId: "usr_0015",
    assigneeId: "usr_0002",
    category: "account",
    priority: "high",
    status: "open",
    messages: [
      {
        authorId: "usr_0015",
        body: "I changed a role and my navigation did not change until I signed out and back in.",
      },
      {
        authorId: "usr_0002",
        body: "Demo sessions cache permissions at sign-in. A fresh sign-in loads the new permission set.",
      },
      {
        authorId: "usr_0015",
        body: "That matches the note on the role page now.",
      },
    ],
  },
  {
    subject: "Upload limit for policy files",
    requesterId: "usr_0016",
    assigneeId: "usr_0004",
    category: "technical",
    priority: "low",
    status: "closed",
    messages: [
      {
        authorId: "usr_0016",
        body: "A 7 MB PDF was rejected. Is that expected?",
      },
      {
        authorId: "usr_0004",
        body: "Yes. Demo uploads are limited to 5 MB and the allowed file types listed in the upload dialog.",
      },
    ],
  },
  {
    subject: "Thank you for the support queue",
    requesterId: "usr_0017",
    category: "feedback",
    priority: "low",
    status: "open",
    messages: [
      {
        authorId: "usr_0017",
        body: "The ticket queue and FAQ are easy to scan. Thank you for keeping the demo honest.",
      },
      {
        authorId: "usr_0017",
        body: "I would like to see attachments in a future version, but the current flow is clear.",
      },
      {
        authorId: "usr_0002",
        body: "Thanks for the feedback. Attachments are intentionally out of scope for this demo.",
      },
    ],
  },
]

export function createSupportFixture(): {
  tickets: SupportTicket[]
  messages: SupportMessage[]
} {
  const tickets: SupportTicket[] = []
  const messages: SupportMessage[] = []
  let messageIndex = 1

  TICKETS.forEach((seed, index) => {
    const ticketId = fixtureId("tkt", index + 1)
    const createdAt = fixtureTimestamp(-(index + 1) * 420)
    const lastMessageOffset = -(index + 1) * 420 + seed.messages.length * 35
    const updatedAt = fixtureTimestamp(lastMessageOffset)

    tickets.push({
      id: ticketId,
      subject: seed.subject,
      requesterId: seed.requesterId,
      assigneeId: seed.assigneeId,
      category: seed.category,
      priority: seed.priority,
      status: seed.status,
      createdAt,
      updatedAt,
    })

    seed.messages.forEach((message, messagePosition) => {
      messages.push({
        id: fixtureId("msg", messageIndex),
        ticketId,
        authorId: message.authorId,
        body: message.body,
        createdAt: fixtureTimestamp(
          -(index + 1) * 420 + (messagePosition + 1) * 30
        ),
      })
      messageIndex += 1
    })
  })

  return { tickets, messages }
}
