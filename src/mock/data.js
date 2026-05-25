export const CURRENT_WEEK = 20
export const CURRENT_YEAR = 2026

export const DEFAULT_CONFIRMATION_TYPES = ["Sign-off", "Logic", "Formula", "Dataset"]

export const HEALTH_OPTIONS = [
  { value: "ON_TRACK",     label: "On track",     color: "#22C55E", bg: "#EAF3DE", text: "#3B6D11" },
  { value: "AT_RISK",      label: "At risk",       color: "#F59E0B", bg: "#FAEEDA", text: "#854F0B" },
  { value: "MINOR_ISSUES", label: "Minor issues",  color: "#F97316", bg: "#FEF0E7", text: "#9A3412" },
  { value: "CRITICAL",     label: "Critical",      color: "#EF4444", bg: "#FCEBEB", text: "#A32D2D" },
  { value: "NOT_STARTED",  label: "Not started",   color: "#9CA3AF", bg: "#F1EFE8", text: "#5F5E5A" },
]

export const USERS = [
  { id: "u1", name: "Gowtham AR",   initials: "GA", email: "admin@wsr.com",   password: "Admin123", systemRole: "ADMIN" },
  { id: "u2", name: "Priya Lead",   initials: "PL", email: "lead@wsr.com",    password: "Lead123",  systemRole: "LEAD" },
  { id: "u3", name: "Dev Member",   initials: "DM", email: "dev@wsr.com",     password: "Dev123",   systemRole: "DEVELOPER" },
  { id: "u4", name: "Member Two",   initials: "MT", email: "member2@wsr.com", password: "Dev123",   systemRole: "DEVELOPER" },
  { id: "u5", name: "Arun Kumar",   initials: "AK", email: "arun@wsr.com",    password: "Dev123",   systemRole: "DEVELOPER" },
  { id: "u6", name: "Sneha Raj",    initials: "SR", email: "sneha@wsr.com",   password: "Dev123",   systemRole: "DEVELOPER" },
  { id: "u7", name: "Vikram Singh", initials: "VS", email: "vikram@wsr.com",  password: "Lead123",  systemRole: "LEAD" },
]

export const PROJECTS = [
  {
    id: "p1",
    name: "Retail Portal Revamp",
    clientName: "FreshMart",
    totalHours: 500,
    startDate: "2026-01-06",
    endDate: "2026-06-30",
    healthStatus: "ON_TRACK",
    healthNote: "All milestones on schedule",
    tags: ["#FreshMart", "#DataProject"],
    members: [
      { userId: "u1", name: "Gowtham AR", initials: "GA", avatarColor: "#7B2CBF", projectRole: "MANAGER" },
      { userId: "u2", name: "Priya Lead", initials: "PL", avatarColor: "#0F6E56", projectRole: "MANAGER" },
      { userId: "u3", name: "Dev Member", initials: "DM", avatarColor: "#075985", projectRole: "MEMBER" },
      { userId: "u4", name: "Member Two", initials: "MT", avatarColor: "#854F0B", projectRole: "MEMBER" },
    ],
    visibilityMembers: [
      { userId: "u6", name: "Sneha Raj", initials: "SR", avatarColor: "#A32D2D", projectRole: "VISIBILITY" }
    ]
  },
  {
    id: "p2",
    name: "Data Pipeline Migration",
    clientName: "FinTech Co",
    totalHours: 300,
    startDate: "2026-02-01",
    endDate: "2026-05-15",
    healthStatus: "AT_RISK",
    healthNote: "Deadline approaching, 80% hours consumed",
    tags: ["#Migration", "#FinTech"],
    members: [
      { userId: "u1", name: "Gowtham AR", initials: "GA", avatarColor: "#7B2CBF", projectRole: "MANAGER" },
      { userId: "u3", name: "Dev Member", initials: "DM", avatarColor: "#075985", projectRole: "MEMBER" },
    ],
    visibilityMembers: []
  },
  {
    id: "p3",
    name: "Mobile App Redesign",
    clientName: "StyleUnion",
    totalHours: 400,
    startDate: "2026-03-01",
    endDate: "2026-08-31",
    healthStatus: "ON_TRACK",
    healthNote: "",
    tags: ["#StyleUnion"],
    members: [
      { userId: "u2", name: "Priya Lead", initials: "PL", avatarColor: "#0F6E56", projectRole: "MANAGER" },
      { userId: "u4", name: "Member Two", initials: "MT", avatarColor: "#854F0B", projectRole: "MEMBER" },
    ],
    visibilityMembers: []
  },
  {
    id: "p4",
    name: "Analytics Dashboard",
    clientName: "RetailCo",
    totalHours: 200,
    startDate: "2026-01-15",
    endDate: "2026-05-20",
    healthStatus: "CRITICAL",
    healthNote: "Hours nearly exhausted. Overdue.",
    tags: ["#RetailCo"],
    members: [
      { userId: "u2", name: "Priya Lead", initials: "PL", avatarColor: "#0F6E56", projectRole: "MANAGER" },
      { userId: "u3", name: "Dev Member", initials: "DM", avatarColor: "#075985", projectRole: "MEMBER" },
    ],
    visibilityMembers: []
  },
]

