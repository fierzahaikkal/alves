"use client"

import { useAuth } from "@/contexts/auth-context"
import Link from "next/link"
import {
  AppstoreOutlined,
  UserOutlined,
  FileTextOutlined,
  ArrowDownOutlined,
  ArrowUpOutlined,
  DollarOutlined,
  ShoppingCartOutlined,
} from "@ant-design/icons"
import { Card } from "antd"

export default function DashboardPage() {
  const { user, hasPermission } = useAuth()

  const quickActions = [
    {
      title: "Manage Items",
      description: "Add, edit, or remove inventory items",
      href: "/items",
      icon: AppstoreOutlined,
      roles: ["admin", "sales"] as const,
    },
    {
      title: "View Logs",
      description: "Check system activity and errors",
      href: "/logs",
      icon: FileTextOutlined,
      roles: ["admin"] as const,
    },
    {
      title: "User Management",
      description: "Manage team members and roles",
      href: "/users",
      icon: UserOutlined,
      roles: ["admin", "operation"] as const,
    },
    {
      title: "Buy & Sell",
      description: "Track purchases and sales",
      href: "/items?tab=buy-sell",
      icon: ShoppingCartOutlined,
      roles: ["admin", "sales"] as const,
    },
  ]

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Welcome back, {user?.name}!</h1>
        <p className="text-muted-foreground mt-1">
          Here's what's happening with your warehouse today.
        </p>
      </div>

      <div>
        <h2 className="text-xl font-semibold mb-4">Quick Actions</h2>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {quickActions
            .filter((action) => hasPermission([...action.roles]))
            .map((action) => {
              const Icon = action.icon
              return (
                <Link key={action.title} href={action.href}>
                  <Card className="hover:shadow-sm shadow-green-400 transition-shadow cursor-pointer border-2! border-green-400! h-full">
                    <div className="pt-6 flex items-start gap-4">
                      <div className="p-2 rounded-lg bg-primary/10">
                        <Icon className="text-primary text-xl" />
                      </div>

                      <div>
                        <h3 className="font-semibold">{action.title}</h3>
                        <p className="text-sm text-muted-foreground mt-1">
                          {action.description}
                        </p>
                      </div>
                    </div>
                  </Card>
                </Link>
              )
            })}
        </div>
      </div>

      <Card className="bg-linear-to-r! from-green-100! to-green-50!">
        <div className="py-4 flex items-center gap-4">
          <div className="w-12 h-12 rounded-full bg-primary flex items-center justify-center text-primary-foreground text-lg font-bold">
            {user?.name.charAt(0).toUpperCase()}
          </div>

          <div>
            <p className="font-medium">{user?.email}</p>
            <p className="text-sm text-muted-foreground">
              Role:
              <span className="capitalize font-medium text-primary ml-1">
                {user?.role_name}
              </span>
            </p>
          </div>
        </div>
      </Card>
    </div>
  )
}