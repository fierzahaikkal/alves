"use client"

import { useState, useMemo } from "react"
import { Input, Button, Badge, Empty } from "antd"
import { DownloadOutlined, ReloadOutlined, SearchOutlined, FileTextOutlined } from "@ant-design/icons"
import { cn } from "@/lib/utils"
import { type LogFile, type LogEntry, generateMockLogContent } from "@/lib/mock-logs"

interface LogViewerProps {
  file: LogFile | null
}

export function LogViewer({ file }: LogViewerProps) {
  const [search, setSearch] = useState("")
  const [refreshKey, setRefreshKey] = useState(0)

  const logEntries = useMemo(() => {
    if (!file) return []
    return generateMockLogContent(file.type, file.date)
  }, [file, refreshKey])

  const filteredEntries = useMemo(() => {
    if (!search) return logEntries
    const q = search.toLowerCase()
    return logEntries.filter(
      entry =>
        entry.message.toLowerCase().includes(q) ||
        entry.details?.toLowerCase().includes(q) ||
        entry.level.toLowerCase().includes(q)
    )
  }, [logEntries, search])

  const getLevelColor = (level: LogEntry["level"]) => {
    switch (level) {
      case "INFO":
        return "bg-blue-500/30 text-blue-600 border-blue-500/50"
      case "WARN":
        return "bg-amber-500/30 text-amber-600 border-amber-500/50"
      case "ERROR":
        return "bg-red-500/30 text-red-600 border-red-500/50"
      case "DEBUG":
        return "bg-gray-500/30 text-gray-600 border-gray-500/50"
      default:
        return "bg-gray-500/30 text-gray-600 border-gray-500/50"
    }
  }

  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp)
    return (
      date.toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false
      }) +
      "." +
      timestamp.split(".")[1]?.slice(0, 3)
    )
  }

  const handleDownload = () => {
    if (!file) return
    const content = filteredEntries
      .map(
        e =>
          `[${e.timestamp}] [${e.level}] ${e.message}${e.details ? "\n  " + e.details : ""
          }`
      )
      .join("\n")

    const blob = new Blob([content], { type: "text/plain" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = file.name
    a.click()
    URL.revokeObjectURL(url)
  }

  if (!file) {
    return (
      <div className="flex flex-col items-center justify-center h-full p-8 text-center text-muted-foreground">
        <FileTextOutlined className="text-5xl opacity-20 mb-4" />
        <h3 className="text-lg font-medium">No Log Selected</h3>
        <p className="text-sm mt-2">
          Select a log file from the tree view to display its contents
        </p>
      </div>
    )
  }

  return (
    <div className="flex flex-col h-full min-h-0">
      <div className="sticky top-0 z-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 border-b bg-muted/30 backdrop-blur supports-backdrop-filter:bg-muted/50">
        <div>
          <h3 className="font-semibold flex items-center gap-2">
            <FileTextOutlined className="text-base" />
            {file.name}
          </h3>
          <p className="text-sm text-muted-foreground mt-0.5">
            {filteredEntries.length} entries{" "}
            {search && `(filtered from ${logEntries.length})`}
          </p>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <Input
            prefix={<SearchOutlined className="text-muted-foreground" />}
            placeholder="Search logs..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="sm:w-64"
          />

          <Button
            icon={<ReloadOutlined />}
            onClick={() => setRefreshKey(k => k + 1)}
          />

          <Button
            icon={<DownloadOutlined />}
            onClick={handleDownload}
          />
        </div>
      </div>

      <div className="flex-1 min-h-0 overflow-y-auto">
        <div className="p-4 space-y-2 font-mono text-sm">
          {filteredEntries.length === 0 ? (
            <div className="py-12 text-center">
              <Empty description="No log entries found" />
            </div>
          ) : (
            filteredEntries.map((entry, index) => (
              <div
                key={index}
                className={cn(
                  "p-3 rounded-lg border bg-card transition-colors hover:bg-muted/30",
                  entry.level === "ERROR" &&
                  "border-red-500/20 bg-red-500/5"
                )}
              >
                <div className="flex flex-wrap items-start gap-2">
                  <span className="text-muted-foreground text-xs whitespace-nowrap">
                    {formatTimestamp(entry.timestamp)}
                  </span>

                  <Badge
                    count={entry.level}
                    className={cn(
                      "text-xs! px-2! py-0.5! border",
                      getLevelColor(entry.level)
                    )}
                    style={{ backgroundColor: "transparent" }}
                  />

                  <span className="flex-1 break-all">{entry.message}</span>
                </div>

                {entry.details && (
                  <div className="mt-2 text-xs text-muted-foreground pl-4 border-l-2 border-muted">
                    {entry.details}
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}