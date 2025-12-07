"use client"

import type { ItemStock } from "@/types"
import { Popover } from "antd"
import { Badge } from "antd"
import type { ReactNode } from "react"

interface ItemPopoverProps {
  item: ItemStock
  children: ReactNode
}

export function ItemPopover({ item, children }: ItemPopoverProps) {
  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR" }).format(price)
  }

  const getStatusColor = (statusId: number) => {
    switch (statusId) {
      case 1:
        return "green"
      case 2:
        return "orange"
      case 3:
        return "red"
      default:
        return "gray"
    }
  }

  return (
    <Popover
      content={
        <div className="w-80 space-y-4">
          <div className="flex justify-center">
            <img
              src={item.image_url || "/placeholder.svg"}
              alt={item.name}
              className="w-24 h-24 object-cover rounded-lg border"
            />
          </div>

          <div className="space-y-3">
            <div>
              <h4 className="font-semibold text-lg">{item.name}</h4>
              <p className="text-sm text-muted-foreground">{item.category || "Unknown"}</p>
            </div>

            <div className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <p className="text-muted-foreground">Price</p>
                <p className="font-medium">{formatPrice(item.price)}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Stock</p>
                <p className="font-medium">
                  {item.stock} {item.unit}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-sm text-muted-foreground">Status:</span>
              <Badge color={getStatusColor(item.status_id)} text={item.status || "Unknown"} />
            </div>

            <div className="pt-2 border-t">
              <p className="text-xs text-muted-foreground">
                Updated by <span className="font-medium">{item.updater_name || "Unknown"}</span>
              </p>
              <p className="text-xs text-muted-foreground">
                {new Date(item.updated_at).toLocaleDateString("id-ID", {
                  year: "numeric",
                  month: "short",
                  day: "numeric",
                  hour: "2-digit",
                  minute: "2-digit"
                })}
              </p>
            </div>
          </div>
        </div>
      }
      placement="right"
    >
      {children}
    </Popover>
  )
}