export const WEEKLY_UPDATES = [
  { id: "wu1", projectId: "p1", userId: "u1", weekNumber: 18, year: 2026,
    completedTasks: "DB schema v1 finalised.\nAuth middleware complete.\nProject scaffolding done.",
    inProgressTasks: "Role-based access control implementation.\nProject list API.",
    blockers: "Awaiting dev environment credentials from client.",
    nextSteps: "Complete RBAC. Start weekly update form.",
    hoursWorked: 8, clientHours: null, isDraft: false, submittedAt: "2026-05-03",
    editRequest: null, editApproved: false },
  { id: "wu2", projectId: "p1", userId: "u4", weekNumber: 18, year: 2026,
    completedTasks: "Frontend scaffolding complete.\nTailwind setup done.",
    inProgressTasks: "Dashboard UI components.",
    blockers: "",
    nextSteps: "Complete project card components.",
    hoursWorked: 20, clientHours: null, isDraft: false, submittedAt: "2026-05-03",
    editRequest: null, editApproved: false },
  { id: "wu3", projectId: "p1", userId: "u1", weekNumber: 19, year: 2026,
    completedTasks: "RBAC complete.\nProject list API done.\nUnit tests for auth.",
    inProgressTasks: "Weekly update form.\nHours tracking module.",
    blockers: "Graph API access pending approval.",
    nextSteps: "Complete weekly update form. Start export module.",
    hoursWorked: 10, clientHours: null, isDraft: false, submittedAt: "2026-05-10",
    editRequest: null, editApproved: false },
  { id: "wu4", projectId: "p1", userId: "u4", weekNumber: 19, year: 2026,
    completedTasks: "Dashboard UI complete.\nProject cards done.",
    inProgressTasks: "Weekly update form UI.",
    blockers: "",
    nextSteps: "Complete form. Start export screen.",
    hoursWorked: 18, clientHours: null, isDraft: false, submittedAt: "2026-05-10",
    editRequest: null, editApproved: false },
  { id: "wu5", projectId: "p1", userId: "u1", weekNumber: 20, year: 2026,
    completedTasks: "Completed API integration for customer usage metrics dashboard.\nImplemented role-based login and access management for Admin and Analyst users.\nFinalized weekly utilization tracking module with automatic remaining-hours calculation.",
    inProgressTasks: "Developing PowerPoint WSR export functionality using predefined templates.\nIntegrating historical trend charts for week-on-week effort tracking.\nBuilding Outlook-compatible email summary generation module.",
    blockers: "Awaiting finalized client PowerPoint branding template from design team.\nOutlook integration dependent on Microsoft Graph API access approval.\nHistorical dashboard development delayed due to pending database schema review.",
    nextSteps: "Complete PPT generation testing and validate formatting with sample client templates.\nStart developer task assignment and ETA tracking module implementation.\nDeploy MVP build to Domo sandbox environment for internal UAT.",
    hoursWorked: 4, clientHours: 20, isDraft: false, submittedAt: "2026-05-22",
    editRequest: null, editApproved: false },
  { id: "wu6", projectId: "p1", userId: "u4", weekNumber: 20, year: 2026,
    completedTasks: "Export screen UI complete.\nEmail draft generator done.",
    inProgressTasks: "PPT preview component.\nConfirmations section.",
    blockers: "",
    nextSteps: "Complete PPT preview. Add confirmation history.",
    hoursWorked: 16, clientHours: null, isDraft: false, submittedAt: "2026-05-22",
    editRequest: null, editApproved: false },
  { id: "wu7", projectId: "p1", userId: "u3", weekNumber: 20, year: 2026,
    completedTasks: "Auth middleware tests passed.",
    inProgressTasks: "Working on Outlook module.",
    blockers: "Waiting on Graph API credentials.",
    nextSteps: "Complete Outlook module.",
    hoursWorked: 6, clientHours: null, isDraft: true, submittedAt: null,
    editRequest: null, editApproved: false },
]

