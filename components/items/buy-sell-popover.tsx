"use client"

import type { ItemBuySell } from "@/types"
import { Popover } from "antd"
import { Badge } from "antd"
import type { ReactNode } from "react"
import { TrendingUp, TrendingDown } from "lucide-react"

interface BuySellPopoverProps {
  transaction: ItemBuySell
  children: ReactNode
}

export function BuySellPopover({ transaction, children }: BuySellPopoverProps) {
  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR" }).format(price)
  }

  const isBuy = transaction.detail === "buy"

  return (
    <Popover
      content={
        <div className="w-80 space-y-4">
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-lg ${isBuy ? "bg-red-500/10" : "bg-green-500/10"}`}>
              {isBuy ? (
                <TrendingDown className="h-5 w-5 text-red-600" />
              ) : (
                <TrendingUp className="h-5 w-5 text-green-600" />
              )}
            </div>

            <Badge
              color={isBuy ? "red" : "green"}
              text={isBuy ? "Purchase" : "Sale"}
            />
          </div>

          {transaction && (
            <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
              <img
                src={transaction.image_url || "/placeholder.svg"}
                alt={transaction.item_name}
                className="w-12 h-12 object-cover rounded-md"
              />
              <div>
                <p className="font-medium">{transaction.item_name}</p>
                <p className="text-sm text-muted-foreground">{transaction.category || "Unknown"}</p>
              </div>
            </div>
          )}

          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <p className="text-muted-foreground">Quantity</p>
                <p className="font-medium text-lg">
                  {isBuy ? "+" : "-"}
                  {transaction.quantity} {transaction.unit || "pcs"}
                </p>
              </div>
              <div>
                <p className="text-muted-foreground">Total Price</p>
                <p className={`font-medium text-lg ${isBuy ? "text-red-600" : "text-green-600"}`}>
                  {formatPrice(transaction.price)}
                </p>
              </div>
            </div>

            <div className="text-sm">
              <p className="text-muted-foreground">Unit Price</p>
              <p className="font-medium">
                {formatPrice(Math.round(transaction.price / transaction.quantity))}
              </p>
            </div>

            {transaction && (
              <div className="text-sm">
                <p className="text-muted-foreground">Current Stock</p>
                <p className="font-medium">
                  {transaction.stock_left} {transaction.unit}
                </p>
              </div>
            )}

            <div className="pt-2 border-t">
              <p className="text-xs text-muted-foreground">Transaction Date</p>
              <p className="text-sm">
                {new Date(transaction.created_at).toLocaleDateString("id-ID", {
                  year: "numeric",
                  month: "long",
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
