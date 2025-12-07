"use client"

import type { User } from "@/types"
import type { ReactNode } from "react"
import { Popover, Badge } from "antd"
import {
  MailOutlined,
  SafetyCertificateOutlined,
  CalendarOutlined,
} from "@ant-design/icons"

interface UserPopoverProps {
  user: User
  children: ReactNode
}

export function UserPopover({ user, children }: UserPopoverProps) {
  const getRoleBadge = (role_name?: string) => {
    const colors: Record<string, string> = {
      admin: "bg-red-500/10 text-red-600 border-red-500/20",
      operation: "bg-blue-500/10 text-blue-600 border-blue-500/20",
      sales: "bg-green-500/10 text-green-600 border-green-500/20",
    }

    const label = role_name
      ? role_name.charAt(0).toUpperCase() + role_name.slice(1)
      : "Unknown"

    return (
      <Badge
        count={label}
        className={colors[role_name || ""] || "bg-gray-500/10 text-gray-700 border-gray-300"}
        style={{
          backgroundColor: "transparent",
          border: "1px solid rgba(0,0,0,0.1)",
        }}
      />
    )
  }

  const content = (
    <div className="w-80 space-y-4">
      <div className="flex items-center gap-4">
        <div className="w-14 h-14 rounded-full bg-primary flex items-center justify-center text-primary-foreground text-xl font-bold">
          {user.name.charAt(0).toUpperCase()}
        </div>

        <div>
          <h4 className="font-semibold text-lg">{user.name}</h4>
          {getRoleBadge(user.role_name)}
        </div>
      </div>

      <div className="space-y-3">
        <div className="flex items-center gap-3 text-sm">
          <MailOutlined className="text-muted-foreground text-base" />
          <span className="text-muted-foreground">Email:</span>
          <span className="font-medium">{user.email}</span>
        </div>

        <div className="flex items-center gap-3 text-sm">
          <SafetyCertificateOutlined className="text-muted-foreground text-base" />
          <span className="text-muted-foreground">Role ID:</span>
          <span className="font-medium">{user.role_id}</span>
        </div>

        <div className="pt-3 border-t space-y-2">
          <div className="flex items-center gap-3 text-sm">
            <CalendarOutlined className="text-muted-foreground text-base" />
            <span className="text-muted-foreground">Created:</span>
            <span>
              {new Date(user.created_at).toLocaleDateString("en-US", {
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </span>
          </div>

          <div className="flex items-center gap-3 text-sm">
            <CalendarOutlined className="text-muted-foreground text-base" />
            <span className="text-muted-foreground">Updated:</span>
            <span>
              {new Date(user.updated_at).toLocaleDateString("en-US", {
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </span>
          </div>
        </div>
      </div>
    </div>
  )

  return (
    <Popover content={content} trigger="click" placement="rightTop">
      {children}
    </Popover>
  )
}