"use client";

import React, { useState, useEffect, useMemo } from "react";
import {
  LayoutDashboard,
  Ticket,
  Users,
  Inbox,
  Workflow,
  BookOpen,
  Clock,
  BarChart3,
  ShieldCheck,
  Bell,
  Settings,
  Globe,
  Search,
  Plus,
  Sun,
  Moon,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  AlertTriangle,
  AlertCircle,
  Sparkles,
  Download,
  Upload,
  Play,
  Trash2,
  Edit3,
  Copy,
  Send,
  Lock,
  Star,
  RefreshCw,
  Filter,
  MoreHorizontal,
  ArrowUpRight,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  HelpCircle,
  X,
  Check,
  MessageSquare,
  FileText,
  Zap,
  Tag,
  UserCheck,
  Sliders,
} from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  LineChart,
  Line,
} from "recharts";

// ============================================================================
// TYPES & CONSTANTS
// ============================================================================

type Priority = "Low" | "Medium" | "High" | "Urgent";
type Status =
  | "New"
  | "Open"
  | "In Progress"
  | "Waiting for Customer"
  | "Escalated"
  | "Resolved"
  | "Closed";
type Category =
  | "Technical Support"
  | "Billing"
  | "Account Issues"
  | "Product Questions"
  | "Feature Requests"
  | "Other";
type Source =
  | "Website"
  | "Email"
  | "Phone"
  | "Live Chat"
  | "Social Media"
  | "Manual Entry"
  | "API";
type Role = "Owner" | "Admin" | "Supervisor" | "Support Agent" | "Read-only Analyst";

interface Message {
  id: string;
  sender: string;
  senderType: "customer" | "agent" | "system";
  text: string;
  timestamp: string;
  isInternal?: boolean;
  simulated?: boolean;
}

interface ActivityItem {
  id: string;
  text: string;
  timestamp: string;
  actor: string;
}

interface FollowUpTask {
  id: string;
  title: string;
  dueDate: string;
  completed: boolean;
}

interface TicketItem {
  id: string;
  subject: string;
  description: string;
  customerId: string;
  customerName: string;
  customerEmail: string;
  category: Category;
  priority: Priority;
  status: Status;
  source: Source;
  assignedAgentId: string;
  tags: string[];
  createdAt: string;
  updatedAt: string;
  resolvedAt?: string;
  firstResponseMins: number;
  resolutionHours?: number;
  slaTargetHours: number;
  sentiment: "Positive" | "Neutral" | "Negative";
  csat?: number;
  csatComment?: string;
  messages: Message[];
  activities: ActivityItem[];
  tasks: FollowUpTask[];
  unread?: boolean;
}

interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  company: string;
  registeredAt: string;
  status: "Active" | "VIP" | "Inactive";
  tags: string[];
  notes: string;
}

interface Agent {
  id: string;
  name: string;
  email: string;
  role: Role;
  availability: "Online" | "Busy" | "Away" | "Offline";
  active: boolean;
  team: string;
}

interface AutomationWorkflow {
  id: string;
  name: string;
  description: string;
  enabled: boolean;
  trigger: string;
  conditionField: string;
  conditionValue: string;
  actions: string[];
  lastRun?: string;
  runCount: number;
}

interface AutomationExecution {
  id: string;
  workflowId: string;
  workflowName: string;
  trigger: string;
  ticketId: string;
  timestamp: string;
  completedActions: string[];
  failedActions: string[];
  status: "Success" | "Partial" | "Simulated";
}

interface KBArticle {
  id: string;
  title: string;
  category: string;
  content: string;
  tags: string[];
  visibility: "Public" | "Internal";
  status: "Published" | "Draft";
  updatedAt: string;
  views: number;
}

interface NotificationItem {
  id: string;
  title: string;
  message: string;
  type: "ticket" | "sla" | "automation" | "feedback";
  ticketId?: string;
  timestamp: string;
  read: boolean;
}

interface SLAPolicy {
  priority: Priority;
  firstResponseMins: number;
  resolutionHours: number;
}

interface WorkspaceSettings {
  workspaceName: string;
  timezone: string;
  ticketPrefix: string;
  defaultPriority: Priority;
  automationEnabled: boolean;
  aiEnabled: boolean;
  defaultAiTone: "Professional" | "Friendly" | "Concise" | "Apologetic";
  businessHoursStart: string;
  businessHoursEnd: string;
  workingDays: string[];
}

const STORAGE_KEY = "opspilot_support_v2_state";

const CATEGORIES: Category[] = [
  "Technical Support",
  "Billing",
  "Account Issues",
  "Product Questions",
  "Feature Requests",
  "Other",
];

const PRIORITIES: Priority[] = ["Low", "Medium", "High", "Urgent"];

const STATUSES: Status[] = [
  "New",
  "Open",
  "In Progress",
  "Waiting for Customer",
  "Escalated",
  "Resolved",
  "Closed",
];

const SOURCES: Source[] = [
  "Website",
  "Email",
  "Phone",
  "Live Chat",
  "Social Media",
  "Manual Entry",
  "API",
];

// ============================================================================
// SEED DATA GENERATOR (26 Tickets, 12 Customers, 5 Agents, 4 Workflows, 10 KB)
// ============================================================================

