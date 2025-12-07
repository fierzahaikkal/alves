"use client"

import { cn } from "@/lib/utils"
import type { ReactNode } from "react"
import { Card } from "antd"
import type { IconBaseProps } from "@ant-design/icons/lib/components/Icon"

interface StatCardProps {
  title: string
  value: string | number
  icon: (props: IconBaseProps) => ReactNode
  variant?: "default" | "primary" | "secondary" | "accent" | "warning" | "destructive"
  isActive?: boolean
  onClick?: () => void
}

const variantStyles = {
  default: "bg-card hover:bg-muted/50",
  primary: "bg-primary/10 hover:bg-primary/20 border-primary/20",
  secondary: "bg-secondary/10 hover:bg-secondary/20 border-secondary/20",
  accent: "bg-accent/50 hover:bg-accent/70 border-accent/30",
  warning: "bg-amber-500/10 hover:bg-amber-500/20 border-amber-500/20",
  destructive: "bg-destructive/10 hover:bg-destructive/20 border-destructive/20",
}

const iconStyles = {
  default: "bg-muted text-muted-foreground",
  primary: "bg-primary text-primary-foreground",
  secondary: "bg-secondary text-secondary-foreground",
  accent: "bg-accent text-accent-foreground",
  warning: "bg-amber-500 text-white",
  destructive: "bg-destructive text-destructive-foreground",
}

export function StatCard({ title, value, icon: Icon, variant = "default", isActive, onClick }: StatCardProps) {
  return (
    <Card
      className={cn(
        "cursor-pointer transition-all duration-200 rounded-xl",
        variantStyles[variant],
        isActive && "ring-2 ring-primary ring-offset-2"
      )}
      onClick={onClick}
    >
      <div className="p-4">
        <div className="flex items-center gap-4">
          <div className={cn("p-3 rounded-xl flex items-center justify-center", iconStyles[variant])}>
            <Icon style={{ fontSize: 20 }} />
          </div>
          <div>
            <p className="text-sm text-muted-foreground font-medium">{title}</p>
            <p className="text-md font-semibold">{value}</p>
          </div>
        </div>
      </div>
    </Card>
  )
}
