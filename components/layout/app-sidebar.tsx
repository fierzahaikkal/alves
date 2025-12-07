"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useState } from "react"

import { Menu, Button as AntButton, Avatar } from "antd"
import {
  AppstoreOutlined,
  ShoppingOutlined,
  FileTextOutlined,
  TeamOutlined,
  LogoutOutlined,
  MoonOutlined,
  SunOutlined,
  LeftOutlined,
  RightOutlined,
} from "@ant-design/icons"

import { useAuth } from "@/contexts/auth-context"
import { cn } from "@/lib/utils"
import type { UserRole } from "@/types"

interface NavItem {
  title: string
  href: string
  icon: React.ReactNode
  allowedRoles: UserRole[]
}

const navItems: NavItem[] = [
  {
    title: "Dashboard",
    href: "/dashboard",
    icon: <AppstoreOutlined />,
    allowedRoles: ["admin", "operation", "sales"],
  },
  {
    title: "Items",
    href: "/items",
    icon: <ShoppingOutlined />,
    allowedRoles: ["admin", "sales"],
  },
  {
    title: "User Management",
    href: "/users",
    icon: <TeamOutlined />,
    allowedRoles: ["admin", "operation"],
  },
  {
    title: "Log Activity",
    href: "/logs",
    icon: <FileTextOutlined />,
    allowedRoles: ["admin"],
  },
]

const menuStyle = {
  background: "transparent",
}

const menuItemStyle = {
  background: "transparent",
}

export function AppSidebar() {
  const pathname = usePathname()
  const { user, logout, hasPermission } = useAuth()
  const [collapsed, setCollapsed] = useState(false)

  const filteredNavItems = navItems.filter(item => hasPermission(item.allowedRoles))

  return (
    <aside
      className={cn(
        "flex flex-col h-screen border-r border-sidebar-border transition-all duration-300",
        collapsed ? "w-20" : "w-64",
      )}
    >
      <div className="flex items-center justify-center border-b border-sidebar-border px-4">
        {collapsed ? (
          <div className="flex items-center justify-center w-20 h-20">
            <img src="/Alner_logo.svg" alt="logo" className="w-16 h-16 object-contain" />
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center">
            <div className="flex items-center justify-center w-32 h-32">
              <img src="/Alner_logo.svg" alt="logo" className="w-32 h-32 object-contain" />
            </div>
          </div>
        )}
      </div>

      <nav className="flex-1 overflow-y-auto py-4 overflow-hidden">
        <Menu
          mode="inline"
          inlineCollapsed={collapsed}
          selectedKeys={[pathname]}
          style={menuStyle}
          items={filteredNavItems.map(item => ({
            key: item.href,
            icon: item.icon,
            label: <Link href={item.href}>{item.title}</Link>,
            style: menuItemStyle,
          }))}
        />
      </nav>
      {user && (
        <div
          className={cn(
            "flex items-center gap-3 px-3 py-2 bg-sidebar-accent/50",
            collapsed && "justify-center",
          )}
        >
          {!collapsed && (
            <Avatar className="bg-primary text-primary-foreground">
              {user.name.charAt(0).toUpperCase()}
            </Avatar>
          )}
          {!collapsed && (
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium text-sidebar-foreground truncate">
                {user.name}
              </p>
              <p className="text-xs text-muted-foreground capitalize">{user.role_name}</p>
            </div>
          )}
          <AntButton
            type="text"
            className={cn(
              "flex items-center gap-3 hover:bg-destructive",
              collapsed && "justify-center",
            )}
            onClick={logout}
          >
            <LogoutOutlined />
            {!collapsed}
          </AntButton>
        </div>
      )}
      <div className="p-2 space-y-2">

        <AntButton
          type="text"
          className="w-full flex justify-center text-sidebar-foreground hover:bg-sidebar-accent"
          onClick={() => setCollapsed(!collapsed)}
        >
          {collapsed ? <RightOutlined /> : <LeftOutlined />}
        </AntButton>
      </div>
    </aside>
  )
}