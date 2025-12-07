export interface LogFile {
  name: string
  type: "api" | "error" | "debug"
  date: string
  path: string
  size: string
}

export interface LogEntry {
  timestamp: string
  level: "INFO" | "WARN" | "ERROR" | "DEBUG"
  message: string
  details?: string
}

const generateDates = () => {
  const dates = []
  for (let i = 0; i < 7; i++) {
    const date = new Date()
    date.setDate(date.getDate() - i)
    dates.push(date.toISOString().split("T")[0])
  }
  return dates
}

const dates = generateDates()

export const mockLogFiles: LogFile[] = [
  ...dates.map((date, i) => ({
    name: `api-${date}.log`,
    type: "api" as const,
    date,
    path: `/logs/api/api-${date}.log`,
    size: `${Math.floor(Math.random() * 500 + 100)}KB`,
  })),
  ...dates.map((date, i) => ({
    name: `error-${date}.log`,
    type: "error" as const,
    date,
    path: `/logs/error/error-${date}.log`,
    size: `${Math.floor(Math.random() * 100 + 10)}KB`,
  })),
  ...dates.map((date, i) => ({
    name: `debug-${date}.log`,
    type: "debug" as const,
    date,
    path: `/logs/debug/debug-${date}.log`,
    size: `${Math.floor(Math.random() * 800 + 200)}KB`,
  })),
]

export const generateMockLogContent = (type: "api" | "error" | "debug", date: string): LogEntry[] => {
  const entries: LogEntry[] = []
  const count = type === "api" ? 300 : type === "error" ? 100 : 80

  const apiMessages = [
    "GET /api/items - 200 OK (45ms)",
    "POST /api/items - 201 Created (120ms)",
    "PUT /api/items/123 - 200 OK (89ms)",
    "DELETE /api/items/456 - 204 No Content (34ms)",
    "GET /api/users - 200 OK (67ms)",
    "POST /api/auth/login - 200 OK (234ms)",
    "GET /api/categories - 200 OK (23ms)",
    "POST /api/items/bulk - 201 Created (456ms)",
    "GET /api/reports/inventory - 200 OK (890ms)",
    "PUT /api/users/profile - 200 OK (78ms)",
  ]

  const errorMessages = [
    "Database connection timeout after 30000ms",
    "Failed to parse JSON: Unexpected token at position 145",
    "Authentication failed: Invalid token signature",
    "Rate limit exceeded for IP 192.168.1.100",
    "File upload failed: Maximum size exceeded (10MB)",
    "Foreign key constraint violation on table items",
    "Memory allocation failed: Out of heap space",
    "SSL certificate verification failed",
    "Socket connection reset by peer",
    "Duplicate entry for unique constraint email",
  ]

  const debugMessages = [
    "Initializing database connection pool (max: 20)",
    "Cache invalidated for key: items_list_page_1",
    "Processing background job: inventory_sync_123",
    "WebSocket connection established: client_456",
    "Garbage collection completed (freed: 128MB)",
    "Loading configuration from environment",
    "Starting scheduled task: daily_report_generation",
    "Compressing response payload (ratio: 0.45)",
    "Query execution plan optimized for items_search",
    "Session token refreshed for user: admin@warehouse.com",
  ]

  const messages = type === "api" ? apiMessages : type === "error" ? errorMessages : debugMessages
  const levels: LogEntry["level"][] =
    type === "api"
      ? ["INFO", "INFO", "INFO", "WARN"]
      : type === "error"
        ? ["ERROR", "ERROR", "WARN", "ERROR"]
        : ["DEBUG", "DEBUG", "INFO", "DEBUG"]

  for (let i = 0; i < count; i++) {
    const hour = Math.floor(Math.random() * 24)
    const minute = Math.floor(Math.random() * 60)
    const second = Math.floor(Math.random() * 60)

    entries.push({
      timestamp: `${date}T${hour.toString().padStart(2, "0")}:${minute.toString().padStart(2, "0")}:${second.toString().padStart(2, "0")}.${Math.floor(
        Math.random() * 1000,
      )
        .toString()
        .padStart(3, "0")}Z`,
      level: levels[Math.floor(Math.random() * levels.length)],
      message: messages[Math.floor(Math.random() * messages.length)],
      details:
        Math.random() > 0.7
          ? `Request ID: ${Math.random().toString(36).substr(2, 9)} | User-Agent: Mozilla/5.0 | IP: 192.168.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}`
          : undefined,
    })
  }

  return entries.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
}