export const WSR_SELECTIONS = [
  { projectId: "p1", weekNumber: 20, year: 2026, userId: "u1",
    selectedCompleted: [0, 1, 2], selectedInProgress: [0, 1], selectedBlockers: [0], selectedNextSteps: [0, 2] },
  { projectId: "p1", weekNumber: 20, year: 2026, userId: "u4",
    selectedCompleted: [0], selectedInProgress: [0], selectedBlockers: [], selectedNextSteps: [0] },
]

export const CONFIRMATIONS = [
  { id: "c1", projectId: "p1", weekNumber: 17, year: 2026, type: "Sign-off",
    note: "DB schema v1 signed off by tech lead. No further changes before sprint 2.",
    loggedBy: "u1", loggedByName: "Gowtham AR", updatedBy: null, updatedByName: null },
  { id: "c2", projectId: "p1", weekNumber: 18, year: 2026, type: "Logic",
    note: "Health auto-flip: Amber when utilisation exceeds 75% of planned hours.",
    loggedBy: "u1", loggedByName: "Gowtham AR", updatedBy: null, updatedByName: null },
  { id: "c3", projectId: "p1", weekNumber: 18, year: 2026, type: "Formula",
    note: "Remaining = Total planned − sum of all weekly hours logged.",
    loggedBy: "u4", loggedByName: "Member Two", updatedBy: "u1", updatedByName: "Gowtham AR" },
  { id: "c4", projectId: "p1", weekNumber: 19, year: 2026, type: "Dataset",
    note: "FreshMart CSV schema: date=DD/MM/YYYY, null values=empty string not NULL.",
    loggedBy: "u1", loggedByName: "Gowtham AR", updatedBy: null, updatedByName: null },
  { id: "c5", projectId: "p1", weekNumber: 19, year: 2026, type: "Sign-off",
    note: "Timeline extension to 30 Jun 2026 approved by client stakeholder.",
    loggedBy: "u1", loggedByName: "Gowtham AR", updatedBy: null, updatedByName: null },
  { id: "c6", projectId: "p1", weekNumber: 20, year: 2026, type: "Sign-off",
    note: "UI wireframes for dashboard approved by Priya (client).",
    loggedBy: "u1", loggedByName: "Gowtham AR", updatedBy: null, updatedByName: null },
  { id: "c7", projectId: "p1", weekNumber: 20, year: 2026, type: "Logic",
    note: "Burn rate uses billable hours only, excluding internal review hours.",
    loggedBy: "u4", loggedByName: "Member Two", updatedBy: null, updatedByName: null },
  { id: "c8", projectId: "p1", weekNumber: 20, year: 2026, type: "Formula",
    note: "Utilisation % = (cumulative hours / total planned hours) × 100.",
    loggedBy: "u1", loggedByName: "Gowtham AR", updatedBy: null, updatedByName: null },
]

