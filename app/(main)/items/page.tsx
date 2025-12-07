"use client"

import { useState } from "react"
import { useSearchParams } from "next/navigation"
import { ProtectedRoute } from "@/components/protected-route"
import { ItemStockTab } from "@/components/items/item-stock-tab"
import { ItemBuySellTab } from "@/components/items/item-buy-sell-tab"
import { Tabs } from "antd"
import { AppstoreOutlined, ShoppingCartOutlined } from "@ant-design/icons"

export default function ItemsPage() {
  const searchParams = useSearchParams()
  const defaultTab = searchParams.get("tab") === "buy-sell" ? "buy-sell" : "stock"
  const [activeTab, setActiveTab] = useState(defaultTab)

  return (
    <ProtectedRoute allowedRoles={["admin", "sales"]}>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Items Management</h1>
          <p className="text-muted-foreground mt-1">
            Manage your warehouse inventory and transactions
          </p>
        </div>

        <Tabs
          activeKey={activeTab}
          onChange={setActiveTab}
          className="w-full"
          items={[
            {
              key: "stock",
              label: (
                <div className="flex items-center gap-2">
                  <AppstoreOutlined />
                  <span>Item Stock</span>
                </div>
              ),
              children: (
                <div className="mt-6">
                  <ItemStockTab />
                </div>
              ),
            },
            {
              key: "buy-sell",
              label: (
                <div className="flex items-center gap-2">
                  <ShoppingCartOutlined />
                  <span>Buy & Sell</span>
                </div>
              ),
              children: (
                <div className="mt-6">
                  <ItemBuySellTab />
                </div>
              ),
            },
          ]}
        />
      </div>
    </ProtectedRoute>
  )
}