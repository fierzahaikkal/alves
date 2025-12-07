"use client"

import { useState } from "react"
import { Card, Typography } from "antd"
import { FolderOpenOutlined } from "@ant-design/icons"
import { LogTreeView } from "@/components/logs/log-tree-view"
import { LogViewer } from "@/components/logs/log-viewer"
import { mockLogFiles, type LogFile } from "@/lib/mock-logs"
import { ProtectedRoute } from "@/components/protected-route"

const { Title, Paragraph } = Typography

export default function LogsPage() {
  const [selectedFile, setSelectedFile] = useState<LogFile | null>(null)

  return (
    <ProtectedRoute allowedRoles={["admin"]}>
      <div className="space-y-6 h-[calc(100vh-7rem)]">
        <div>
          <Title level={2} className="mb-0!">Log Activity</Title>
          <Paragraph type="secondary" className="mt-1">
            View and search through system logs
          </Paragraph>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[280px_1fr] gap-6 h-[calc(100%-5rem)]">
          <Card className="overflow-hidden p-0! h-full">
            <div className="p-3 border-b flex items-center gap-2">
              <FolderOpenOutlined className="text-base" />
              <h3 className="font-medium text-sm m-0">Log Files</h3>
            </div>

            <div className="p-2 overflow-y-auto h-[calc(100%-3rem)]">
              <LogTreeView
                files={mockLogFiles}
                selectedFile={selectedFile}
                onSelectFile={setSelectedFile}
              />
            </div>
          </Card>

          <Card className="overflow-y-auto flex flex-col p-0! h-full">
            <LogViewer file={selectedFile} />
          </Card>
        </div>
      </div>
    </ProtectedRoute>
  )
}