export const TASKS = [
  { id: "t1", projectId: "p1", isPersonal: false,
    title: "PPT export — PptxGenJS integration",
    description: "Generate single-slide WSR from weekly update data",
    assignedTo: "u1", assignedName: "Gowtham AR", assignedInitials: "GA", assignedColor: "#7B2CBF",
    priority: "HIGH", status: "IN_PROGRESS",
    eta: "2026-05-23", completedAt: null,
    blockerNote: "Awaiting PPT branding template from design team",
    blockerChangedBy: null, blockerChangedByName: null,
    dependencies: ["t4"],
    weekCreated: 18, weekCompleted: null },
  { id: "t2", projectId: "p1", isPersonal: false,
    title: "Historical trend charts (Recharts)",
    description: "Week-on-week effort tracking line chart",
    assignedTo: "u4", assignedName: "Member Two", assignedInitials: "MT", assignedColor: "#854F0B",
    priority: "MEDIUM", status: "IN_PROGRESS",
    eta: "2026-05-28", completedAt: null,
    blockerNote: null, blockerChangedBy: null, blockerChangedByName: null,
    dependencies: [],
    weekCreated: 18, weekCompleted: null },
  { id: "t3", projectId: "p1", isPersonal: false,
    title: "Outlook email module",
    description: "Auto-generate client mail body from WSR data",
    assignedTo: "u3", assignedName: "Dev Member", assignedInitials: "DM", assignedColor: "#075985",
    priority: "MEDIUM", status: "IN_PROGRESS",
    eta: "2026-05-30", completedAt: null,
    blockerNote: null, blockerChangedBy: null, blockerChangedByName: null,
    dependencies: ["t5"],
    weekCreated: 19, weekCompleted: null },
  { id: "t4", projectId: "p1", isPersonal: false,
    title: "Graph API integration (Outlook send)",
    description: "Microsoft Graph API access for sending emails",
    assignedTo: "u1", assignedName: "Gowtham AR", assignedInitials: "GA", assignedColor: "#7B2CBF",
    priority: "HIGH", status: "BLOCKED",
    eta: "2026-05-20", completedAt: null,
    blockerNote: "API access approval pending from client IT team",
    blockerChangedBy: "u1", blockerChangedByName: "Gowtham AR",
    dependencies: [],
    weekCreated: 18, weekCompleted: null },
  { id: "t5", projectId: "p1", isPersonal: false,
    title: "Client PPT branding template",
    description: "Awaiting purple brand template from design team",
    assignedTo: "u4", assignedName: "Member Two", assignedInitials: "MT", assignedColor: "#854F0B",
    priority: "HIGH", status: "BLOCKED",
    eta: "2026-05-19", completedAt: null,
    blockerNote: "Design team has not delivered template yet",
    blockerChangedBy: "u4", blockerChangedByName: "Member Two",
    dependencies: [],
    weekCreated: 18, weekCompleted: null },
  { id: "t6", projectId: "p1", isPersonal: false,
    title: "API integration — usage metrics dashboard",
    description: "Connect metrics API endpoints to dashboard charts",
    assignedTo: "u1", assignedName: "Gowtham AR", assignedInitials: "GA", assignedColor: "#7B2CBF",
    priority: "HIGH", status: "DONE",
    eta: "2026-05-20", completedAt: "2026-05-20",
    blockerNote: null, blockerChangedBy: null, blockerChangedByName: null,
    dependencies: [],
    weekCreated: 17, weekCompleted: 20 },
  { id: "t7", projectId: "p1", isPersonal: false,
    title: "Role-based login + RBAC middleware",
    description: "Admin / Lead / Developer access controls",
    assignedTo: "u1", assignedName: "Gowtham AR", assignedInitials: "GA", assignedColor: "#7B2CBF",
    priority: "MEDIUM", status: "DONE",
    eta: "2026-05-19", completedAt: "2026-05-19",
    blockerNote: null, blockerChangedBy: null, blockerChangedByName: null,
    dependencies: [],
    weekCreated: 17, weekCompleted: 19 },
  { id: "t8", projectId: "p1", isPersonal: false,
    title: "Weekly utilisation tracking module",
    description: "Hours input, cumulative calc, remaining hours",
    assignedTo: "u3", assignedName: "Dev Member", assignedInitials: "DM", assignedColor: "#075985",
    priority: "MEDIUM", status: "DONE",
    eta: "2026-05-18", completedAt: "2026-05-18",
    blockerNote: null, blockerChangedBy: null, blockerChangedByName: null,
    dependencies: [],
    weekCreated: 17, weekCompleted: 18 },
  { id: "t9", projectId: "p1", isPersonal: true,
    title: "Review Domo App Framework docs",
    description: "Understand embedding requirements for phase 3",
    assignedTo: "u1", assignedName: "Gowtham AR", assignedInitials: "GA", assignedColor: "#7B2CBF",
    priority: "MEDIUM", status: "IN_PROGRESS",
    eta: "2026-05-25", completedAt: null,
    blockerNote: null, blockerChangedBy: null, blockerChangedByName: null,
    dependencies: [],
    weekCreated: 20, weekCompleted: null },
  { id: "t10", projectId: "p2", isPersonal: true,
    title: "Prepare sprint 3 kickoff notes",
    description: "Agenda for Monday standup",
    assignedTo: "u1", assignedName: "Gowtham AR", assignedInitials: "GA", assignedColor: "#7B2CBF",
    priority: "LOW", status: "TODO",
    eta: "2026-05-26", completedAt: null,
    blockerNote: null, blockerChangedBy: null, blockerChangedByName: null,
    dependencies: [],
    weekCreated: 20, weekCompleted: null },
]

