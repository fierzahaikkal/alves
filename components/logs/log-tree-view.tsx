"use client"

import { useState } from "react"
import { Tree } from "antd"
import type { DataNode } from "antd/es/tree"
import { FolderOutlined, FolderOpenOutlined, FileTextOutlined } from "@ant-design/icons"
import type { LogFile } from "@/lib/mock-logs"
import type { Key } from "react"

interface LogTreeViewProps {
  files: LogFile[]
  selectedFile: LogFile | null
  onSelectFile: (file: LogFile) => void
}

export function LogTreeView({ files, selectedFile, onSelectFile }: LogTreeViewProps) {
  const [expandedKeys, setExpandedKeys] = useState<Key[]>(["api", "error", "debug"])

  const groupByType = (type: string) =>
    files
      .filter((f) => f.type === type)
      .map<DataNode>((f) => ({
        key: f.path,
        title: (
          <div className="flex items-center justify-between w-full">
            <span className="truncate">{f.name}</span>
            <span className="text-xs text-muted-foreground">{f.size}</span>
          </div>
        ),
        icon: <FileTextOutlined />,
        selectable: true,
        data: f as unknown,
      }))

  const treeData: DataNode[] = [
    {
      key: "api",
      title: <span className="capitalize text-blue-500 font-medium">api</span>,
      icon: <FolderOutlined />,
      children: groupByType("api"),
    },
    {
      key: "error",
      title: <span className="capitalize text-red-500 font-medium">error</span>,
      icon: <FolderOutlined />,
      children: groupByType("error"),
    },
    {
      key: "debug",
      title: <span className="capitalize text-amber-500 font-medium">debug</span>,
      icon: <FolderOutlined />,
      children: groupByType("debug"),
    },
  ]

  const handleSelect = (_: Key[], info: { node: any }) => {
    const file = info.node?.data as LogFile | undefined
    if (file) onSelectFile(file)
  }

  const handleExpand = (keys: Key[], _info: any) => {
    setExpandedKeys(keys)
  }

  return (
    <div className="h-[400px] overflow-x-hidden pr-2">
      <Tree
        showIcon
        blockNode
        defaultExpandParent
        expandedKeys={expandedKeys}
        onExpand={handleExpand}
        onSelect={handleSelect}
        treeData={treeData}
        selectedKeys={selectedFile ? [selectedFile.path as Key] : []}
        className="space-y-1"
      />
    </div>
  )
}