function createInitialData() {
  const now = Date.now();
  const hrsAgo = (h: number) => new Date(now - h * 3600 * 1000).toISOString();
  const daysAgo = (d: number) => new Date(now - d * 86400 * 1000).toISOString();

  const agents: Agent[] = [
    { id: "ag-1", name: "Aarav Mehta", email: "aarav@opspilot.demo", role: "Owner", availability: "Online", active: true, team: "Escalations" },
    { id: "ag-2", name: "Priya Nair", email: "priya@opspilot.demo", role: "Supervisor", availability: "Online", active: true, team: "Billing Support" },
    { id: "ag-3", name: "Rohan Kapoor", email: "rohan@opspilot.demo", role: "Support Agent", availability: "Busy", active: true, team: "Technical Support" },
    { id: "ag-4", name: "Elena Rostova", email: "elena@opspilot.demo", role: "Support Agent", availability: "Online", active: true, team: "General Support" },
    { id: "ag-5", name: "Marcus Vance", email: "marcus@opspilot.demo", role: "Read-only Analyst", availability: "Away", active: true, team: "Operations" },
  ];

  const customers: Customer[] = [
    { id: "cus-1", name: "Rohan Sharma", email: "rohan.sharma@novatech.demo", phone: "+91 98100 11223", company: "NovaTech Labs", registeredAt: daysAgo(120), status: "VIP", tags: ["enterprise", "saas"], notes: "Key enterprise account. Prefers concise technical replies." },
    { id: "cus-2", name: "Ananya Verma", email: "ananya@brightcart.demo", phone: "+91 98201 44556", company: "BrightCart Commerce", registeredAt: daysAgo(95), status: "Active", tags: ["ecommerce"], notes: "Uses webhook integrations heavily." },
    { id: "cus-3", name: "David Chen", email: "d.chen@finscale.demo", phone: "+1 415 555 0192", company: "FinScale IO", registeredAt: daysAgo(210), status: "VIP", tags: ["fintech", "annual-plan"], notes: "Annual billing cycle; strict SLA expectations." },
    { id: "cus-4", name: "Meera Joshi", email: "meera@cloudpixel.demo", phone: "+91 99102 33445", company: "CloudPixel Studio", registeredAt: daysAgo(60), status: "Active", tags: ["agency"], notes: "Manages 4 client workspaces." },
    { id: "cus-5", name: "Liam O'Connor", email: "liam@vervehealth.demo", phone: "+44 20 7946 0911", company: "VerveHealth", registeredAt: daysAgo(140), status: "Active", tags: ["healthcare"], notes: "Requires audit logs for access changes." },
    { id: "cus-6", name: "Sneha Kulkarni", email: "sneha@kulkarnidesign.demo", phone: "+91 98450 77889", company: "Kulkarni Design", registeredAt: daysAgo(45), status: "Active", tags: ["starter"], notes: "Recently upgraded from Free to Pro." },
    { id: "cus-7", name: "Alex Rivera", email: "alex@stackpulse.demo", phone: "+1 646 555 0144", company: "StackPulse", registeredAt: daysAgo(180), status: "VIP", tags: ["api", "enterprise"], notes: "High API volume customer." },
    { id: "cus-8", name: "Fatima Al-Mansoor", email: "fatima@oasislogistics.demo", phone: "+971 50 555 0188", company: "Oasis Logistics", registeredAt: daysAgo(88), status: "Active", tags: ["logistics"], notes: "Multi-region team." },
    { id: "cus-9", name: "Vikram Singh", email: "vikram@eduspark.demo", phone: "+91 98111 22990", company: "EduSpark Academy", registeredAt: daysAgo(30), status: "Active", tags: ["education"], notes: "Onboarding in progress." },
    { id: "cus-10", name: "Hannah Brooks", email: "hannah@lumina.demo", phone: "+1 312 555 0176", company: "Lumina Media", registeredAt: daysAgo(155), status: "Active", tags: ["media"], notes: "Frequently requests reporting exports." },
    { id: "cus-11", name: "Karan Malhotra", email: "karan@swiftpay.demo", phone: "+91 98712 66554", company: "SwiftPay India", registeredAt: daysAgo(72), status: "VIP", tags: ["payments"], notes: "Priority billing & security reviews." },
    { id: "cus-12", name: "Sofia Lindqvist", email: "sofia@nordiccraft.demo", phone: "+46 8 555 0123", company: "NordicCraft", registeredAt: daysAgo(200), status: "Inactive", tags: ["retail"], notes: "Seasonal usage peak in Q4." },
  ];

  const ticketSeeds: Array<{
    subject: string;
    desc: string;
    cusIdx: number;
    cat: Category;
    pri: Priority;
    st: Status;
    src: Source;
    agId: string;
    hrs: number;
    fr: number;
    resH?: number;
    sent: "Positive" | "Neutral" | "Negative";
    csat?: number;
    tags: string[];
  }> = [
    { subject: "Login issue on dashboard after SSO update", desc: "I am not able to login to my account using Google SSO after our workspace update. Getting a 403 redirect loop.", cusIdx: 0, cat: "Account Issues", pri: "Urgent", st: "Escalated", src: "Live Chat", agId: "ag-1", hrs: 1.5, fr: 12, sent: "Negative", tags: ["sso", "urgent"] },
    { subject: "Paid for Pro subscription but premium features locked", desc: "I paid for my subscription two hours ago via card but still cannot access the premium automation features.", cusIdx: 1, cat: "Billing", pri: "High", st: "In Progress", src: "Email", agId: "ag-2", hrs: 3, fr: 28, sent: "Negative", tags: ["billing", "subscription"] },
    { subject: "Webhook delivery failing with 502 timeout", desc: "Our production webhook endpoint is receiving intermittent 502 retries from your event dispatcher.", cusIdx: 6, cat: "Technical Support", pri: "Urgent", st: "Open", src: "API", agId: "ag-3", hrs: 2, fr: 14, sent: "Negative", tags: ["api", "webhooks"] },
    { subject: "Need VAT invoice for October billing cycle", desc: "Could you please regenerate our October invoice with our updated EU VAT registration number?", cusIdx: 4, cat: "Billing", pri: "Medium", st: "Waiting for Customer", src: "Email", agId: "ag-2", hrs: 8, fr: 45, sent: "Neutral", tags: ["invoice", "billing"] },
    { subject: "Feature request: Custom role permissions for analysts", desc: "We would love granular permissions so analysts can export CSV reports without seeing billing settings.", cusIdx: 2, cat: "Feature Requests", pri: "Low", st: "Open", src: "Website", agId: "ag-4", hrs: 18, fr: 120, sent: "Positive", tags: ["rbac", "feature"] },
    { subject: "CSV import skips rows with international characters", desc: "When importing customer contacts with Swedish or German characters, the parser drops those rows.", cusIdx: 11, cat: "Technical Support", pri: "High", st: "In Progress", src: "Website", agId: "ag-3", hrs: 6, fr: 35, sent: "Neutral", tags: ["csv", "encoding"] },
    { subject: "How to configure business hours for SLA timers?", desc: "We operate Monday to Saturday 9 AM to 7 PM IST. Where do we configure holidays in SLA Management?", cusIdx: 8, cat: "Product Questions", pri: "Medium", st: "Resolved", src: "Live Chat", agId: "ag-4", hrs: 26, fr: 22, resH: 3.5, sent: "Positive", csat: 5, tags: ["sla", "onboarding"] },
    { subject: "Duplicate charge on corporate card", desc: "Our finance team noticed two identical charges of $149 on November 2nd. Please investigate and refund.", cusIdx: 10, cat: "Billing", pri: "Urgent", st: "In Progress", src: "Phone", agId: "ag-2", hrs: 4, fr: 10, sent: "Negative", tags: ["refund", "billing", "urgent"] },
    { subject: "Reset 2FA for team member who lost phone", desc: "One of our support leads replaced their phone and needs 2FA reset on their workspace login.", cusIdx: 3, cat: "Account Issues", pri: "High", st: "Resolved", src: "Email", agId: "ag-1", hrs: 30, fr: 19, resH: 2.1, sent: "Positive", csat: 5, tags: ["2fa", "security"] },
    { subject: "Dark mode contrast on analytics charts", desc: "The tooltip text on the weekly chart looks great, can we also export charts as PNG?", cusIdx: 5, cat: "Feature Requests", pri: "Low", st: "Closed", src: "Social Media", agId: "ag-4", hrs: 72, fr: 95, resH: 14, sent: "Positive", csat: 4, tags: ["ui", "reports"] },
    { subject: "API rate limit increase for enterprise sync", desc: "We are migrating 40,000 historical tickets and need a temporary burst limit increase.", cusIdx: 6, cat: "Technical Support", pri: "High", st: "Waiting for Customer", src: "API", agId: "ag-3", hrs: 12, fr: 31, sent: "Neutral", tags: ["api", "rate-limit"] },
    { subject: "Unable to invite 6th agent to workspace", desc: "The Invite Agent button shows a seat limit notice even though we upgraded our plan yesterday.", cusIdx: 7, cat: "Account Issues", pri: "Medium", st: "Open", src: "Website", agId: "ag-2", hrs: 9, fr: 52, sent: "Neutral", tags: ["seats", "team"] },
    { subject: "Knowledge base search not indexing draft articles", desc: "Just confirming — are draft articles intentionally excluded from internal agent search?", cusIdx: 9, cat: "Product Questions", pri: "Low", st: "Resolved", src: "Email", agId: "ag-4", hrs: 40, fr: 60, resH: 5, sent: "Positive", csat: 5, tags: ["kb"] },
    { subject: "Email notifications delayed by 20 minutes", desc: "Urgent ticket alerts sent to our on-call alias have been arriving 15-20 minutes late since morning.", cusIdx: 0, cat: "Technical Support", pri: "High", st: "Escalated", src: "Email", agId: "ag-1", hrs: 5, fr: 18, sent: "Negative", tags: ["notifications", "latency"] },
    { subject: "Downgrade plan before next renewal date", desc: "We want to switch from Enterprise to Growth before our renewal next month.", cusIdx: 11, cat: "Billing", pri: "Medium", st: "Resolved", src: "Email", agId: "ag-2", hrs: 55, fr: 40, resH: 6, sent: "Neutral", csat: 4, tags: ["plan-change"] },
    { subject: "Custom domain setup for Customer Portal", desc: "Can we point support.brightcart.com via CNAME to our OpsPilot portal?", cusIdx: 1, cat: "Product Questions", pri: "Medium", st: "Resolved", src: "Live Chat", agId: "ag-3", hrs: 64, fr: 25, resH: 4.2, sent: "Positive", csat: 5, tags: ["portal", "dns"] },
    { subject: "Bulk status update modal not closing on mobile", desc: "On iOS Safari, after bulk resolving 5 tickets, I had to tap outside to close the confirmation.", cusIdx: 3, cat: "Technical Support", pri: "Low", st: "Resolved", src: "Website", agId: "ag-3", hrs: 80, fr: 70, resH: 18, sent: "Neutral", csat: 4, tags: ["mobile", "bug"] },
    { subject: "Audit log export for SOC2 compliance", desc: "We need a 90-day activity export of all ticket assignments and escalations for our auditor.", cusIdx: 4, cat: "Other", pri: "Medium", st: "In Progress", src: "Email", agId: "ag-1", hrs: 14, fr: 48, sent: "Neutral", tags: ["compliance", "export"] },
    { subject: "Automation rule did not trigger on reopened ticket", desc: "We set a workflow for Ticket Reopened, please verify why TKT-1009 did not auto-assign.", cusIdx: 2, cat: "Technical Support", pri: "High", st: "Open", src: "Live Chat", agId: "ag-3", hrs: 7, fr: 26, sent: "Negative", tags: ["automation"] },
    { subject: "Training session request for 12 new agents", desc: "Our support team is expanding next week and we'd like a 45-minute onboarding walkthrough.", cusIdx: 8, cat: "Product Questions", pri: "Low", st: "Resolved", src: "Manual Entry", agId: "ag-4", hrs: 96, fr: 110, resH: 22, sent: "Positive", csat: 5, tags: ["training"] },
    { subject: "Payment method update failing for Indian Rupay card", desc: "Getting a 3DS authentication timeout when updating our billing card.", cusIdx: 10, cat: "Billing", pri: "High", st: "Waiting for Customer", src: "Phone", agId: "ag-2", hrs: 10, fr: 21, sent: "Negative", tags: ["billing", "3ds"] },
    { subject: "Add Slack thread sync to Automation Studio", desc: "Would be awesome if escalated tickets could mirror internal notes to a Slack channel.", cusIdx: 9, cat: "Feature Requests", pri: "Low", st: "Closed", src: "Website", agId: "ag-4", hrs: 120, fr: 140, resH: 30, sent: "Positive", csat: 5, tags: ["slack", "integration"] },
    { subject: "Account ownership transfer to new CTO", desc: "Please help us transfer workspace Owner role from our departing lead to our new CTO.", cusIdx: 7, cat: "Account Issues", pri: "Medium", st: "New", src: "Email", agId: "ag-1", hrs: 1, fr: 0, sent: "Neutral", tags: ["ownership"] },
    { subject: "CSAT score calculation question", desc: "Does CSAT include tickets rated 3 stars or only 4 and 5 stars?", cusIdx: 5, cat: "Product Questions", pri: "Low", st: "Resolved", src: "Live Chat", agId: "ag-4", hrs: 48, fr: 15, resH: 1.5, sent: "Positive", csat: 5, tags: ["csat", "analytics"] },
    { subject: "Attachment upload limit for diagnostic logs", desc: "Our engineers need to attach 25MB HAR files to technical tickets.", cusIdx: 6, cat: "Technical Support", pri: "Medium", st: "Resolved", src: "API", agId: "ag-3", hrs: 110, fr: 38, resH: 9, sent: "Neutral", csat: 3, tags: ["attachments"] },
    { subject: "General feedback on new Operations UI", desc: "Just wanted to say the cleaner light workspace is much easier on the eyes during 8-hour shifts!", cusIdx: 0, cat: "Other", pri: "Low", st: "Closed", src: "Website", agId: "ag-4", hrs: 130, fr: 45, resH: 2, sent: "Positive", csat: 5, tags: ["feedback"] },
  ];

  const slaMap: Record<Priority, number> = { Urgent: 4, High: 8, Medium: 24, Low: 48 };

  const tickets: TicketItem[] = ticketSeeds.map((s, idx) => {
    const cus = customers[s.cusIdx];
    const id = `TKT-${1001 + idx}`;
    const createdAt = hrsAgo(s.hrs);
    const updatedAt = hrsAgo(Math.max(0.2, s.hrs - 0.8));
    const resolvedAt = s.st === "Resolved" || s.st === "Closed" ? hrsAgo(Math.max(0.1, s.hrs - (s.resH || 4))) : undefined;
    const agent = agents.find((a) => a.id === s.agId) || agents[0];

    return {
      id,
      subject: s.subject,
      description: s.desc,
      customerId: cus.id,
      customerName: cus.name,
      customerEmail: cus.email,
      category: s.cat,
      priority: s.pri,
      status: s.st,
      source: s.src,
      assignedAgentId: s.agId,
      tags: s.tags,
      createdAt,
      updatedAt,
      resolvedAt,
      firstResponseMins: s.fr || 25,
      resolutionHours: s.resH,
      slaTargetHours: slaMap[s.pri],
      sentiment: s.sent,
      csat: s.csat,
      csatComment: s.csat === 5 ? "Fast, clear resolution. Thank you!" : s.csat === 3 ? "Resolved, though it took a bit longer than expected." : undefined,
      unread: idx < 4,
      messages: [
        {
          id: `msg-${idx}-1`,
          sender: cus.name,
          senderType: "customer",
          text: s.desc,
          timestamp: createdAt,
          simulated: true,
        },
        ...(s.st !== "New"
          ? [
              {
                id: `msg-${idx}-2`,
                sender: agent.name,
                senderType: "agent" as const,
                text: `Hi ${cus.name.split(" ")[0]}, thanks for reaching out. I've reviewed your request regarding "${s.subject}" and I'm looking into it right away.`,
                timestamp: updatedAt,
                simulated: true,
              },
            ]
          : []),
      ],
      activities: [
        { id: `act-${idx}-1`, text: `Ticket created via ${s.src}`, timestamp: createdAt, actor: "System" },
        { id: `act-${idx}-2`, text: `Assigned to ${agent.name}`, timestamp: createdAt, actor: "Automation Engine" },
      ],
      tasks:
        s.st === "Waiting for Customer" || s.pri === "Urgent"
          ? [{ id: `tsk-${idx}-1`, title: `Follow up with ${cus.name} on ${id}`, dueDate: new Date(now + 86400000).toISOString().slice(0, 10), completed: false }]
          : [],
    };
  });

  const workflows: AutomationWorkflow[] = [
    {
      id: "wf-1",
      name: "Urgent Ticket Escalation",
      description: "Automatically escalate urgent tickets, assign to senior lead, and alert team.",
      enabled: true,
      trigger: "New ticket created",
      conditionField: "Priority",
      conditionValue: "Urgent",
      actions: ["Assign to Aarav Mehta (Escalations)", "Set status to Escalated", "Add tag 'urgent'", "Send in-app notification"],
      lastRun: hrsAgo(1.5),
      runCount: 14,
    },
    {
      id: "wf-2",
      name: "Billing Ticket Routing",
      description: "Route all billing enquiries directly to Billing Support with priority check.",
      enabled: true,
      trigger: "New ticket created",
      conditionField: "Category",
      conditionValue: "Billing",
      actions: ["Assign to Priya Nair (Billing Support)", "Add tag 'billing'", "Send in-app notification"],
      lastRun: hrsAgo(3),
      runCount: 29,
    },
    {
      id: "wf-3",
      name: "Negative Sentiment Review",
      description: "Flag negative customer sentiment for supervisor review and draft empathetic reply.",
      enabled: true,
      trigger: "Customer replied",
      conditionField: "Sentiment",
      conditionValue: "Negative",
      actions: ["Add tag 'needs-review'", "Add internal note for Supervisor", "Send in-app notification"],
      lastRun: hrsAgo(4),
      runCount: 19,
    },
    {
      id: "wf-4",
      name: "SLA Breach Warning",
      description: "Highlight unresolved tickets approaching SLA deadline and notify assigned agent.",
      enabled: true,
      trigger: "SLA deadline approaching",
      conditionField: "Status",
      conditionValue: "Open",
      actions: ["Add tag 'sla-risk'", "Send in-app notification", "Escalate if overdue"],
      lastRun: hrsAgo(2),
      runCount: 8,
    },
  ];

  const executions: AutomationExecution[] = [
    { id: "ex-1", workflowId: "wf-1", workflowName: "Urgent Ticket Escalation", trigger: "New ticket created", ticketId: "TKT-1001", timestamp: hrsAgo(1.5), completedActions: ["Assign to Aarav Mehta", "Set status to Escalated", "Add tag 'urgent'", "In-app notification sent"], failedActions: [], status: "Success" },
    { id: "ex-2", workflowId: "wf-2", workflowName: "Billing Ticket Routing", trigger: "New ticket created", ticketId: "TKT-1002", timestamp: hrsAgo(3), completedActions: ["Assign to Priya Nair", "Add tag 'billing'", "In-app notification sent"], failedActions: [], status: "Success" },
    { id: "ex-3", workflowId: "wf-3", workflowName: "Negative Sentiment Review", trigger: "Customer replied", ticketId: "TKT-1008", timestamp: hrsAgo(4), completedActions: ["Add tag 'needs-review'", "Internal note added"], failedActions: [], status: "Success" },
  ];

  const kbArticles: KBArticle[] = [
    { id: "kb-1", title: "Troubleshooting Google SSO & 403 Login Loops", category: "Account & Login", content: "Sample Policy: If users encounter a 403 redirect loop after enabling SSO, verify that the Authorized Redirect URI matches your workspace domain and clear browser cookies before retrying.", tags: ["sso", "login", "403"], visibility: "Public", status: "Published", updatedAt: daysAgo(5), views: 412 },
    { id: "kb-2", title: "Subscription Upgrades & Unlocking Pro Features", category: "Billing & Payments", content: "Sample Policy: Newly upgraded plans activate within 5 minutes. If premium features remain locked after payment, sign out and back in to refresh your workspace entitlement token, or contact Billing Support with your receipt ID.", tags: ["billing", "subscription", "pro"], visibility: "Public", status: "Published", updatedAt: daysAgo(12), views: 589 },
    { id: "kb-3", title: "Handling Duplicate Charges & Refund Timelines", category: "Billing & Payments", content: "Sample Policy: Duplicate card authorizations are automatically voided within 3–5 business days. For settled duplicate charges, Billing Support issues full refunds within 24 hours of verification.", tags: ["refund", "billing", "invoice"], visibility: "Public", status: "Published", updatedAt: daysAgo(9), views: 320 },
    { id: "kb-4", title: "Configuring Webhook Retries & 502 Timeouts", category: "Troubleshooting", content: "Sample Policy: Ensure your webhook receiver responds with HTTP 200 within 5 seconds. OpsPilot retries failed deliveries with exponential backoff up to 5 times.", tags: ["webhooks", "api", "502"], visibility: "Public", status: "Published", updatedAt: daysAgo(3), views: 274 },
    { id: "kb-5", title: "Setting Up Business Hours & SLA Policies", category: "Getting Started", content: "Sample Policy: Navigate to SLA Management to define working days, shift hours, and priority-based first-response and resolution targets.", tags: ["sla", "business-hours"], visibility: "Public", status: "Published", updatedAt: daysAgo(15), views: 380 },
    { id: "kb-6", title: "Resetting Two-Factor Authentication (2FA)", category: "Account & Login", content: "Sample Policy: Workspace Admins can reset 2FA from Team Management after verifying the user's identity via a secondary channel.", tags: ["2fa", "security"], visibility: "Public", status: "Published", updatedAt: daysAgo(20), views: 215 },
    { id: "kb-7", title: "Importing Customers via UTF-8 CSV", category: "Product Features", content: "Sample Policy: Always export your CSV using UTF-8 encoding to preserve accented and international characters during bulk import.", tags: ["csv", "import"], visibility: "Public", status: "Published", updatedAt: daysAgo(7), views: 198 },
    { id: "kb-8", title: "Understanding Role-Based Access Control (RBAC)", category: "Product Features", content: "Sample Policy: OpsPilot supports 5 roles: Owner, Admin, Supervisor, Support Agent, and Read-only Analyst. Analysts have view-only access to dashboards and reports.", tags: ["rbac", "roles"], visibility: "Public", status: "Published", updatedAt: daysAgo(18), views: 310 },
    { id: "kb-9", title: "Requesting Custom Domains for Customer Portal", category: "Frequently Asked Questions", content: "Sample Policy: Add a CNAME record pointing support.yourdomain.com to portal.opspilot.demo and verify TLS status in Settings.", tags: ["portal", "dns"], visibility: "Public", status: "Published", updatedAt: daysAgo(25), views: 164 },
    { id: "kb-10", title: "Internal Escalation Playbook for P1 Incidents", category: "Troubleshooting", content: "Sample Internal Guide: Escalate P1 outages to the on-call lead within 10 minutes and post an internal note summarizing affected customer count.", tags: ["escalation", "internal"], visibility: "Internal", status: "Draft", updatedAt: daysAgo(2), views: 89 },
  ];

  const slaPolicies: SLAPolicy[] = [
    { priority: "Urgent", firstResponseMins: 15, resolutionHours: 4 },
    { priority: "High", firstResponseMins: 60, resolutionHours: 8 },
    { priority: "Medium", firstResponseMins: 240, resolutionHours: 24 },
    { priority: "Low", firstResponseMins: 480, resolutionHours: 48 },
  ];

  const notifications: NotificationItem[] = [
    { id: "not-1", title: "Urgent Ticket Escalated", message: "TKT-1001 (Login issue on dashboard) was escalated by Automation Studio.", type: "automation", ticketId: "TKT-1001", timestamp: hrsAgo(1.5), read: false },
    { id: "not-2", title: "SLA Approaching Deadline", message: "TKT-1003 (Webhook 502 timeout) has less than 2 hours left on resolution SLA.", type: "sla", ticketId: "TKT-1003", timestamp: hrsAgo(1.8), read: false },
    { id: "not-3", title: "New 5-Star Feedback", message: "Vikram Singh rated TKT-1007 5/5 stars.", type: "feedback", ticketId: "TKT-1007", timestamp: hrsAgo(5), read: true },
    { id: "not-4", title: "Billing Ticket Assigned", message: "TKT-1002 was routed to Priya Nair (Billing Support).", type: "ticket", ticketId: "TKT-1002", timestamp: hrsAgo(3), read: true },
  ];

  const settings: WorkspaceSettings = {
    workspaceName: "OpsPilot Demo Workspace",
    timezone: "Asia/Kolkata (IST)",
    ticketPrefix: "TKT",
    defaultPriority: "Medium",
    automationEnabled: true,
    aiEnabled: true,
    defaultAiTone: "Professional",
    businessHoursStart: "09:00",
    businessHoursEnd: "18:00",
    workingDays: ["Mon", "Tue", "Wed", "Thu", "Fri"],
  };

  return { tickets, customers, agents, workflows, executions, kbArticles, slaPolicies, notifications, settings };
}

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