export const WEEKLY_EFFORT = [
  { projectId: "p1", weekNumber: 17, year: 2026, fridayDate: "17/04/2026", totalHours: 20, cumulative: 20 },
  { projectId: "p1", weekNumber: 18, year: 2026, fridayDate: "24/04/2026", totalHours: 28, cumulative: 48 },
  { projectId: "p1", weekNumber: 19, year: 2026, fridayDate: "01/05/2026", totalHours: 28, cumulative: 56 },
  { projectId: "p1", weekNumber: 20, year: 2026, fridayDate: "08/05/2026", totalHours: 0,  cumulative: 56 },
  { projectId: "p1", weekNumber: 21, year: 2026, fridayDate: "15/05/2026", totalHours: 0,  cumulative: 56 },
  { projectId: "p1", weekNumber: 22, year: 2026, fridayDate: "22/05/2026", totalHours: 20, cumulative: 76 },
  { projectId: "p2", weekNumber: 17, year: 2026, fridayDate: "17/04/2026", totalHours: 40, cumulative: 160 },
  { projectId: "p2", weekNumber: 18, year: 2026, fridayDate: "24/04/2026", totalHours: 35, cumulative: 195 },
  { projectId: "p2", weekNumber: 19, year: 2026, fridayDate: "01/05/2026", totalHours: 28, cumulative: 223 },
  { projectId: "p2", weekNumber: 20, year: 2026, fridayDate: "08/05/2026", totalHours: 17, cumulative: 240 },
  { projectId: "p2", weekNumber: 21, year: 2026, fridayDate: "15/05/2026", totalHours: 0,  cumulative: 240 },
  { projectId: "p2", weekNumber: 22, year: 2026, fridayDate: "22/05/2026", totalHours: 0,  cumulative: 240 },
  { projectId: "p3", weekNumber: 19, year: 2026, fridayDate: "01/05/2026", totalHours: 22, cumulative: 22 },
  { projectId: "p3", weekNumber: 20, year: 2026, fridayDate: "08/05/2026", totalHours: 38, cumulative: 60 },
  { projectId: "p3", weekNumber: 21, year: 2026, fridayDate: "15/05/2026", totalHours: 0,  cumulative: 60 },
  { projectId: "p3", weekNumber: 22, year: 2026, fridayDate: "22/05/2026", totalHours: 0,  cumulative: 60 },
  { projectId: "p4", weekNumber: 17, year: 2026, fridayDate: "17/04/2026", totalHours: 48, cumulative: 112 },
  { projectId: "p4", weekNumber: 18, year: 2026, fridayDate: "24/04/2026", totalHours: 35, cumulative: 147 },
  { projectId: "p4", weekNumber: 19, year: 2026, fridayDate: "01/05/2026", totalHours: 28, cumulative: 175 },
  { projectId: "p4", weekNumber: 20, year: 2026, fridayDate: "08/05/2026", totalHours: 17, cumulative: 192 },
  { projectId: "p4", weekNumber: 21, year: 2026, fridayDate: "15/05/2026", totalHours: 0,  cumulative: 192 },
  { projectId: "p4", weekNumber: 22, year: 2026, fridayDate: "22/05/2026", totalHours: 0,  cumulative: 192 },
]

