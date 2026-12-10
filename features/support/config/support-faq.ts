export interface SupportFaqItem {
  id: string
  question: string
  answer: string
}

export const SUPPORT_FAQ: SupportFaqItem[] = [
  {
    id: "tickets",
    question: "How do support tickets move through the queue?",
    answer:
      "Every ticket starts as Open. A teammate can mark it In progress, Waiting, Resolved, or Closed. Closed tickets are terminal in this demo.",
  },
  {
    id: "statuses",
    question: "What do the ticket statuses mean?",
    answer:
      "Open means it needs a first look. In progress means someone is working on it. Waiting means we need a reply. Resolved is fixed but still visible. Closed is finished.",
  },
  {
    id: "response",
    question: "What response time should I expect?",
    answer:
      "This is a demo queue. The FAQ and the fixture SLA report are illustrative, not a promise from a real support team.",
  },
  {
    id: "attachments",
    question: "Can I attach a file to a ticket?",
    answer:
      "No. Ticket attachments are intentionally out of scope for this demo. The Files module accepts metadata-only uploads separately.",
  },
  {
    id: "data",
    question: "What happens to tickets after a reload?",
    answer:
      "The mock database defaults to memory, so new tickets and replies reset on a full reload. Enable local mock persistence to keep them.",
  },
  {
    id: "feedback",
    question: "Where does the feedback form go?",
    answer:
      "Feedback creates a ticket in the Feedback category. It lands in the same queue so the team can review it with other requests.",
  },
]