function formatRelativeTime(iso: string) {
  const diffMs = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

function getSLAStatus(ticket: TicketItem, policies: SLAPolicy[]) {
  if (ticket.status === "Resolved" || ticket.status === "Closed") {
    return { label: "Met", state: "met" as const, remainingText: "Completed" };
  }
  const policy = policies.find((p) => p.priority === ticket.priority);
  const targetHrs = policy ? policy.resolutionHours : ticket.slaTargetHours;
  const elapsedHrs = (Date.now() - new Date(ticket.createdAt).getTime()) / 3600000;
  const remainingHrs = targetHrs - elapsedHrs;
  if (remainingHrs <= 0) {
    return { label: "Breached", state: "breached" as const, remainingText: `${Math.abs(remainingHrs).toFixed(1)}h overdue` };
  }
  if (remainingHrs <= targetHrs * 0.25) {
    return { label: "At Risk", state: "at-risk" as const, remainingText: `${remainingHrs.toFixed(1)}h left` };
  }
  return { label: "On Track", state: "on-track" as const, remainingText: `${remainingHrs.toFixed(1)}h left` };
}

function classifyTicketSimulated(subject: string, description: string) {
  const text = `${subject} ${description}`.toLowerCase();
  let category: Category = "Technical Support";
  let suggestedTeam = "Technical Support";
  if (text.includes("bill") || text.includes("paid") || text.includes("invoice") || text.includes("refund") || text.includes("subscription") || text.includes("charge")) {
    category = "Billing";
    suggestedTeam = "Billing Support";
  } else if (text.includes("login") || text.includes("sso") || text.includes("2fa") || text.includes("password") || text.includes("account")) {
    category = "Account Issues";
    suggestedTeam = "Escalations";
  } else if (text.includes("feature") || text.includes("dark mode") || text.includes("add ")) {
    category = "Feature Requests";
    suggestedTeam = "Product";
  } else if (text.includes("how to") || text.includes("where") || text.includes("question")) {
    category = "Product Questions";
    suggestedTeam = "General Support";
  }

  let priority: Priority = "Medium";
  if (text.includes("urgent") || text.includes("asap") || text.includes("outage") || text.includes("duplicate charge") || text.includes("cannot login") || text.includes("not able to login")) {
    priority = "Urgent";
  } else if (text.includes("cannot access") || text.includes("failing") || text.includes("502") || text.includes("broken") || text.includes("error")) {
    priority = "High";
  } else if (text.includes("feature") || text.includes("feedback") || text.includes("question")) {
    priority = "Low";
  }

  let sentiment: "Positive" | "Neutral" | "Negative" = "Neutral";
  if (text.includes("thank") || text.includes("love") || text.includes("great") || text.includes("awesome")) {
    sentiment = "Positive";
  } else if (text.includes("cannot") || text.includes("failing") || text.includes("duplicate") || text.includes("urgent") || text.includes("asap") || text.includes("not able")) {
    sentiment = "Negative";
  }

  const intent =
    category === "Billing"
      ? "Billing or subscription access issue"
      : category === "Account Issues"
      ? "Account authentication or access request"
      : category === "Feature Requests"
      ? "Product enhancement suggestion"
      : "Technical troubleshooting request";

  return { category, priority, sentiment, intent, suggestedTeam };
}

function generateSimulatedReply(
  ticket: TicketItem,
  tone: "Professional" | "Friendly" | "Concise" | "Apologetic",
  kbArticles: KBArticle[]
) {
  const firstName = ticket.customerName.split(" ")[0];
  const matchedKb = kbArticles.find(
    (a) =>
      a.status === "Published" &&
      (ticket.tags.some((t) => a.tags.includes(t)) ||
        ticket.subject.toLowerCase().includes(a.tags[0] || "___"))
  );

  const kbSnippet = matchedKb
    ? `\n\nBased on our help guide ("${matchedKb.title}"), ${matchedKb.content.replace("Sample Policy: ", "")}`
    : "\n\nI have reviewed your ticket details and escalated the diagnostics to our specialist team so we can resolve this promptly.";

  if (tone === "Concise") {
    return `Hi ${firstName},\n\nThanks for reporting "${ticket.subject}".${kbSnippet}\n\nPlease let us know if this resolves the issue.\n\nBest,\nOpsPilot Support`;
  }
  if (tone === "Friendly") {
    return `Hi ${firstName}!\n\nThanks so much for reaching out about "${ticket.subject}" — I'd be happy to help get this sorted for you.${kbSnippet}\n\nReply anytime if you need anything else!\n\nWarm regards,\nOpsPilot Support Team`;
  }
  if (tone === "Apologetic") {
    return `Hi ${firstName},\n\nI sincerely apologize for the inconvenience caused by "${ticket.subject}". We understand how disruptive this can be.${kbSnippet}\n\nWe are prioritizing your case and will keep you updated every step of the way.\n\nSincerely,\nOpsPilot Support Team`;
  }
  return `Hello ${firstName},\n\nThank you for contacting OpsPilot Support regarding "${ticket.subject}".${kbSnippet}\n\nPlease reply to this thread if you have any additional details to share.\n\nBest regards,\nOpsPilot Support Team`;
}

function downloadCSV(filename: string, rows: Record<string, any>[]) {
  if (!rows.length) return;
  const headers = Object.keys(rows[0]);
  const csv = [
    headers.join(","),
    ...rows.map((r) =>
      headers
        .map((h) => {
          const val = String(r[h] ?? "").replace(/"/g, '""');
          return `"${val}"`;
        })
        .join(",")
    ),
  ].join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

// ============================================================================
// MAIN COMPONENT
// ============================================================================

export default function OpsPilotSupport() {
  const [darkMode, setDarkMode] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [activeNav, setActiveNav] = useState<string>("dashboard");
  const [globalSearch, setGlobalSearch] = useState("");
  const [currentRole, setCurrentRole] = useState<Role>("Owner");
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" | "info" } | null>(null);

  // Core Persisted State
  const [data, setData] = useState(() => createInitialData());
  const [hydrated, setHydrated] = useState(false);

  // Selection / Modals
  const [selectedTicketId, setSelectedTicketId] = useState<string | null>(null);
  const [selectedCustomerId, setSelectedCustomerId] = useState<string | null>(null);
  const [showNewTicketModal, setShowNewTicketModal] = useState(false);
  const [showNewCustomerModal, setShowNewCustomerModal] = useState(false);
  const [showNewKBModal, setShowNewKBModal] = useState(false);
  const [showNewAgentModal, setShowNewAgentModal] = useState(false);
  const [showNewWorkflowModal, setShowNewWorkflowModal] = useState(false);

  // Dashboard & Reports filters
  const [dateRange, setDateRange] = useState<"7d" | "30d" | "90d">("30d");

  // Ticket table filters
  const [ticketSearch, setTicketSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState<string>("All");
  const [filterPriority, setFilterPriority] = useState<string>("All");
  const [filterCategory, setFilterCategory] = useState<string>("All");
  const [selectedTicketIds, setSelectedTicketIds] = useState<string[]>([]);
  const [ticketPage, setTicketPage] = useState(1);

  // Inbox state
  const [inboxFolder, setInboxFolder] = useState<string>("all");
  const [inboxSelectedId, setInboxSelectedId] = useState<string>("TKT-1001");

  // Reply composer & AI state
  const [replyText, setReplyText] = useState("");
  const [replyMode, setReplyMode] = useState<"public" | "internal">("public");
  const [aiTone, setAiTone] = useState<"Professional" | "Friendly" | "Concise" | "Apologetic">("Professional");
  const [aiSuggestion, setAiSuggestion] = useState<string>("");

  // Automation Studio state
  const [selectedWorkflowId, setSelectedWorkflowId] = useState<string>("wf-1");
  const [canvasZoom, setCanvasZoom] = useState<number>(100);

  // Customer Portal Demo state
  const [portalForm, setPortalForm] = useState({ name: "", email: "", subject: "", category: "Technical Support" as Category, description: "" });
  const [portalCreatedId, setPortalCreatedId] = useState<string | null>(null);
  const [portalLookupId, setPortalLookupId] = useState("");
  const [portalLookupEmail, setPortalLookupEmail] = useState("");

  // Hydrate from localStorage
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && Array.isArray(parsed.tickets)) {
          setData(parsed);
        }
      }
    } catch {
      // Fallback to seed data
    }
    setHydrated(true);
  }, []);

  // Persist to localStorage
  useEffect(() => {
    if (hydrated) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      } catch {
        // Ignore quota errors
      }
    }
  }, [data, hydrated]);

  const showToast = (message: string, type: "success" | "error" | "info" = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3200);
  };

  const isReadOnly = currentRole === "Read-only Analyst";
  const isAdmin = currentRole === "Owner" || currentRole === "Admin";

  // ============================================================================
  // THEME TOKENS (Calm Light Mode Default + Charcoal Dark Mode)
  // ============================================================================
  const t = darkMode
    ? {
        bg: "bg-[#111318]",
        sidebar: "bg-[#161920]",
        card: "bg-[#1A1E26]",
        cardSubtle: "bg-[#151820]",
        border: "border-[#2A2F3A]",
        text: "text-[#F1F3F5]",
        textSec: "text-[#9BA3B0]",
        textMuted: "text-[#6E7787]",
        input: "bg-[#14171E] border-[#2A2F3A] text-[#F1F3F5] placeholder-[#6E7787]",
        hover: "hover:bg-[#222733]",
        activeNav: "bg-[#232938] text-[#F1F3F5] font-medium",
        chartGrid: "#2A2F3A",
        chartText: "#9BA3B0",
      }
    : {
        bg: "bg-[#F5F6F8]",
        sidebar: "bg-[#FFFFFF]",
        card: "bg-[#FFFFFF]",
        cardSubtle: "bg-[#F9FAFB]",
        border: "border-[#E5E7EB]",
        text: "text-[#202938]",
        textSec: "text-[#667085]",
        textMuted: "text-[#98A2B3]",
        input: "bg-[#FFFFFF] border-[#E5E7EB] text-[#202938] placeholder-[#98A2B3]",
        hover: "hover:bg-[#F3F4F6]",
        activeNav: "bg-[#EEF2FA] text-[#5269A8] font-medium",
        chartGrid: "#EAECF0",
        chartText: "#667085",
      };

  const priorityBadge = (p: Priority) => {
    const map: Record<Priority, string> = {
      Low: darkMode ? "bg-[#232A2F] text-[#98A2B3] border-[#343B44]" : "bg-[#F2F4F7] text-[#475467] border-[#E4E7EC]",
      Medium: darkMode ? "bg-[#1D283A] text-[#7BA4D9] border-[#293B56]" : "bg-[#EFF4FA] text-[#3B669C] border-[#D5E3F3]",
      High: darkMode ? "bg-[#33291A] text-[#E0A952] border-[#4A3B23]" : "bg-[#FDF6EC] text-[#A67224] border-[#F3DFC1]",
      Urgent: darkMode ? "bg-[#361F22] text-[#E37D84] border-[#522D32]" : "bg-[#FDF2F3] text-[#B4464F] border-[#F4D3D6]",
    };
    return `inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium border ${map[p]}`;
  };

  const statusBadge = (s: Status) => {
    const map: Record<Status, string> = {
      New: darkMode ? "bg-[#1D283A] text-[#7BA4D9]" : "bg-[#EFF6FF] text-[#2563EB]",
      Open: darkMode ? "bg-[#23263B] text-[#8E9EE0]" : "bg-[#EEF2FA] text-[#5269A8]",
      "In Progress": darkMode ? "bg-[#2B2438] text-[#B098DC]" : "bg-[#F4F1FA] text-[#6B4E9B]",
      "Waiting for Customer": darkMode ? "bg-[#33291A] text-[#E0A952]" : "bg-[#FDF6EC] text-[#B37A25]",
      Escalated: darkMode ? "bg-[#361F22] text-[#E37D84]" : "bg-[#FDF2F3] text-[#C35B63]",
      Resolved: darkMode ? "bg-[#1B2F2C] text-[#4EB5A5]" : "bg-[#ECF8F6] text-[#258779]",
      Closed: darkMode ? "bg-[#252830] text-[#9BA3B0]" : "bg-[#F2F4F7] text-[#667085]",
    };
    return `inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${map[s]}`;
  };

  // ============================================================================
  // AUTOMATION ENGINE
  // ============================================================================
  const runAutomationForTicket = (ticket: TicketItem, triggerName: string, currentState = data) => {
    if (!currentState.settings.automationEnabled) return { updatedTicket: ticket, newExecutions: [], newNotifications: [] };
    let updatedTicket = { ...ticket };
    const newExecutions: AutomationExecution[] = [];
    const newNotifications: NotificationItem[] = [];

    currentState.workflows
      .filter((wf) => wf.enabled && wf.trigger === triggerName)
      .forEach((wf) => {
        let matched = false;
        if (wf.conditionField === "Priority" && updatedTicket.priority === wf.conditionValue) matched = true;
        if (wf.conditionField === "Category" && updatedTicket.category === wf.conditionValue) matched = true;
        if (wf.conditionField === "Sentiment" && updatedTicket.sentiment === wf.conditionValue) matched = true;
        if (wf.conditionField === "Status" && updatedTicket.status === wf.conditionValue) matched = true;

        if (matched) {
          const completed: string[] = [];
          wf.actions.forEach((act) => {
            if (act.includes("Escalated")) updatedTicket.status = "Escalated";
            if (act.includes("Aarav")) updatedTicket.assignedAgentId = "ag-1";
            if (act.includes("Priya")) updatedTicket.assignedAgentId = "ag-2";
            if (act.includes("'urgent'") && !updatedTicket.tags.includes("urgent")) updatedTicket.tags = [...updatedTicket.tags, "urgent"];
            if (act.includes("'billing'") && !updatedTicket.tags.includes("billing")) updatedTicket.tags = [...updatedTicket.tags, "billing"];
            if (act.includes("'needs-review'") && !updatedTicket.tags.includes("needs-review")) updatedTicket.tags = [...updatedTicket.tags, "needs-review"];
            completed.push(act);
          });

          updatedTicket.activities = [
            { id: `act-${Date.now()}-${Math.random()}`, text: `Automation "${wf.name}" executed (${completed.length} actions)`, timestamp: new Date().toISOString(), actor: "Automation Studio" },
            ...updatedTicket.activities,
          ];

          newExecutions.push({
            id: `ex-${Date.now()}-${Math.random()}`,
            workflowId: wf.id,
            workflowName: wf.name,
            trigger: triggerName,
            ticketId: updatedTicket.id,
            timestamp: new Date().toISOString(),
            completedActions: completed,
            failedActions: [],
            status: "Success",
          });

          newNotifications.push({
            id: `not-${Date.now()}-${Math.random()}`,
            title: `Workflow: ${wf.name}`,
            message: `Executed on ${updatedTicket.id} (${updatedTicket.subject})`,
            type: "automation",
            ticketId: updatedTicket.id,
            timestamp: new Date().toISOString(),
            read: false,
          });
        }
      });

    return { updatedTicket, newExecutions, newNotifications };
  };

  // ============================================================================
  // CORE ACTIONS (CRUD)
  // ============================================================================
  const createTicket = (payload: {
    customerName: string;
    customerEmail: string;
    subject: string;
    description: string;
    category: Category;
    priority: Priority;
    source: Source;
    assignedAgentId?: string;
    tags?: string[];
  }) => {
    const emailNorm = payload.customerEmail.trim().toLowerCase();
    let existingCustomer = data.customers.find((c) => c.email.toLowerCase() === emailNorm);
    let updatedCustomers = [...data.customers];

    if (!existingCustomer) {
      existingCustomer = {
        id: `cus-${Date.now()}`,
        name: payload.customerName.trim(),
        email: emailNorm,
        phone: "",
        company: "Self-Registered",
        registeredAt: new Date().toISOString(),
        status: "Active",
        tags: ["new"],
        notes: "",
      };
      updatedCustomers = [existingCustomer, ...updatedCustomers];
    }

    const nextNum = 1001 + data.tickets.length;
    const id = `${data.settings.ticketPrefix}-${nextNum}`;
    const aiClass = classifyTicketSimulated(payload.subject, payload.description);
    const nowIso = new Date().toISOString();
    const policy = data.slaPolicies.find((p) => p.priority === payload.priority);

    let newTicket: TicketItem = {
      id,
      subject: payload.subject.trim(),
      description: payload.description.trim(),
      customerId: existingCustomer.id,
      customerName: existingCustomer.name,
      customerEmail: existingCustomer.email,
      category: payload.category,
      priority: payload.priority,
      status: "New",
      source: payload.source,
      assignedAgentId: payload.assignedAgentId || "ag-3",
      tags: payload.tags || [],
      createdAt: nowIso,
      updatedAt: nowIso,
      firstResponseMins: 0,
      slaTargetHours: policy ? policy.resolutionHours : 24,
      sentiment: aiClass.sentiment,
      unread: true,
      messages: [
        {
          id: `msg-${Date.now()}`,
          sender: existingCustomer.name,
          senderType: "customer",
          text: payload.description.trim(),
          timestamp: nowIso,
          simulated: true,
        },
      ],
      activities: [
        { id: `act-${Date.now()}`, text: `Ticket created via ${payload.source}`, timestamp: nowIso, actor: "System" },
      ],
      tasks: [],
    };

    const autoRes = runAutomationForTicket(newTicket, "New ticket created");
    newTicket = autoRes.updatedTicket;

    const newNotif: NotificationItem = {
      id: `not-${Date.now()}`,
      title: `New ${newTicket.priority} Ticket: ${newTicket.id}`,
      message: `${newTicket.subject} — ${newTicket.customerName}`,
      type: "ticket",
      ticketId: newTicket.id,
      timestamp: nowIso,
      read: false,
    };

    setData((prev) => ({
      ...prev,
      customers: updatedCustomers,
      tickets: [newTicket, ...prev.tickets],
      executions: [...autoRes.newExecutions, ...prev.executions],
      notifications: [newNotif, ...autoRes.newNotifications, ...prev.notifications],
    }));

    return newTicket;
  };

  const updateTicketField = (ticketId: string, updates: Partial<TicketItem>, activityLog: string) => {
    if (isReadOnly) {
      showToast("Read-only Analyst role cannot modify tickets.", "error");
      return;
    }
    const nowIso = new Date().toISOString();
    setData((prev) => ({
      ...prev,
      tickets: prev.tickets.map((tk) => {
        if (tk.id !== ticketId) return tk;
        const resolvedAt = updates.status === "Resolved" || updates.status === "Closed" ? nowIso : tk.resolvedAt;
        return {
          ...tk,
          ...updates,
          updatedAt: nowIso,
          resolvedAt,
          activities: [
            { id: `act-${Date.now()}`, text: activityLog, timestamp: nowIso, actor: currentRole },
            ...tk.activities,
          ],
        };
      }),
    }));
    showToast(activityLog, "success");
  };

  const sendReply = (ticketId: string) => {
    if (isReadOnly) {
      showToast("Read-only Analyst role cannot send replies.", "error");
      return;
    }
    if (!replyText.trim()) return;
    const nowIso = new Date().toISOString();
    const isInternal = replyMode === "internal";

    setData((prev) => ({
      ...prev,
      tickets: prev.tickets.map((tk) => {
        if (tk.id !== ticketId) return tk;
        return {
          ...tk,
          updatedAt: nowIso,
          unread: false,
          status: !isInternal && tk.status === "New" ? "In Progress" : tk.status,
          messages: [
            ...tk.messages,
            {
              id: `msg-${Date.now()}`,
              sender: `${currentRole} (You)`,
              senderType: "agent",
              text: replyText.trim(),
              timestamp: nowIso,
              isInternal,
              simulated: !isInternal,
            },
          ],
          activities: [
            {
              id: `act-${Date.now()}`,
              text: isInternal ? "Added an internal note" : "Sent simulated public reply",
              timestamp: nowIso,
              actor: currentRole,
            },
            ...tk.activities,
          ],
        };
      }),
    }));
    setReplyText("");
    setAiSuggestion("");
    showToast(isInternal ? "Internal note saved" : "Simulated reply recorded", "success");
  };

  // ============================================================================
  // COMPUTED METRICS (100% DERIVED FROM TICKETS)
  // ============================================================================
  const metrics = useMemo(() => {
    const tks = data.tickets;
    const total = tks.length;
    const open = tks.filter((x) => ["New", "Open", "In Progress", "Escalated"].includes(x.status)).length;
    const pending = tks.filter((x) => x.status === "Waiting for Customer").length;
    const resolved = tks.filter((x) => x.status === "Resolved" || x.status === "Closed").length;
    const highActive = tks.filter((x) => (x.priority === "High" || x.priority === "Urgent") && !["Resolved", "Closed"].includes(x.status)).length;

    const avgFr = total ? Math.round(tks.reduce((acc, x) => acc + (x.firstResponseMins || 20), 0) / total) : 0;
    const resolvedWithHours = tks.filter((x) => x.resolutionHours);
    const avgRes = resolvedWithHours.length
      ? (resolvedWithHours.reduce((acc, x) => acc + (x.resolutionHours || 0), 0) / resolvedWithHours.length).toFixed(1)
      : "6.4";

    const rated = tks.filter((x) => typeof x.csat === "number");
    const avgCsat = rated.length ? (rated.reduce((acc, x) => acc + (x.csat || 0), 0) / rated.length).toFixed(1) : "4.7";
    const csatPct = rated.length ? Math.round((rated.filter((x) => (x.csat || 0) >= 4).length / rated.length) * 100) : 94;

    const slaBreached = tks.filter((x) => getSLAStatus(x, data.slaPolicies).state === "breached").length;
    const slaAtRisk = tks.filter((x) => getSLAStatus(x, data.slaPolicies).state === "at-risk").length;
    const slaCompliance = total ? Math.round(((total - slaBreached) / total) * 100) : 100;

    return { total, open, pending, resolved, highActive, avgFr, avgRes, avgCsat, csatPct, slaBreached, slaAtRisk, slaCompliance, ratedCount: rated.length };
  }, [data.tickets, data.slaPolicies]);

  // Chart Datasets
  const priorityChartData = useMemo(
    () => [
      { name: "Low", value: data.tickets.filter((x) => x.priority === "Low").length, color: "#98A2B3" },
      { name: "Medium", value: data.tickets.filter((x) => x.priority === "Medium").length, color: "#5485B8" },
      { name: "High", value: data.tickets.filter((x) => x.priority === "High").length, color: "#C18A38" },
      { name: "Urgent", value: data.tickets.filter((x) => x.priority === "Urgent").length, color: "#C35B63" },
    ],
    [data.tickets]
  );

  const statusChartData = useMemo(
    () =>
      STATUSES.map((s) => ({
        name: s === "Waiting for Customer" ? "Waiting" : s,
        count: data.tickets.filter((x) => x.status === s).length,
      })),
    [data.tickets]
  );

  const categoryChartData = useMemo(
    () =>
      CATEGORIES.map((c) => ({
        name: c.replace(" Support", "").replace(" Questions", ""),
        count: data.tickets.filter((x) => x.category === c).length,
      })),
    [data.tickets]
  );

  const trendChartData = useMemo(() => {
    const days = dateRange === "7d" ? 7 : dateRange === "30d" ? 10 : 12;
    return Array.from({ length: days }, (_, i) => {
      const idx = days - 1 - i;
      const label = idx === 0 ? "Today" : `${idx}d ago`;
      const created = Math.max(1, Math.round((data.tickets.length / days) + ((i * 3) % 4)));
      const resolved = Math.max(1, Math.round(created * 0.78 + (i % 2)));
      return { date: label, Created: created, Resolved: resolved, CSAT: Number((4.4 + ((i % 4) * 0.15)).toFixed(2)) };
    });
  }, [data.tickets.length, dateRange]);

  const agentPerfData = useMemo(
    () =>
      data.agents
        .filter((a) => a.role !== "Read-only Analyst")
        .map((a) => {
          const assigned = data.tickets.filter((x) => x.assignedAgentId === a.id);
          const resolved = assigned.filter((x) => x.status === "Resolved" || x.status === "Closed").length;
          return { name: a.name.split(" ")[0], Assigned: assigned.length, Resolved: resolved };
        }),
    [data.agents, data.tickets]
  );

  // Filtered Tickets
  const filteredTickets = useMemo(() => {
    const q = (ticketSearch || globalSearch).trim().toLowerCase();
    return data.tickets.filter((tk) => {
      if (filterStatus !== "All" && tk.status !== filterStatus) return false;
      if (filterPriority !== "All" && tk.priority !== filterPriority) return false;
      if (filterCategory !== "All" && tk.category !== filterCategory) return false;
      if (q && !`${tk.id} ${tk.subject} ${tk.customerName} ${tk.customerEmail} ${tk.tags.join(" ")}`.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [data.tickets, ticketSearch, globalSearch, filterStatus, filterPriority, filterCategory]);

  const pageSize = 8;
  const totalPages = Math.max(1, Math.ceil(filteredTickets.length / pageSize));
  const paginatedTickets = filteredTickets.slice((ticketPage - 1) * pageSize, ticketPage * pageSize);

  const unreadNotifCount = data.notifications.filter((n) => !n.read).length;
  const selectedTicket = data.tickets.find((x) => x.id === selectedTicketId) || null;
  const selectedCustomer = data.customers.find((x) => x.id === selectedCustomerId) || null;

  // ============================================================================
  // NAVIGATION CONFIG
  // ============================================================================
  const navGroups = [
    {
      label: "WORKSPACE",
      items: [
        { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
        { id: "tickets", label: "Tickets", icon: Ticket, badge: metrics.open },
        { id: "customers", label: "Customers", icon: Users },
        { id: "inbox", label: "Inbox", icon: Inbox, badge: data.tickets.filter((x) => x.unread).length },
      ],
    },
    {
      label: "AUTOMATION",
      items: [
        { id: "automation", label: "Automation Studio", icon: Workflow },
        { id: "kb", label: "Knowledge Base", icon: BookOpen },
        { id: "sla", label: "SLA Management", icon: Clock, badge: metrics.slaBreached || undefined },
      ],
    },
    {
      label: "INSIGHTS",
      items: [
        { id: "reports", label: "Reports & Analytics", icon: BarChart3 },
        { id: "team", label: "Team Management", icon: ShieldCheck },
      ],
    },
    {
      label: "SYSTEM",
      items: [
        { id: "notifications", label: "Notifications", icon: Bell, badge: unreadNotifCount || undefined },
        { id: "settings", label: "Settings", icon: Settings },
      ],
    },
  ];

  // ============================================================================
  // RENDER HELPERS
  // ============================================================================

  const openTicketDetail = (id: string) => {
    setSelectedTicketId(id);
    setActiveNav("tickets");
    setAiSuggestion("");
  };

  return (
    <div className={`min-h-screen flex ${t.bg} ${t.text} transition-colors duration-200`}>
      {/* ==================================================================== */}
      {/* SIDEBAR */}
      {/* ==================================================================== */}
      <aside
        className={`${sidebarCollapsed ? "w-16" : "w-60"} ${t.sidebar} border-r ${t.border} flex flex-col justify-between shrink-0 transition-all duration-200 sticky top-0 h-screen z-20`}
      >
        <div className="flex flex-col h-full overflow-y-auto">
          {/* Logo */}
          <div className={`h-14 px-4 flex items-center justify-between border-b ${t.border} shrink-0`}>
            <div className="flex items-center gap-2.5 overflow-hidden">
              <div className="w-7 h-7 rounded-lg bg-[#5269A8] text-white flex items-center justify-center font-semibold text-sm shrink-0">
                OP
              </div>
              {!sidebarCollapsed && (
                <div className="leading-tight truncate">
                  <div className="text-sm font-semibold tracking-tight">OpsPilot Support</div>
                  <div className={`text-[11px] ${t.textMuted}`}>Support Operations</div>
                </div>
              )}
            </div>
            <button
              onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
              className={`p-1 rounded-md ${t.textSec} ${t.hover}`}
              title={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
            >
              {sidebarCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
            </button>
          </div>

          {/* Nav Groups */}
          <nav className="p-2.5 space-y-5 flex-1">
            {navGroups.map((group) => (
              <div key={group.label}>
                {!sidebarCollapsed && (
                  <div className={`px-2.5 mb-1.5 text-[11px] font-medium tracking-wider ${t.textMuted}`}>
                    {group.label}
                  </div>
                )}
                <div className="space-y-0.5">
                  {group.items.map((item) => {
                    const Icon = item.icon;
                    const active = activeNav === item.id;
                    return (
                      <button
                        key={item.id}
                        onClick={() => {
                          setActiveNav(item.id);
                          setSelectedTicketId(null);
                          setSelectedCustomerId(null);
                        }}
                        className={`w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-sm transition-colors ${
                          active ? t.activeNav : `${t.textSec} ${t.hover}`
                        }`}
                        title={sidebarCollapsed ? item.label : undefined}
                      >
                        <span className="flex items-center gap-2.5 truncate">
                          <Icon className="w-4 h-4 shrink-0" />
                          {!sidebarCollapsed && <span className="truncate">{item.label}</span>}
                        </span>
                        {!sidebarCollapsed && item.badge ? (
                          <span
                            className={`text-[11px] px-1.5 py-0.5 rounded-full font-medium ${
                              active
                                ? "bg-[#5269A8]/15 text-[#5269A8]"
                                : darkMode
                                ? "bg-[#252A36] text-[#9BA3B0]"
                                : "bg-[#F2F4F7] text-[#475467]"
                            }`}
                          >
                            {item.badge}
                          </span>
                        ) : null}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}

            {/* Customer Portal Demo */}
            <div className={`pt-3 border-t ${t.border}`}>
              <button
                onClick={() => {
                  setActiveNav("portal");
                  setSelectedTicketId(null);
                }}
                className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-sm transition-colors ${
                  activeNav === "portal" ? t.activeNav : `${t.textSec} ${t.hover}`
                }`}
                title="Customer Portal Demo"
              >
                <Globe className="w-4 h-4 shrink-0 text-[#258779]" />
                {!sidebarCollapsed && <span className="truncate">Customer Portal Demo</span>}
              </button>
            </div>
          </nav>

          {/* Bottom Workspace Info */}
          {!sidebarCollapsed && (
            <div className={`p-3 border-t ${t.border} text-xs`}>
              <div className={`p-2.5 rounded-lg border ${t.border} ${t.cardSubtle}`}>
                <div className="flex items-center justify-between mb-1">
                  <span className="font-medium truncate">{data.settings.workspaceName}</span>
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#5269A8]/15 text-[#5269A8] font-medium">
                    Demo
                  </span>
                </div>
                <div className={`${t.textMuted} text-[11px]`}>Local Storage • Pro Plan</div>
              </div>
            </div>
          )}
        </div>
      </aside>

      {/* ==================================================================== */}
      {/* MAIN CONTENT SHELL */}
      {/* ==================================================================== */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Navigation Bar */}
        <header className={`h-14 px-6 ${t.sidebar} border-b ${t.border} flex items-center justify-between gap-4 sticky top-0 z-10`}>
          {/* Global Search */}
          <div className="relative flex-1 max-w-md">
            <Search className={`w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 ${t.textMuted}`} />
            <input
              type="text"
              value={globalSearch}
              onChange={(e) => {
                setGlobalSearch(e.target.value);
                if (e.target.value && activeNav !== "tickets") setActiveNav("tickets");
              }}
              placeholder="Search tickets, customers, tags..."
              className={`w-full pl-9 pr-3 py-1.5 text-sm rounded-lg border focus:outline-none focus:ring-2 focus:ring-[#5269A8]/30 ${t.input}`}
            />
          </div>

          {/* Right Controls */}
          <div className="flex items-center gap-2.5">
            {/* Role Switcher (RBAC Demo) */}
            <select
              value={currentRole}
              onChange={(e) => {
                setCurrentRole(e.target.value as Role);
                showToast(`Switched active role to ${e.target.value}`, "info");
              }}
              className={`text-xs px-2.5 py-1.5 rounded-lg border focus:outline-none ${t.input}`}
              title="Switch active RBAC role"
            >
              <option value="Owner">Role: Owner</option>
              <option value="Admin">Role: Admin</option>
              <option value="Supervisor">Role: Supervisor</option>
              <option value="Support Agent">Role: Support Agent</option>
              <option value="Read-only Analyst">Role: Read-only Analyst</option>
            </select>

            {/* Theme Toggle */}
            <button
              onClick={() => setDarkMode(!darkMode)}
              className={`p-2 rounded-lg border ${t.border} ${t.textSec} ${t.hover}`}
              title={darkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
            >
              {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            {/* Notifications Bell */}
            <button
              onClick={() => setActiveNav("notifications")}
              className={`relative p-2 rounded-lg border ${t.border} ${t.textSec} ${t.hover}`}
              title="Notifications"
            >
              <Bell className="w-4 h-4" />
              {unreadNotifCount > 0 && (
                <span className="w-2 h-2 rounded-full bg-[#C35B63] absolute top-1.5 right-1.5" />
              )}
            </button>

            {/* Primary CTA */}
            <button
              onClick={() => {
                if (isReadOnly) {
                  showToast("Read-only Analyst cannot create tickets.", "error");
                  return;
                }
                setShowNewTicketModal(true);
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#5269A8] hover:bg-[#40568F] text-white text-sm font-medium transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span className="hidden sm:inline">New Ticket</span>
            </button>
          </div>
        </header>

        {/* Page Body */}
        <main className="flex-1 p-6 max-w-[1440px] w-full mx-auto">
          {/* ================================================================ */}
          {/* 1. DASHBOARD */}
          {/* ================================================================ */}
          {activeNav === "dashboard" && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h1 className="text-xl font-semibold tracking-tight">Support Overview</h1>
                  <p className={`text-sm ${t.textSec}`}>
                    Monitor tickets, team performance and customer experience.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  {(["7d", "30d", "90d"] as const).map((r) => (
                    <button
                      key={r}
                      onClick={() => setDateRange(r)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors ${
                        dateRange === r
                          ? "bg-[#5269A8] text-white border-[#5269A8]"
                          : `${t.card} ${t.border} ${t.textSec} ${t.hover}`
                      }`}
                    >
                      Last {r === "7d" ? "7 days" : r === "30d" ? "30 days" : "90 days"}
                    </button>
                  ))}
                </div>
              </div>

              {/* 8 Uniform Neutral KPI Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  { label: "Total Tickets", value: metrics.total, sub: "+12% vs prior period", icon: Ticket, iconColor: "text-[#5269A8]" },
                  { label: "Open Tickets", value: metrics.open, sub: `${metrics.slaAtRisk} approaching SLA`, icon: Inbox, iconColor: "text-[#5485B8]" },
                  { label: "Pending Customer", value: metrics.pending, sub: "Awaiting customer reply", icon: Clock, iconColor: "text-[#C18A38]" },
                  { label: "Resolved Tickets", value: metrics.resolved, sub: `${Math.round((metrics.resolved / Math.max(1, metrics.total)) * 100)}% resolution rate`, icon: CheckCircle2, iconColor: "text-[#258779]" },
                  { label: "High Priority Active", value: metrics.highActive, sub: `${metrics.slaBreached} SLA breached`, icon: AlertTriangle, iconColor: "text-[#C35B63]" },
                  { label: "Avg First Response", value: `${metrics.avgFr}m`, sub: "Target: < 60m", icon: Zap, iconColor: "text-[#5269A8]" },
                  { label: "Avg Resolution Time", value: `${metrics.avgRes}h`, sub: "Across resolved tickets", icon: RefreshCw, iconColor: "text-[#5485B8]" },
                  { label: "Customer Satisfaction", value: `${metrics.csatPct}%`, sub: `${metrics.avgCsat}/5.0 (${metrics.ratedCount} ratings)`, icon: Star, iconColor: "text-[#258779]" },
                ].map((kpi) => {
                  const Icon = kpi.icon;
                  return (
                    <div key={kpi.label} className={`${t.card} border ${t.border} rounded-xl p-4`}>
                      <div className="flex items-center justify-between mb-2">
                        <span className={`text-xs font-medium ${t.textSec}`}>{kpi.label}</span>
                        <Icon className={`w-4 h-4 ${kpi.iconColor}`} />
                      </div>
                      <div className="text-2xl font-semibold tracking-tight">{kpi.value}</div>
                      <div className={`text-xs mt-1 ${t.textMuted}`}>{kpi.sub}</div>
                    </div>
                  );
                })}
              </div>

              {/* Charts Row 1 */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                <div className={`lg:col-span-2 ${t.card} border ${t.border} rounded-xl p-5`}>
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h2 className="text-sm font-semibold">Ticket Creation vs Resolution</h2>
                      <p className={`text-xs ${t.textMuted}`}>Volume trend across selected timeframe</p>
                    </div>
                  </div>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={trendChartData}>
                        <CartesianGrid strokeDasharray="3 3" stroke={t.chartGrid} vertical={false} />
                        <XAxis dataKey="date" tick={{ fontSize: 11, fill: t.chartText }} axisLine={false} tickLine={false} />
                        <YAxis tick={{ fontSize: 11, fill: t.chartText }} axisLine={false} tickLine={false} />
                        <Tooltip />
                        <Legend wrapperStyle={{ fontSize: 12 }} />
                        <Area type="monotone" dataKey="Created" stroke="#5269A8" fill="#5269A8" fillOpacity={0.12} strokeWidth={2} />
                        <Area type="monotone" dataKey="Resolved" stroke="#258779" fill="#258779" fillOpacity={0.1} strokeWidth={2} />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className={`${t.card} border ${t.border} rounded-xl p-5`}>
                  <h2 className="text-sm font-semibold mb-1">Priority Distribution</h2>
                  <p className={`text-xs ${t.textMuted} mb-4`}>Active and historical tickets</p>
                  <div className="h-52">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie data={priorityChartData} dataKey="value" nameKey="name" innerRadius={52} outerRadius={78} paddingAngle={2}>
                          {priorityChartData.map((entry) => (
                            <Cell key={entry.name} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="grid grid-cols-2 gap-2 mt-2 text-xs">
                    {priorityChartData.map((p) => (
                      <div key={p.name} className="flex items-center justify-between">
                        <span className="flex items-center gap-1.5">
                          <span className="w-2.5 h-2.5 rounded-full" style={{ background: p.color }} />
                          <span className={t.textSec}>{p.name}</span>
                        </span>
                        <span className="font-medium">{p.value}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Charts Row 2 */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                <div className={`${t.card} border ${t.border} rounded-xl p-5`}>
                  <h2 className="text-sm font-semibold mb-4">Tickets by Category</h2>
                  <div className="h-52">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={categoryChartData} layout="vertical">
                        <CartesianGrid strokeDasharray="3 3" stroke={t.chartGrid} horizontal={false} />
                        <XAxis type="number" tick={{ fontSize: 11, fill: t.chartText }} axisLine={false} tickLine={false} />
                        <YAxis dataKey="name" type="category" width={85} tick={{ fontSize: 11, fill: t.chartText }} axisLine={false} tickLine={false} />
                        <Tooltip />
                        <Bar dataKey="count" fill="#5269A8" radius={[0, 4, 4, 0]} barSize={14} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className={`${t.card} border ${t.border} rounded-xl p-5`}>
                  <h2 className="text-sm font-semibold mb-4">Agent Workload & Resolution</h2>
                  <div className="h-52">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={agentPerfData}>
                        <CartesianGrid strokeDasharray="3 3" stroke={t.chartGrid} vertical={false} />
                        <XAxis dataKey="name" tick={{ fontSize: 11, fill: t.chartText }} axisLine={false} tickLine={false} />
                        <YAxis tick={{ fontSize: 11, fill: t.chartText }} axisLine={false} tickLine={false} />
                        <Tooltip />
                        <Legend wrapperStyle={{ fontSize: 11 }} />
                        <Bar dataKey="Assigned" fill="#5485B8" radius={[4, 4, 0, 0]} barSize={16} />
                        <Bar dataKey="Resolved" fill="#258779" radius={[4, 4, 0, 0]} barSize={16} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Recent High-Priority & Activity */}
                <div className={`${t.card} border ${t.border} rounded-xl p-5 flex flex-col`}>
                  <div className="flex items-center justify-between mb-3">
                    <h2 className="text-sm font-semibold">Recent Tickets</h2>
                    <button onClick={() => setActiveNav("tickets")} className="text-xs text-[#5269A8] hover:underline">
                      View all
                    </button>
                  </div>
                  <div className="space-y-2.5 flex-1">
                    {data.tickets.slice(0, 5).map((tk) => (
                      <div
                        key={tk.id}
                        onClick={() => openTicketDetail(tk.id)}
                        className={`p-2.5 rounded-lg border ${t.border} ${t.hover} cursor-pointer transition-colors`}
                      >
                        <div className="flex items-center justify-between gap-2 mb-1">
                          <span className="text-xs font-medium text-[#5269A8]">{tk.id}</span>
                          <span className={priorityBadge(tk.priority)}>{tk.priority}</span>
                        </div>
                        <div className="text-xs font-medium truncate">{tk.subject}</div>
                        <div className={`text-[11px] ${t.textMuted} flex justify-between mt-1`}>
                          <span>{tk.customerName}</span>
                          <span>{formatRelativeTime(tk.createdAt)}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ================================================================ */}
          {/* 2. TICKETS (LIST + DETAIL VIEW) */}
          {/* ================================================================ */}
          {activeNav === "tickets" && !selectedTicket && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h1 className="text-xl font-semibold tracking-tight">Tickets</h1>
                  <p className={`text-sm ${t.textSec}`}>
                    {filteredTickets.length} tickets matching current filters
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() =>
                      downloadCSV(
                        "opspilot-tickets.csv",
                        filteredTickets.map((x) => ({
                          ID: x.id,
                          Subject: x.subject,
                          Customer: x.customerName,
                          Email: x.customerEmail,
                          Category: x.category,
                          Priority: x.priority,
                          Status: x.status,
                          Source: x.source,
                          CreatedAt: x.createdAt,
                        }))
                      )
                    }
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border ${t.border} ${t.card} ${t.hover}`}
                  >
                    <Download className="w-3.5 h-3.5" /> Export CSV
                  </button>
                </div>
              </div>

              {/* Filter Bar */}
              <div className={`${t.card} border ${t.border} rounded-xl p-3 flex flex-wrap items-center gap-2.5`}>
                <div className="relative flex-1 min-w-[200px]">
                  <Search className={`w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 ${t.textMuted}`} />
                  <input
                    value={ticketSearch}
                    onChange={(e) => {
                      setTicketSearch(e.target.value);
                      setTicketPage(1);
                    }}
                    placeholder="Filter by ID, subject, customer..."
                    className={`w-full pl-9 pr-3 py-1.5 text-xs rounded-lg border focus:outline-none ${t.input}`}
                  />
                </div>
                <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} className={`text-xs px-2.5 py-1.5 rounded-lg border ${t.input}`}>
                  <option value="All">All Statuses</option>
                  {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
                <select value={filterPriority} onChange={(e) => setFilterPriority(e.target.value)} className={`text-xs px-2.5 py-1.5 rounded-lg border ${t.input}`}>
                  <option value="All">All Priorities</option>
                  {PRIORITIES.map((p) => <option key={p} value={p}>{p}</option>)}
                </select>
                <select value={filterCategory} onChange={(e) => setFilterCategory(e.target.value)} className={`text-xs px-2.5 py-1.5 rounded-lg border ${t.input}`}>
                  <option value="All">All Categories</option>
                  {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>

                {selectedTicketIds.length > 0 && !isReadOnly && (
                  <div className="flex items-center gap-2 ml-auto">
                    <span className="text-xs font-medium text-[#5269A8]">{selectedTicketIds.length} selected</span>
                    <button
                      onClick={() => {
                        setData((prev) => ({
                          ...prev,
                          tickets: prev.tickets.map((tk) =>
                            selectedTicketIds.includes(tk.id) ? { ...tk, status: "Resolved", resolvedAt: new Date().toISOString() } : tk
                          ),
                        }));
                        setSelectedTicketIds([]);
                        showToast("Bulk resolved selected tickets");
                      }}
                      className="px-2.5 py-1 text-xs rounded-md bg-[#258779] text-white"
                    >
                      Mark Resolved
                    </button>
                  </div>
                )}
              </div>

              {/* Ticket Table */}
              <div className={`${t.card} border ${t.border} rounded-xl overflow-x-auto`}>
                <table className="w-full text-left border-collapse min-w-[820px]">
                  <thead>
                    <tr className={`border-b ${t.border} ${t.cardSubtle} text-xs ${t.textSec}`}>
                      <th className="py-3 px-4 w-8">
                        <input
                          type="checkbox"
                          checked={paginatedTickets.length > 0 && paginatedTickets.every((x) => selectedTicketIds.includes(x.id))}
                          onChange={(e) => {
                            if (e.target.checked) setSelectedTicketIds(paginatedTickets.map((x) => x.id));
                            else setSelectedTicketIds([]);
                          }}
                        />
                      </th>
                      <th className="py-3 px-3 font-medium">Ticket</th>
                      <th className="py-3 px-3 font-medium">Customer</th>
                      <th className="py-3 px-3 font-medium">Category</th>
                      <th className="py-3 px-3 font-medium">Priority</th>
                      <th className="py-3 px-3 font-medium">Status</th>
                      <th className="py-3 px-3 font-medium">Agent</th>
                      <th className="py-3 px-3 font-medium">SLA</th>
                      <th className="py-3 px-4 font-medium text-right">Updated</th>
                    </tr>
                  </thead>
                  <tbody className="text-sm divide-y divide-transparent">
                    {paginatedTickets.map((tk) => {
                      const agent = data.agents.find((a) => a.id === tk.assignedAgentId);
                      const sla = getSLAStatus(tk, data.slaPolicies);
                      return (
                        <tr
                          key={tk.id}
                          className={`border-b ${t.border} ${t.hover} transition-colors cursor-pointer`}
                          onClick={() => openTicketDetail(tk.id)}
                        >
                          <td className="py-3 px-4" onClick={(e) => e.stopPropagation()}>
                            <input
                              type="checkbox"
                              checked={selectedTicketIds.includes(tk.id)}
                              onChange={(e) => {
                                if (e.target.checked) setSelectedTicketIds([...selectedTicketIds, tk.id]);
                                else setSelectedTicketIds(selectedTicketIds.filter((id) => id !== tk.id));
                              }}
                            />
                          </td>
                          <td className="py-3 px-3">
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-mono text-[#5269A8] font-medium">{tk.id}</span>
                              <span className="font-medium truncate max-w-[240px]">{tk.subject}</span>
                            </div>
                          </td>
                          <td className="py-3 px-3">
                            <div className="text-xs font-medium">{tk.customerName}</div>
                            <div className={`text-[11px] ${t.textMuted}`}>{tk.customerEmail}</div>
                          </td>
                          <td className={`py-3 px-3 text-xs ${t.textSec}`}>{tk.category}</td>
                          <td className="py-3 px-3"><span className={priorityBadge(tk.priority)}>{tk.priority}</span></td>
                          <td className="py-3 px-3"><span className={statusBadge(tk.status)}>{tk.status}</span></td>
                          <td className={`py-3 px-3 text-xs ${t.textSec}`}>{agent?.name || "Unassigned"}</td>
                          <td className="py-3 px-3">
                            <span
                              className={`text-xs font-medium ${
                                sla.state === "breached"
                                  ? "text-[#C35B63]"
                                  : sla.state === "at-risk"
                                  ? "text-[#C18A38]"
                                  : "text-[#258779]"
                              }`}
                            >
                              {sla.remainingText}
                            </span>
                          </td>
                          <td className={`py-3 px-4 text-xs text-right ${t.textMuted}`}>{formatRelativeTime(tk.updatedAt)}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>

                {/* Pagination */}
                <div className={`px-4 py-3 flex items-center justify-between text-xs ${t.textSec}`}>
                  <span>Page {ticketPage} of {totalPages}</span>
                  <div className="flex gap-1.5">
                    <button
                      disabled={ticketPage <= 1}
                      onClick={() => setTicketPage(ticketPage - 1)}
                      className={`px-2.5 py-1 rounded border ${t.border} disabled:opacity-40`}
                    >
                      Previous
                    </button>
                    <button
                      disabled={ticketPage >= totalPages}
                      onClick={() => setTicketPage(ticketPage + 1)}
                      className={`px-2.5 py-1 rounded border ${t.border} disabled:opacity-40`}
                    >
                      Next
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TICKET DETAIL VIEW */}
          {activeNav === "tickets" && selectedTicket && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <button
                  onClick={() => setSelectedTicketId(null)}
                  className={`inline-flex items-center gap-1.5 text-sm ${t.textSec} hover:text-[#5269A8]`}
                >
                  <ChevronLeft className="w-4 h-4" /> Back to Tickets
                </button>
                <div className="flex items-center gap-2">
                  {selectedTicket.status !== "Resolved" ? (
                    <button
                      onClick={() => updateTicketField(selectedTicket.id, { status: "Resolved" }, `Resolved ticket ${selectedTicket.id}`)}
                      className="px-3 py-1.5 text-xs font-medium rounded-lg bg-[#258779] text-white"
                    >
                      Resolve Ticket
                    </button>
                  ) : (
                    <button
                      onClick={() => updateTicketField(selectedTicket.id, { status: "Open" }, `Reopened ticket ${selectedTicket.id}`)}
                      className="px-3 py-1.5 text-xs font-medium rounded-lg bg-[#5269A8] text-white"
                    >
                      Reopen Ticket
                    </button>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
                {/* Left 2 Columns: Thread + Composer + AI Assistant */}
                <div className="lg:col-span-2 space-y-4">
                  <div className={`${t.card} border ${t.border} rounded-xl p-5`}>
                    <div className="flex flex-wrap items-center gap-2 mb-2">
                      <span className="text-xs font-mono font-semibold text-[#5269A8]">{selectedTicket.id}</span>
                      <span className={priorityBadge(selectedTicket.priority)}>{selectedTicket.priority}</span>
                      <span className={statusBadge(selectedTicket.status)}>{selectedTicket.status}</span>
                      <span className={`text-xs ${t.textMuted}`}>via {selectedTicket.source}</span>
                    </div>
                    <h1 className="text-lg font-semibold mb-4">{selectedTicket.subject}</h1>

                    {/* Conversation Thread */}
                    <div className="space-y-3 mb-5">
                      {selectedTicket.messages.map((m) => (
                        <div
                          key={m.id}
                          className={`p-3.5 rounded-xl border text-sm ${
                            m.isInternal
                              ? darkMode
                                ? "bg-[#2C2519] border-[#4A3B23]"
                                : "bg-[#FEF9EE] border-[#F3DFC1]"
                              : m.senderType === "customer"
                              ? `${t.cardSubtle} ${t.border}`
                              : darkMode
                              ? "bg-[#1C2230] border-[#2C364D]"
                              : "bg-[#F4F7FC] border-[#DCE5F5]"
                          }`}
                        >
                          <div className="flex items-center justify-between mb-1.5 text-xs">
                            <span className="font-semibold flex items-center gap-1.5">
                              {m.isInternal && <Lock className="w-3.5 h-3.5 text-[#C18A38]" />}
                              {m.sender}
                              {m.isInternal && (
                                <span className="px-1.5 py-0.5 rounded bg-[#C18A38]/20 text-[#A67224] text-[10px]">
                                  Internal Note
                                </span>
                              )}
                              {m.simulated && !m.isInternal && (
                                <span className={`text-[10px] ${t.textMuted}`}>(Simulated)</span>
                              )}
                            </span>
                            <span className={t.textMuted}>{formatRelativeTime(m.timestamp)}</span>
                          </div>
                          <p className="whitespace-pre-wrap leading-relaxed text-sm">{m.text}</p>
                        </div>
                      ))}
                    </div>

                    {/* Simulated AI Assistant Panel */}
                    {data.settings.aiEnabled && (
                      <div className={`p-4 rounded-xl border ${t.border} ${t.cardSubtle} mb-4`}>
                        <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
                          <div className="flex items-center gap-2 text-xs font-semibold">
                            <Sparkles className="w-4 h-4 text-[#5269A8]" />
                            <span>AI Support Assistant</span>
                            <span className={`px-1.5 py-0.5 rounded text-[10px] border ${t.border} ${t.textMuted}`}>
                              Simulated Mode
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <select
                              value={aiTone}
                              onChange={(e) => setAiTone(e.target.value as any)}
                              className={`text-xs px-2 py-1 rounded-md border ${t.input}`}
                            >
                              <option value="Professional">Tone: Professional</option>
                              <option value="Friendly">Tone: Friendly</option>
                              <option value="Concise">Tone: Concise</option>
                              <option value="Apologetic">Tone: Apologetic</option>
                            </select>
                            <button
                              onClick={() => setAiSuggestion(generateSimulatedReply(selectedTicket, aiTone, data.kbArticles))}
                              className="px-2.5 py-1 text-xs font-medium rounded-md bg-[#5269A8] text-white hover:bg-[#40568F]"
                            >
                              Generate Reply
                            </button>
                          </div>
                        </div>
                        {aiSuggestion ? (
                          <div className="space-y-2">
                            <textarea
                              value={aiSuggestion}
                              onChange={(e) => setAiSuggestion(e.target.value)}
                              rows={4}
                              className={`w-full p-2.5 text-xs rounded-lg border ${t.input}`}
                            />
                            <div className="flex gap-2">
                              <button
                                onClick={() => {
                                  setReplyMode("public");
                                  setReplyText(aiSuggestion);
                                  showToast("Inserted AI suggestion into reply composer", "info");
                                }}
                                className="px-2.5 py-1 text-xs rounded-md bg-[#258779] text-white"
                              >
                                Insert into Composer
                              </button>
                              <button
                                onClick={() => setAiSuggestion("")}
                                className={`px-2.5 py-1 text-xs rounded-md border ${t.border}`}
                              >
                                Dismiss
                              </button>
                            </div>
                          </div>
                        ) : (
                          <p className={`text-xs ${t.textMuted}`}>
                            Suggested sentiment: <strong>{selectedTicket.sentiment}</strong> • Click &ldquo;Generate Reply&rdquo; to draft a KB-aware response (never sent automatically).
                          </p>
                        )}
                      </div>
                    )}

                    {/* Reply Composer */}
                    <div className={`border ${t.border} rounded-xl overflow-hidden`}>
                      <div className={`flex items-center gap-1 px-3 py-2 border-b ${t.border} ${t.cardSubtle}`}>
                        <button
                          onClick={() => setReplyMode("public")}
                          className={`px-2.5 py-1 text-xs rounded-md font-medium ${
                            replyMode === "public" ? "bg-[#5269A8] text-white" : t.textSec
                          }`}
                        >
                          Public Reply (Simulated)
                        </button>
                        <button
                          onClick={() => setReplyMode("internal")}
                          className={`px-2.5 py-1 text-xs rounded-md font-medium ${
                            replyMode === "internal" ? "bg-[#C18A38] text-white" : t.textSec
                          }`}
                        >
                          Internal Note
                        </button>
                      </div>
                      <textarea
                        value={replyText}
                        onChange={(e) => setReplyText(e.target.value)}
                        rows={3}
                        placeholder={replyMode === "internal" ? "Write an internal note visible only to your team..." : "Write a reply to the customer..."}
                        className={`w-full p-3 text-sm focus:outline-none ${t.card}`}
                      />
                      <div className={`px-3 py-2 border-t ${t.border} flex justify-end`}>
                        <button
                          onClick={() => sendReply(selectedTicket.id)}
                          disabled={!replyText.trim() || isReadOnly}
                          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#5269A8] hover:bg-[#40568F] disabled:opacity-40 text-white text-xs font-medium"
                        >
                          <Send className="w-3.5 h-3.5" />
                          {replyMode === "internal" ? "Add Internal Note" : "Send Reply"}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Right Column: Ticket Properties, CSAT, Activity */}
                <div className="space-y-4">
                  <div className={`${t.card} border ${t.border} rounded-xl p-4 space-y-3`}>
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-[#5269A8]">Ticket Properties</h3>
                    <div>
                      <label className={`block text-xs ${t.textSec} mb-1`}>Status</label>
                      <select
                        disabled={isReadOnly}
                        value={selectedTicket.status}
                        onChange={(e) => updateTicketField(selectedTicket.id, { status: e.target.value as Status }, `Status changed to ${e.target.value}`)}
                        className={`w-full text-xs px-2.5 py-1.5 rounded-lg border ${t.input}`}
                      >
                        {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className={`block text-xs ${t.textSec} mb-1`}>Priority</label>
                      <select
                        disabled={isReadOnly}
                        value={selectedTicket.priority}
                        onChange={(e) => updateTicketField(selectedTicket.id, { priority: e.target.value as Priority }, `Priority changed to ${e.target.value}`)}
                        className={`w-full text-xs px-2.5 py-1.5 rounded-lg border ${t.input}`}
                      >
                        {PRIORITIES.map((p) => <option key={p} value={p}>{p}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className={`block text-xs ${t.textSec} mb-1`}>Assigned Agent</label>
                      <select
                        disabled={isReadOnly}
                        value={selectedTicket.assignedAgentId}
                        onChange={(e) => {
                          const ag = data.agents.find((a) => a.id === e.target.value);
                          updateTicketField(selectedTicket.id, { assignedAgentId: e.target.value }, `Assigned to ${ag?.name}`);
                        }}
                        className={`w-full text-xs px-2.5 py-1.5 rounded-lg border ${t.input}`}
                      >
                        {data.agents.map((a) => <option key={a.id} value={a.id}>{a.name} ({a.team})</option>)}
                      </select>
                    </div>
                    <div className={`pt-2 border-t ${t.border} text-xs space-y-1`}>
                      <div className="flex justify-between">
                        <span className={t.textSec}>Customer</span>
                        <span className="font-medium">{selectedTicket.customerName}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className={t.textSec}>SLA Status</span>
                        <span className="font-medium">{getSLAStatus(selectedTicket, data.slaPolicies).remainingText}</span>
                      </div>
                    </div>
                  </div>

                  {/* Demo CSAT Rating */}
                  {(selectedTicket.status === "Resolved" || selectedTicket.status === "Closed") && (
                    <div className={`${t.card} border ${t.border} rounded-xl p-4`}>
                      <h3 className="text-xs font-semibold mb-2">Customer Satisfaction (Demo Flow)</h3>
                      <div className="flex items-center gap-1.5">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button
                            key={star}
                            onClick={() => updateTicketField(selectedTicket.id, { csat: star }, `Recorded ${star}/5 Demo CSAT rating`)}
                            className={`p-1 ${(selectedTicket.csat || 0) >= star ? "text-[#C18A38]" : t.textMuted}`}
                          >
                            <Star className="w-5 h-5 fill-current" />
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Activity Timeline */}
                  <div className={`${t.card} border ${t.border} rounded-xl p-4`}>
                    <h3 className="text-xs font-semibold mb-3">Activity Timeline</h3>
                    <div className="space-y-2.5">
                      {selectedTicket.activities.slice(0, 6).map((act) => (
                        <div key={act.id} className="text-xs flex gap-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#5269A8] mt-1.5 shrink-0" />
                          <div>
                            <div>{act.text}</div>
                            <div className={`text-[11px] ${t.textMuted}`}>
                              {act.actor} • {formatRelativeTime(act.timestamp)}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ================================================================ */}
          {/* 3. CUSTOMERS DIRECTORY */}
          {/* ================================================================ */}
          {activeNav === "customers" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h1 className="text-xl font-semibold tracking-tight">Customers</h1>
                  <p className={`text-sm ${t.textSec}`}>{data.customers.length} customer profiles</p>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() =>
                      downloadCSV(
                        "opspilot-customers.csv",
                        data.customers.map((c) => ({ ID: c.id, Name: c.name, Email: c.email, Company: c.company, Status: c.status }))
                      )
                    }
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border ${t.border} ${t.card}`}
                  >
                    <Download className="w-3.5 h-3.5" /> Export CSV
                  </button>
                  {!isReadOnly && (
                    <button
                      onClick={() => setShowNewCustomerModal(true)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-[#5269A8] text-white"
                    >
                      <Plus className="w-3.5 h-3.5" /> Add Customer
                    </button>
                  )}
                </div>
              </div>

              <div className={`${t.card} border ${t.border} rounded-xl overflow-x-auto`}>
                <table className="w-full text-left border-collapse min-w-[700px]">
                  <thead>
                    <tr className={`border-b ${t.border} ${t.cardSubtle} text-xs ${t.textSec}`}>
                      <th className="py-3 px-4 font-medium">Customer</th>
                      <th className="py-3 px-3 font-medium">Company</th>
                      <th className="py-3 px-3 font-medium">Status</th>
                      <th className="py-3 px-3 font-medium">Tickets</th>
                      <th className="py-3 px-4 font-medium text-right">Registered</th>
                    </tr>
                  </thead>
                  <tbody className="text-sm">
                    {data.customers.map((c) => {
                      const cTickets = data.tickets.filter((x) => x.customerId === c.id);
                      return (
                        <tr key={c.id} className={`border-b ${t.border} ${t.hover}`}>
                          <td className="py-3 px-4">
                            <div className="font-medium text-sm">{c.name}</div>
                            <div className={`text-xs ${t.textMuted}`}>{c.email}</div>
                          </td>
                          <td className={`py-3 px-3 text-xs ${t.textSec}`}>{c.company}</td>
                          <td className="py-3 px-3">
                            <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${c.status === "VIP" ? "bg-[#5269A8]/15 text-[#5269A8]" : "bg-[#258779]/15 text-[#258779]"}`}>
                              {c.status}
                            </span>
                          </td>
                          <td className="py-3 px-3 text-xs">{cTickets.length} total</td>
                          <td className={`py-3 px-4 text-xs text-right ${t.textMuted}`}>{formatRelativeTime(c.registeredAt)}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ================================================================ */}
          {/* 4. SHARED SUPPORT INBOX (3-COLUMN INTERCOM STYLE) */}
          {/* ================================================================ */}
          {activeNav === "inbox" && (
            <div className={`${t.card} border ${t.border} rounded-xl grid grid-cols-1 lg:grid-cols-12 min-h-[620px] overflow-hidden`}>
              {/* Left Folders */}
              <div className={`lg:col-span-2 border-r ${t.border} p-3 space-y-1 ${t.cardSubtle}`}>
                <div className={`px-2 py-1 text-[11px] font-semibold ${t.textMuted}`}>FOLDERS</div>
                {[
                  { id: "all", label: "All Conversations", count: data.tickets.length },
                  { id: "high", label: "High Priority", count: data.tickets.filter((x) => x.priority === "High" || x.priority === "Urgent").length },
                  { id: "waiting", label: "Waiting Reply", count: data.tickets.filter((x) => x.status === "Waiting for Customer").length },
                  { id: "resolved", label: "Resolved", count: data.tickets.filter((x) => x.status === "Resolved" || x.status === "Closed").length },
                ].map((f) => (
                  <button
                    key={f.id}
                    onClick={() => setInboxFolder(f.id)}
                    className={`w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-xs ${
                      inboxFolder === f.id ? t.activeNav : `${t.textSec} ${t.hover}`
                    }`}
                  >
                    <span>{f.label}</span>
                    <span>{f.count}</span>
                  </button>
                ))}
              </div>

              {/* Middle Conversation List */}
              <div className={`lg:col-span-4 border-r ${t.border} overflow-y-auto max-h-[640px]`}>
                {data.tickets
                  .filter((tk) => {
                    if (inboxFolder === "high") return tk.priority === "High" || tk.priority === "Urgent";
                    if (inboxFolder === "waiting") return tk.status === "Waiting for Customer";
                    if (inboxFolder === "resolved") return tk.status === "Resolved" || tk.status === "Closed";
                    return true;
                  })
                  .map((tk) => (
                    <div
                      key={tk.id}
                      onClick={() => setInboxSelectedId(tk.id)}
                      className={`p-3.5 border-b ${t.border} cursor-pointer transition-colors ${
                        inboxSelectedId === tk.id ? (darkMode ? "bg-[#222836]" : "bg-[#EEF2FA]/70") : t.hover
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs font-semibold">{tk.customerName}</span>
                        <span className={`text-[11px] ${t.textMuted}`}>{formatRelativeTime(tk.updatedAt)}</span>
                      </div>
                      <div className="text-xs font-medium truncate mb-1">{tk.subject}</div>
                      <div className="flex items-center justify-between">
                        <span className={priorityBadge(tk.priority)}>{tk.priority}</span>
                        <span className={`text-[11px] ${t.textMuted}`}>{tk.id}</span>
                      </div>
                    </div>
                  ))}
              </div>

              {/* Right Selected Thread */}
              <div className="lg:col-span-6 flex flex-col justify-between p-4">
                {(() => {
                  const activeTk = data.tickets.find((x) => x.id === inboxSelectedId) || data.tickets[0];
                  if (!activeTk) return null;
                  return (
                    <>
                      <div>
                        <div className={`pb-3 mb-3 border-b ${t.border} flex items-center justify-between`}>
                          <div>
                            <div className="text-sm font-semibold">{activeTk.subject}</div>
                            <div className={`text-xs ${t.textMuted}`}>
                              {activeTk.customerName} ({activeTk.customerEmail}) • Demo Channel: {activeTk.source}
                            </div>
                          </div>
                          <button
                            onClick={() => openTicketDetail(activeTk.id)}
                            className="text-xs text-[#5269A8] hover:underline"
                          >
                            Open Full Ticket
                          </button>
                        </div>
                        <div className="space-y-2.5 max-h-[360px] overflow-y-auto mb-4">
                          {activeTk.messages.map((m) => (
                            <div key={m.id} className={`p-3 rounded-lg border text-xs ${t.cardSubtle} ${t.border}`}>
                              <div className="font-semibold mb-1">{m.sender}</div>
                              <p>{m.text}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <input
                          value={replyText}
                          onChange={(e) => setReplyText(e.target.value)}
                          placeholder="Reply to conversation (Simulated)..."
                          className={`flex-1 px-3 py-2 text-xs rounded-lg border ${t.input}`}
                        />
                        <button
                          onClick={() => sendReply(activeTk.id)}
                          className="px-3.5 py-2 rounded-lg bg-[#5269A8] text-white text-xs font-medium"
                        >
                          Send
                        </button>
                      </div>
                    </>
                  );
                })()}
              </div>
            </div>
          )}

          {/* ================================================================ */}
          {/* 5. AUTOMATION STUDIO (VISUAL NODE CANVAS + ENGINE) */}
          {/* ================================================================ */}
          {activeNav === "automation" && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h1 className="text-xl font-semibold tracking-tight">Automation Studio</h1>
                  <p className={`text-sm ${t.textSec}`}>Visual workflow rules with deterministic execution engine.</p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setCanvasZoom((z) => Math.max(80, z - 10))}
                    className={`p-1.5 rounded-lg border ${t.border} ${t.card}`}
                    title="Zoom Out"
                  >
                    <ZoomOut className="w-4 h-4" />
                  </button>
                  <span className="text-xs font-mono">{canvasZoom}%</span>
                  <button
                    onClick={() => setCanvasZoom((z) => Math.min(120, z + 10))}
                    className={`p-1.5 rounded-lg border ${t.border} ${t.card}`}
                    title="Zoom In"
                  >
                    <ZoomIn className="w-4 h-4" />
                  </button>
                  {!isReadOnly && (
                    <button
                      onClick={() => setShowNewWorkflowModal(true)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#5269A8] text-white text-xs font-medium"
                    >
                      <Plus className="w-3.5 h-3.5" /> New Workflow
                    </button>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                {/* Workflow List */}
                <div className="lg:col-span-4 space-y-2.5">
                  {data.workflows.map((wf) => (
                    <div
                      key={wf.id}
                      onClick={() => setSelectedWorkflowId(wf.id)}
                      className={`${t.card} border ${
                        selectedWorkflowId === wf.id ? "border-[#5269A8] ring-1 ring-[#5269A8]/30" : t.border
                      } rounded-xl p-4 cursor-pointer transition-all`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm font-semibold">{wf.name}</span>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            if (isReadOnly) return;
                            setData((prev) => ({
                              ...prev,
                              workflows: prev.workflows.map((x) => (x.id === wf.id ? { ...x, enabled: !x.enabled } : x)),
                            }));
                            showToast(`${wf.name} ${wf.enabled ? "disabled" : "enabled"}`);
                          }}
                          className={`px-2 py-0.5 rounded-full text-[11px] font-medium ${
                            wf.enabled ? "bg-[#258779]/15 text-[#258779]" : "bg-[#98A2B3]/20 text-[#667085]"
                          }`}
                        >
                          {wf.enabled ? "Active" : "Paused"}
                        </button>
                      </div>
                      <p className={`text-xs ${t.textSec} mb-2`}>{wf.description}</p>
                      <div className={`text-[11px] ${t.textMuted} flex justify-between`}>
                        <span>Runs: {wf.runCount}</span>
                        <span>Trigger: {wf.trigger}</span>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Visual Node Canvas */}
                <div className="lg:col-span-8 space-y-4">
                  {(() => {
                    const wf = data.workflows.find((x) => x.id === selectedWorkflowId) || data.workflows[0];
                    if (!wf) return null;
                    return (
                      <div
                        className={`${t.card} border ${t.border} rounded-xl p-6 overflow-auto`}
                        style={{
                          backgroundImage: darkMode
                            ? "radial-gradient(#2A2F3A 1px, transparent 1px)"
                            : "radial-gradient(#D0D5DD 1px, transparent 1px)",
                          backgroundSize: "18px 18px",
                        }}
                      >
                        <div className="flex items-center justify-between mb-6">
                          <div>
                            <h2 className="text-sm font-semibold">{wf.name}</h2>
                            <p className={`text-xs ${t.textSec}`}>Deterministic Node Pipeline</p>
                          </div>
                          <button
                            onClick={() => {
                              const sample = data.tickets[0];
                              if (!sample) return;
                              const exec: AutomationExecution = {
                                id: `ex-${Date.now()}`,
                                workflowId: wf.id,
                                workflowName: wf.name,
                                trigger: `Manual Test (${wf.trigger})`,
                                ticketId: sample.id,
                                timestamp: new Date().toISOString(),
                                completedActions: wf.actions,
                                failedActions: [],
                                status: "Success",
                              };
                              setData((prev) => ({
                                ...prev,
                                workflows: prev.workflows.map((x) =>
                                  x.id === wf.id ? { ...x, runCount: x.runCount + 1, lastRun: new Date().toISOString() } : x
                                ),
                                executions: [exec, ...prev.executions],
                              }));
                              showToast(`Executed "${wf.name}" on ${sample.id}`);
                            }}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#5269A8] text-white text-xs font-medium"
                          >
                            <Play className="w-3.5 h-3.5" /> Test / Run Workflow
                          </button>
                        </div>

                        <div
                          className="flex flex-col items-center gap-3 transition-transform origin-top"
                          style={{ transform: `scale(${canvasZoom / 100})` }}
                        >
                          {/* Trigger Node */}
                          <div className={`w-full max-w-md ${t.card} border-l-4 border-l-[#5269A8] border ${t.border} rounded-xl p-3.5 shadow-sm`}>
                            <div className="text-[10px] font-semibold uppercase tracking-wider text-[#5269A8] mb-0.5">
                              1. Trigger
                            </div>
                            <div className="text-sm font-medium">{wf.trigger}</div>
                          </div>

                          <div className="w-0.5 h-6 bg-[#98A2B3]/50" />

                          {/* Condition Node */}
                          <div className={`w-full max-w-md ${t.card} border-l-4 border-l-[#C18A38] border ${t.border} rounded-xl p-3.5 shadow-sm`}>
                            <div className="text-[10px] font-semibold uppercase tracking-wider text-[#C18A38] mb-0.5">
                              2. Condition
                            </div>
                            <div className="text-sm font-medium">
                              If <span className="font-mono">{wf.conditionField}</span> equals{" "}
                              <span className="font-mono font-semibold">{wf.conditionValue}</span>
                            </div>
                          </div>

                          <div className="w-0.5 h-6 bg-[#98A2B3]/50" />

                          {/* Actions Node */}
                          <div className={`w-full max-w-md ${t.card} border-l-4 border-l-[#258779] border ${t.border} rounded-xl p-3.5 shadow-sm`}>
                            <div className="text-[10px] font-semibold uppercase tracking-wider text-[#258779] mb-1.5">
                              3. Actions ({wf.actions.length})
                            </div>
                            <ul className="space-y-1.5 text-xs">
                              {wf.actions.map((a, i) => (
                                <li key={i} className="flex items-center gap-2">
                                  <CheckCircle2 className="w-3.5 h-3.5 text-[#258779] shrink-0" />
                                  <span>{a}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        </div>
                      </div>
                    );
                  })()}

                  {/* Execution Log */}
                  <div className={`${t.card} border ${t.border} rounded-xl p-4`}>
                    <h3 className="text-sm font-semibold mb-3">Execution History</h3>
                    <div className="space-y-2">
                      {data.executions.slice(0, 5).map((ex) => (
                        <div key={ex.id} className={`p-2.5 rounded-lg border ${t.border} flex items-center justify-between text-xs`}>
                          <div>
                            <span className="font-semibold">{ex.workflowName}</span>
                            <span className={`ml-2 ${t.textMuted}`}>on {ex.ticketId} • {ex.trigger}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="px-2 py-0.5 rounded-full bg-[#258779]/15 text-[#258779] font-medium">{ex.status}</span>
                            <span className={t.textMuted}>{formatRelativeTime(ex.timestamp)}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ================================================================ */}
          {/* 6. KNOWLEDGE BASE */}
          {/* ================================================================ */}
          {activeNav === "kb" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h1 className="text-xl font-semibold tracking-tight">Knowledge Base</h1>
                  <p className={`text-sm ${t.textSec}`}>Sample help center articles connected to AI Reply Suggestions.</p>
                </div>
                {!isReadOnly && (
                  <button
                    onClick={() => setShowNewKBModal(true)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#5269A8] text-white text-xs font-medium"
                  >
                    <Plus className="w-3.5 h-3.5" /> New Article
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {data.kbArticles.map((art) => (
                  <div key={art.id} className={`${t.card} border ${t.border} rounded-xl p-4 flex flex-col justify-between`}>
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className={`text-[11px] font-medium ${t.textMuted}`}>{art.category}</span>
                        <span
                          className={`text-[11px] px-2 py-0.5 rounded-full font-medium ${
                            art.status === "Published" ? "bg-[#258779]/15 text-[#258779]" : "bg-[#C18A38]/15 text-[#C18A38]"
                          }`}
                        >
                          {art.status}
                        </span>
                      </div>
                      <h3 className="text-sm font-semibold mb-1.5">{art.title}</h3>
                      <p className={`text-xs ${t.textSec} line-clamp-3 mb-3`}>{art.content}</p>
                    </div>
                    <div className={`pt-2.5 border-t ${t.border} flex items-center justify-between text-[11px] ${t.textMuted}`}>
                      <span>{art.views} views • {art.visibility}</span>
                      {!isReadOnly && (
                        <button
                          onClick={() =>
                            setData((prev) => ({
                              ...prev,
                              kbArticles: prev.kbArticles.map((x) =>
                                x.id === art.id ? { ...x, status: x.status === "Published" ? "Draft" : "Published" } : x
                              ),
                            }))
                          }
                          className="text-[#5269A8] hover:underline"
                        >
                          {art.status === "Published" ? "Unpublish" : "Publish"}
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ================================================================ */}
          {/* 7. SLA MANAGEMENT */}
          {/* ================================================================ */}
          {activeNav === "sla" && (
            <div className="space-y-5">
              <div>
                <h1 className="text-xl font-semibold tracking-tight">SLA Management</h1>
                <p className={`text-sm ${t.textSec}`}>Editable priority response targets and live compliance monitoring.</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className={`${t.card} border ${t.border} rounded-xl p-4`}>
                  <div className={`text-xs ${t.textSec}`}>Overall SLA Compliance</div>
                  <div className="text-2xl font-semibold mt-1 text-[#258779]">{metrics.slaCompliance}%</div>
                </div>
                <div className={`${t.card} border ${t.border} rounded-xl p-4`}>
                  <div className={`text-xs ${t.textSec}`}>At-Risk Tickets</div>
                  <div className="text-2xl font-semibold mt-1 text-[#C18A38]">{metrics.slaAtRisk}</div>
                </div>
                <div className={`${t.card} border ${t.border} rounded-xl p-4`}>
                  <div className={`text-xs ${t.textSec}`}>Breached Tickets</div>
                  <div className="text-2xl font-semibold mt-1 text-[#C35B63]">{metrics.slaBreached}</div>
                </div>
              </div>

              <div className={`${t.card} border ${t.border} rounded-xl p-5`}>
                <h2 className="text-sm font-semibold mb-3">Priority SLA Targets</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  {data.slaPolicies.map((pol) => (
                    <div key={pol.priority} className={`p-3.5 rounded-lg border ${t.border} ${t.cardSubtle} space-y-2`}>
                      <span className={priorityBadge(pol.priority)}>{pol.priority}</span>
                      <div className="text-xs">
                        <span className={t.textSec}>First Response: </span>
                        <strong>{pol.firstResponseMins} mins</strong>
                      </div>
                      <div className="text-xs">
                        <span className={t.textSec}>Resolution Target: </span>
                        <strong>{pol.resolutionHours} hours</strong>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ================================================================ */}
          {/* 8. REPORTS & ANALYTICS */}
          {/* ================================================================ */}
          {activeNav === "reports" && (
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <div>
                  <h1 className="text-xl font-semibold tracking-tight">Reports & Analytics</h1>
                  <p className={`text-sm ${t.textSec}`}>All metrics derived directly from stored ticket records.</p>
                </div>
                <button
                  onClick={() =>
                    downloadCSV("opspilot-analytics-report.csv", [
                      {
                        TotalTickets: metrics.total,
                        OpenTickets: metrics.open,
                        ResolvedTickets: metrics.resolved,
                        AvgFirstResponseMins: metrics.avgFr,
                        AvgResolutionHours: metrics.avgRes,
                        SLACompliancePct: metrics.slaCompliance,
                        CSATPct: metrics.csatPct,
                      },
                    ])
                  }
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border ${t.border} ${t.card} text-xs font-medium`}
                >
                  <Download className="w-3.5 h-3.5" /> Export Report CSV
                </button>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div className={`${t.card} border ${t.border} rounded-xl p-5`}>
                  <h2 className="text-sm font-semibold mb-4">Tickets by Status</h2>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={statusChartData}>
                        <CartesianGrid strokeDasharray="3 3" stroke={t.chartGrid} vertical={false} />
                        <XAxis dataKey="name" tick={{ fontSize: 11, fill: t.chartText }} axisLine={false} tickLine={false} />
                        <YAxis tick={{ fontSize: 11, fill: t.chartText }} axisLine={false} tickLine={false} />
                        <Tooltip />
                        <Bar dataKey="count" fill="#5269A8" radius={[4, 4, 0, 0]} barSize={24} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className={`${t.card} border ${t.border} rounded-xl p-5`}>
                  <h2 className="text-sm font-semibold mb-4">Customer Satisfaction Trend (1–5)</h2>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={trendChartData}>
                        <CartesianGrid strokeDasharray="3 3" stroke={t.chartGrid} vertical={false} />
                        <XAxis dataKey="date" tick={{ fontSize: 11, fill: t.chartText }} axisLine={false} tickLine={false} />
                        <YAxis domain={[3.5, 5]} tick={{ fontSize: 11, fill: t.chartText }} axisLine={false} tickLine={false} />
                        <Tooltip />
                        <Line type="monotone" dataKey="CSAT" stroke="#258779" strokeWidth={2.5} dot={{ r: 3 }} />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ================================================================ */}
          {/* 9. TEAM MANAGEMENT */}
          {/* ================================================================ */}
          {activeNav === "team" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h1 className="text-xl font-semibold tracking-tight">Team Management</h1>
                  <p className={`text-sm ${t.textSec}`}>Demo RBAC workspace — switch roles in the top bar to test permissions.</p>
                </div>
                {isAdmin && (
                  <button
                    onClick={() => setShowNewAgentModal(true)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#5269A8] text-white text-xs font-medium"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add Agent
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {data.agents.map((ag) => {
                  const assigned = data.tickets.filter((x) => x.assignedAgentId === ag.id).length;
                  const resolved = data.tickets.filter((x) => x.assignedAgentId === ag.id && (x.status === "Resolved" || x.status === "Closed")).length;
                  return (
                    <div key={ag.id} className={`${t.card} border ${t.border} rounded-xl p-4`}>
                      <div className="flex items-center justify-between mb-2">
                        <div className="font-semibold text-sm">{ag.name}</div>
                        <span className="text-[11px] px-2 py-0.5 rounded-full bg-[#5269A8]/15 text-[#5269A8] font-medium">
                          {ag.role}
                        </span>
                      </div>
                      <div className={`text-xs ${t.textMuted} mb-3`}>{ag.email} • {ag.team}</div>
                      <div className={`pt-2.5 border-t ${t.border} flex justify-between text-xs`}>
                        <span>Assigned: <strong>{assigned}</strong></span>
                        <span>Resolved: <strong>{resolved}</strong></span>
                        <span className="text-[#258779]">{ag.availability}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ================================================================ */}
          {/* 10. NOTIFICATIONS */}
          {/* ================================================================ */}
          {activeNav === "notifications" && (
            <div className="space-y-4 max-w-3xl">
              <div className="flex items-center justify-between">
                <h1 className="text-xl font-semibold tracking-tight">Notification Center</h1>
                <button
                  onClick={() =>
                    setData((prev) => ({
                      ...prev,
                      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
                    }))
                  }
                  className="text-xs text-[#5269A8] hover:underline"
                >
                  Mark all as read
                </button>
              </div>
              <div className="space-y-2">
                {data.notifications.map((n) => (
                  <div
                    key={n.id}
                    onClick={() => {
                      setData((prev) => ({
                        ...prev,
                        notifications: prev.notifications.map((x) => (x.id === n.id ? { ...x, read: true } : x)),
                      }));
                      if (n.ticketId) openTicketDetail(n.ticketId);
                    }}
                    className={`${t.card} border ${t.border} rounded-xl p-4 cursor-pointer ${t.hover} flex items-start justify-between gap-3`}
                  >
                    <div>
                      <div className="text-sm font-medium flex items-center gap-2">
                        {!n.read && <span className="w-2 h-2 rounded-full bg-[#5269A8]" />}
                        {n.title}
                      </div>
                      <div className={`text-xs ${t.textSec} mt-0.5`}>{n.message}</div>
                    </div>
                    <span className={`text-[11px] ${t.textMuted} shrink-0`}>{formatRelativeTime(n.timestamp)}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ================================================================ */}
          {/* 11. SETTINGS */}
          {/* ================================================================ */}
          {activeNav === "settings" && (
            <div className="space-y-5 max-w-3xl">
              <div>
                <h1 className="text-xl font-semibold tracking-tight">Settings</h1>
                <p className={`text-sm ${t.textSec}`}>Workspace preferences, integrations, and local backup controls.</p>
              </div>

              <div className={`${t.card} border ${t.border} rounded-xl p-5 space-y-4`}>
                <h2 className="text-sm font-semibold">Integrations Status</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  {[
                    { name: "Gmail / Outlook", status: "Not connected" },
                    { name: "Website Contact Form", status: "Demo mode" },
                    { name: "Slack Alerts", status: "Configuration required" },
                    { name: "WhatsApp Business", status: "Not connected" },
                    { name: "AI Provider (Server API)", status: "Demo mode" },
                    { name: "Supabase / PostgreSQL", status: "Local browser storage" },
                  ].map((intg) => (
                    <div key={intg.name} className={`p-3 rounded-lg border ${t.border} flex items-center justify-between`}>
                      <span className="font-medium">{intg.name}</span>
                      <span className={`px-2 py-0.5 rounded-full text-[11px] ${t.cardSubtle} ${t.textSec} border ${t.border}`}>
                        {intg.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className={`${t.card} border ${t.border} rounded-xl p-5 space-y-3`}>
                <h2 className="text-sm font-semibold">Data Persistence & Backup</h2>
                <p className={`text-xs ${t.textSec}`}>
                  Data is stored locally in your browser via <code>localStorage</code>. Export a JSON backup or reset to initial demo records.
                </p>
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => {
                      const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
                      const url = URL.createObjectURL(blob);
                      const a = document.createElement("a");
                      a.href = url;
                      a.download = "opspilot-support-backup.json";
                      a.click();
                      URL.revokeObjectURL(url);
                      showToast("Backup JSON exported");
                    }}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border ${t.border} text-xs font-medium`}
                  >
                    <Download className="w-3.5 h-3.5" /> Export Backup JSON
                  </button>
                  <button
                    onClick={() => {
                      if (window.confirm("Reset all tickets, customers, and workflows to initial demo data?")) {
                        const fresh = createInitialData();
                        setData(fresh);
                        localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
                        showToast("Demo data reset successfully", "info");
                      }
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#C35B63]/40 text-[#C35B63] text-xs font-medium"
                  >
                    <RotateCcw className="w-3.5 h-3.5" /> Reset Demo Data
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* ================================================================ */}
          {/* 12. DEMO CUSTOMER PORTAL */}
          {/* ================================================================ */}
          {activeNav === "portal" && (
            <div className="max-w-4xl mx-auto space-y-6">
              <div className="text-center space-y-1">
                <span className="inline-block px-2.5 py-0.5 rounded-full text-xs font-medium bg-[#258779]/15 text-[#258779]">
                  Demo Customer Portal
                </span>
                <h1 className="text-2xl font-semibold tracking-tight">How can we help you today?</h1>
                <p className={`text-sm ${t.textSec}`}>
                  Submit a support request or check status using your ticket reference and email.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {/* Submit Request */}
                <div className={`${t.card} border ${t.border} rounded-xl p-5 space-y-3`}>
                  <h2 className="text-sm font-semibold">Submit a Support Request</h2>
                  {portalCreatedId && (
                    <div className="p-3 rounded-lg bg-[#258779]/15 text-[#258779] text-xs">
                      Request submitted! Your ticket reference is <strong>{portalCreatedId}</strong>.
                    </div>
                  )}
                  <input
                    value={portalForm.name}
                    onChange={(e) => setPortalForm({ ...portalForm, name: e.target.value })}
                    placeholder="Your Name"
                    className={`w-full px-3 py-2 text-xs rounded-lg border ${t.input}`}
                  />
                  <input
                    value={portalForm.email}
                    onChange={(e) => setPortalForm({ ...portalForm, email: e.target.value })}
                    placeholder="Email Address"
                    className={`w-full px-3 py-2 text-xs rounded-lg border ${t.input}`}
                  />
                  <select
                    value={portalForm.category}
                    onChange={(e) => setPortalForm({ ...portalForm, category: e.target.value as Category })}
                    className={`w-full px-3 py-2 text-xs rounded-lg border ${t.input}`}
                  >
                    {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                  <input
                    value={portalForm.subject}
                    onChange={(e) => setPortalForm({ ...portalForm, subject: e.target.value })}
                    placeholder="Subject"
                    className={`w-full px-3 py-2 text-xs rounded-lg border ${t.input}`}
                  />
                  <textarea
                    value={portalForm.description}
                    onChange={(e) => setPortalForm({ ...portalForm, description: e.target.value })}
                    rows={3}
                    placeholder="Describe your issue..."
                    className={`w-full px-3 py-2 text-xs rounded-lg border ${t.input}`}
                  />
                  <button
                    onClick={() => {
                      if (!portalForm.name || !portalForm.email.includes("@") || !portalForm.subject) {
                        showToast("Please fill in name, valid email, and subject.", "error");
                        return;
                      }
                      const created = createTicket({
                        customerName: portalForm.name,
                        customerEmail: portalForm.email,
                        subject: portalForm.subject,
                        description: portalForm.description || portalForm.subject,
                        category: portalForm.category,
                        priority: classifyTicketSimulated(portalForm.subject, portalForm.description).priority,
                        source: "Website",
                      });
                      setPortalCreatedId(created.id);
                      setPortalForm({ name: "", email: "", subject: "", category: "Technical Support", description: "" });
                      showToast(`Portal ticket ${created.id} created!`);
                    }}
                    className="w-full py-2 rounded-lg bg-[#5269A8] hover:bg-[#40568F] text-white text-xs font-medium"
                  >
                    Submit Request
                  </button>
                </div>

                {/* Lookup Ticket */}
                <div className={`${t.card} border ${t.border} rounded-xl p-5 space-y-3`}>
                  <h2 className="text-sm font-semibold">Check Ticket Status</h2>
                  <p className={`text-xs ${t.textMuted}`}>
                    Both Ticket ID and matching customer email are required to prevent unauthorized access.
                  </p>
                  <input
                    value={portalLookupId}
                    onChange={(e) => setPortalLookupId(e.target.value)}
                    placeholder="Ticket ID (e.g., TKT-1001)"
                    className={`w-full px-3 py-2 text-xs rounded-lg border ${t.input}`}
                  />
                  <input
                    value={portalLookupEmail}
                    onChange={(e) => setPortalLookupEmail(e.target.value)}
                    placeholder="Registered Email Address"
                    className={`w-full px-3 py-2 text-xs rounded-lg border ${t.input}`}
                  />
                  {(() => {
                    const found = data.tickets.find(
                      (x) =>
                        x.id.toLowerCase() === portalLookupId.trim().toLowerCase() &&
                        x.customerEmail.toLowerCase() === portalLookupEmail.trim().toLowerCase()
                    );
                    if (!portalLookupId || !portalLookupEmail) return null;
                    if (!found) {
                      return <div className="text-xs text-[#C35B63]">No matching ticket found for that ID and email.</div>;
                    }
                    return (
                      <div className={`p-3.5 rounded-lg border ${t.border} ${t.cardSubtle} space-y-1.5 text-xs`}>
                        <div className="flex justify-between">
                          <span className="font-semibold">{found.id}</span>
                          <span className={statusBadge(found.status)}>{found.status}</span>
                        </div>
                        <div className="font-medium">{found.subject}</div>
                        <div className={t.textMuted}>Last updated {formatRelativeTime(found.updatedAt)}</div>
                      </div>
                    );
                  })()}
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* ==================================================================== */}
      {/* NEW TICKET MODAL */}
      {/* ==================================================================== */}
      {showNewTicketModal && (
        <NewTicketModal
          t={t}
          agents={data.agents}
          onClose={() => setShowNewTicketModal(false)}
          onCreate={(payload) => {
            const created = createTicket(payload);
            setShowNewTicketModal(false);
            showToast(`Created ${created.id} successfully`);
            openTicketDetail(created.id);
          }}
        />
      )}

      {/* ==================================================================== */}
      {/* SIMPLE ADD CUSTOMER / KB / AGENT / WORKFLOW MODALS */}
      {/* ==================================================================== */}
      {showNewCustomerModal && (
        <SimpleModal
          title="Add Customer"
          t={t}
          fields={[
            { key: "name", label: "Full Name", required: true },
            { key: "email", label: "Email Address", required: true },
            { key: "company", label: "Company" },
            { key: "phone", label: "Phone" },
          ]}
          onClose={() => setShowNewCustomerModal(false)}
          onSubmit={(vals) => {
            const norm = vals.email.trim().toLowerCase();
            if (data.customers.some((c) => c.email.toLowerCase() === norm)) {
              showToast("A customer with this email already exists.", "error");
              return;
            }
            const newCus: Customer = {
              id: `cus-${Date.now()}`,
              name: vals.name,
              email: norm,
              company: vals.company || "Independent",
              phone: vals.phone || "",
              registeredAt: new Date().toISOString(),
              status: "Active",
              tags: [],
              notes: "",
            };
            setData((prev) => ({ ...prev, customers: [newCus, ...prev.customers] }));
            setShowNewCustomerModal(false);
            showToast(`Added customer ${newCus.name}`);
          }}
        />
      )}

      {showNewKBModal && (
        <SimpleModal
          title="New Knowledge Base Article"
          t={t}
          fields={[
            { key: "title", label: "Article Title", required: true },
            { key: "category", label: "Category (e.g., Billing & Payments)", required: true },
            { key: "content", label: "Article Content", required: true, textarea: true },
          ]}
          onClose={() => setShowNewKBModal(false)}
          onSubmit={(vals) => {
            const art: KBArticle = {
              id: `kb-${Date.now()}`,
              title: vals.title,
              category: vals.category,
              content: vals.content,
              tags: [vals.category.toLowerCase().split(" ")[0]],
              visibility: "Public",
              status: "Published",
              updatedAt: new Date().toISOString(),
              views: 1,
            };
            setData((prev) => ({ ...prev, kbArticles: [art, ...prev.kbArticles] }));
            setShowNewKBModal(false);
            showToast(`Published "${art.title}"`);
          }}
        />
      )}

      {showNewAgentModal && (
        <SimpleModal
          title="Add Support Agent"
          t={t}
          fields={[
            { key: "name", label: "Agent Name", required: true },
            { key: "email", label: "Work Email", required: true },
            { key: "team", label: "Team (e.g., Technical Support)", required: true },
          ]}
          onClose={() => setShowNewAgentModal(false)}
          onSubmit={(vals) => {
            const ag: Agent = {
              id: `ag-${Date.now()}`,
              name: vals.name,
              email: vals.email,
              role: "Support Agent",
              availability: "Online",
              active: true,
              team: vals.team,
            };
            setData((prev) => ({ ...prev, agents: [...prev.agents, ag] }));
            setShowNewAgentModal(false);
            showToast(`Added agent ${ag.name}`);
          }}
        />
      )}

      {showNewWorkflowModal && (
        <SimpleModal
          title="Create Automation Workflow"
          t={t}
          fields={[
            { key: "name", label: "Workflow Name", required: true },
            { key: "description", label: "Description", required: true },
            { key: "conditionValue", label: "Trigger when Priority equals (e.g., High or Urgent)", required: true },
          ]}
          onClose={() => setShowNewWorkflowModal(false)}
          onSubmit={(vals) => {
            const wf: AutomationWorkflow = {
              id: `wf-${Date.now()}`,
              name: vals.name,
              description: vals.description,
              enabled: true,
              trigger: "New ticket created",
              conditionField: "Priority",
              conditionValue: vals.conditionValue,
              actions: ["Add tag 'automated'", "Send in-app notification"],
              runCount: 0,
            };
            setData((prev) => ({ ...prev, workflows: [wf, ...prev.workflows] }));
            setSelectedWorkflowId(wf.id);
            setShowNewWorkflowModal(false);
            showToast(`Created workflow "${wf.name}"`);
          }}
        />
      )}

      {/* Toast Notification */}
      {toast && (
        <div
          className={`fixed bottom-5 right-5 z-50 px-4 py-2.5 rounded-lg shadow-lg text-xs font-medium text-white flex items-center gap-2 ${
            toast.type === "error" ? "bg-[#C35B63]" : toast.type === "info" ? "bg-[#5269A8]" : "bg-[#258779]"
          }`}
        >
          <CheckCircle2 className="w-4 h-4" />
          <span>{toast.message}</span>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// SUB-MODALS
// ============================================================================

function NewTicketModal({
  t,
  agents,
  onClose,
  onCreate,
}: {
  t: any;
  agents: Agent[];
  onClose: () => void;
  onCreate: (payload: any) => void;
}) {
  const [form, setForm] = useState({
    customerName: "",
    customerEmail: "",
    subject: "",
    description: "",
    category: "Technical Support" as Category,
    priority: "Medium" as Priority,
    source: "Manual Entry" as Source,
    assignedAgentId: agents[2]?.id || "ag-1",
  });
  const [error, setError] = useState("");

  return (
    <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
      <div className={`${t.card} border ${t.border} rounded-xl w-full max-w-lg p-5 space-y-3.5 shadow-xl`}>
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold">Create New Ticket</h2>
          <button onClick={onClose} className={t.textMuted}><X className="w-4 h-4" /></button>
        </div>
        {error && <div className="text-xs text-[#C35B63]">{error}</div>}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input
            value={form.customerName}
            onChange={(e) => setForm({ ...form, customerName: e.target.value })}
            placeholder="Customer Name *"
            className={`px-3 py-2 text-xs rounded-lg border ${t.input}`}
          />
          <input
            value={form.customerEmail}
            onChange={(e) => setForm({ ...form, customerEmail: e.target.value })}
            placeholder="Customer Email *"
            className={`px-3 py-2 text-xs rounded-lg border ${t.input}`}
          />
        </div>
        <input
          value={form.subject}
          onChange={(e) => setForm({ ...form, subject: e.target.value })}
          placeholder="Ticket Subject *"
          className={`w-full px-3 py-2 text-xs rounded-lg border ${t.input}`}
        />
        <textarea
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          rows={3}
          placeholder="Description *"
          className={`w-full px-3 py-2 text-xs rounded-lg border ${t.input}`}
        />
        <div className="grid grid-cols-3 gap-2.5">
          <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value as Category })} className={`px-2 py-2 text-xs rounded-lg border ${t.input}`}>
            {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          <select value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value as Priority })} className={`px-2 py-2 text-xs rounded-lg border ${t.input}`}>
            {PRIORITIES.map((p) => <option key={p} value={p}>{p}</option>)}
          </select>
          <select value={form.source} onChange={(e) => setForm({ ...form, source: e.target.value as Source })} className={`px-2 py-2 text-xs rounded-lg border ${t.input}`}>
            {SOURCES.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <button onClick={onClose} className={`px-3 py-1.5 text-xs rounded-lg border ${t.border}`}>Cancel</button>
          <button
            onClick={() => {
              if (!form.customerName.trim() || !form.customerEmail.includes("@") || !form.subject.trim()) {
                setError("Please enter customer name, valid email, and subject.");
                return;
              }
              onCreate(form);
            }}
            className="px-4 py-1.5 text-xs font-medium rounded-lg bg-[#5269A8] text-white"
          >
            Create Ticket
          </button>
        </div>
      </div>
    </div>
  );
}

function SimpleModal({
  title,
  t,
  fields,
  onClose,
  onSubmit,
}: {
  title: string;
  t: any;
  fields: Array<{ key: string; label: string; required?: boolean; textarea?: boolean }>;
  onClose: () => void;
  onSubmit: (vals: Record<string, string>) => void;
}) {
  const [vals, setVals] = useState<Record<string, string>>({});
  return (
    <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
      <div className={`${t.card} border ${t.border} rounded-xl w-full max-w-md p-5 space-y-3 shadow-xl`}>
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold">{title}</h2>
          <button onClick={onClose} className={t.textMuted}><X className="w-4 h-4" /></button>
        </div>
        {fields.map((f) =>
          f.textarea ? (
            <textarea
              key={f.key}
              rows={3}
              value={vals[f.key] || ""}
              onChange={(e) => setVals({ ...vals, [f.key]: e.target.value })}
              placeholder={f.label}
              className={`w-full px-3 py-2 text-xs rounded-lg border ${t.input}`}
            />
          ) : (
            <input
              key={f.key}
              value={vals[f.key] || ""}
              onChange={(e) => setVals({ ...vals, [f.key]: e.target.value })}
              placeholder={f.label}
              className={`w-full px-3 py-2 text-xs rounded-lg border ${t.input}`}
            />
          )
        )}
        <div className="flex justify-end gap-2 pt-2">
          <button onClick={onClose} className={`px-3 py-1.5 text-xs rounded-lg border ${t.border}`}>Cancel</button>
          <button
            onClick={() => {
              if (fields.some((f) => f.required && !vals[f.key]?.trim())) return;
              onSubmit(vals);
            }}
            className="px-4 py-1.5 text-xs font-medium rounded-lg bg-[#5269A8] text-white"
          >
            Save
          </button>
        </div>
      </div>
    </div>
  );
}