export const TASK_STATUSES = [
  { value: "TODO",        label: "To do",       color: "gray" },
  { value: "IN_PROGRESS", label: "In progress",  color: "blue" },
  { value: "BLOCKED",     label: "Blocked",      color: "red" },
  { value: "DONE",        label: "Done",         color: "green" },
  { value: "DEFERRED",    label: "Deferred",     color: "purple" },
]

export const TASK_PRIORITIES = [
  { value: "HIGH",   label: "High",   dot: "#EF4444" },
  { value: "MEDIUM", label: "Medium", dot: "#F59E0B" },
  { value: "LOW",    label: "Low",    dot: "#22C55E" },
]

export const getProjectHours = (projectId) =>
  WEEKLY_EFFORT.filter(e => e.projectId === projectId)
    .reduce((sum, e) => sum + e.totalHours, 0)

export const getProjectEffortByWeek = (projectId) =>
  WEEKLY_EFFORT.filter(e => e.projectId === projectId)
    .sort((a, b) => a.weekNumber - b.weekNumber)

export const getLatestWeeks = (n = 8) => {
  const all = [...new Set(WEEKLY_EFFORT.map(e => e.weekNumber))].sort((a, b) => b - a)
  return all.slice(0, n).reverse()
}

export const getConfirmations = (projectId, weekNumber, year) =>
  CONFIRMATIONS.filter(c => c.projectId === projectId && c.weekNumber === weekNumber && c.year === year)

export const getConfirmationHistory = (projectId, currentWeek, currentYear) => {
  const past = CONFIRMATIONS.filter(c =>
    c.projectId === projectId && !(c.weekNumber === currentWeek && c.year === currentYear))
  const grouped = {}
  past.forEach(c => {
    const key = `${c.year}-${c.weekNumber}`
    if (!grouped[key]) grouped[key] = { weekNumber: c.weekNumber, year: c.year, entries: [] }
    grouped[key].entries.push(c)
  })
  return Object.values(grouped).sort((a, b) => b.weekNumber - a.weekNumber)
}

export const getFridayOfWeek = (weekNumber, year) => {
  const jan1 = new Date(year, 0, 1)
  const day = jan1.getDay()
  const toMonday = day <= 1 ? 1 - day : 8 - day
  const monday = new Date(jan1)
  monday.setDate(jan1.getDate() + toMonday + (weekNumber - 1) * 7)
  const friday = new Date(monday)
  friday.setDate(monday.getDate() + 4)
  return friday.toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric' })
}
