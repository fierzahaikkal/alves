"use client"

import { useState, useMemo } from "react"
import {
  SearchOutlined,
  ArrowUpOutlined,
  ArrowDownOutlined,
  DollarOutlined,
  CalendarOutlined,
} from "@ant-design/icons"
import { Input, Select, Table, Tag, Card } from "antd"
import type { ColumnsType } from "antd/es/table"

import { StatCard } from "./stat-card"
import { BuySellPopover } from "./buy-sell-popover"
import { ItemBuySell } from "@/types"
import {
  useTransactions,
  useTransactionSummary,
  useMonthlySummary
} from "@/hooks/use-api"

type FilterType = "all" | "expenses" | "earnings" | "month-expenses" | "month-earnings"

export function ItemBuySellTab() {
  const [search, setSearch] = useState("")
  const [typeFilter, setTypeFilter] = useState<string>("all")
  const [activeFilter, setActiveFilter] = useState<FilterType>("all")

  const { data: summary } = useTransactionSummary()
  const now = new Date()
  const year = String(now.getFullYear())
  const month = String(now.getMonth() + 1)

  const { data: monthly } = useMonthlySummary(year, month)

  const { data: transactionsData, isLoading } = useTransactions({})

  const transactions = transactionsData?.data || []

  const stats = useMemo(() => {
    return {
      totalExpenses: summary?.total_buy_amount || 0,
      totalEarnings: summary?.total_sell_amount || 0,
      monthExpenses: monthly?.total_buy_amount || 0,
      monthEarnings: monthly?.total_sell_amount || 0,
    }
  }, [summary, monthly])

  const filteredTransactions = useMemo(() => {
    let result = [...transactions]

    if (search) {
      const s = search.toLowerCase()
      result = result.filter(
        t =>
          t.item_name?.toLowerCase().includes(s) ||
          t.category?.toLowerCase().includes(s)
      )
    }

    if (typeFilter !== "all") {
      result = result.filter(t => t.detail === typeFilter)
    }

    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)

    if (activeFilter === "expenses") {
      result = result.filter(t => t.detail === "buy")
    }

    if (activeFilter === "earnings") {
      result = result.filter(t => t.detail === "sell")
    }

    if (activeFilter === "month-expenses") {
      result = result.filter(
        t => t.detail === "buy" && new Date(t.created_at) >= startOfMonth
      )
    }

    if (activeFilter === "month-earnings") {
      result = result.filter(
        t => t.detail === "sell" && new Date(t.created_at) >= startOfMonth
      )
    }

    result.sort(
      (a, b) =>
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    )

    return result
  }, [transactions, search, typeFilter, activeFilter])

  const formatPrice = (price: number) =>
    new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
    }).format(price)

  const columns: ColumnsType<ItemBuySell> = [
    {
      title: "Type",
      dataIndex: "detail",
      width: 100,
      render: (_, record) => (
        <Tag color={record.detail === "buy" ? "red" : "green"} className="flex items-center gap-1">
          {record.detail === "buy" ? <ArrowDownOutlined /> : <ArrowUpOutlined />}
          {record.detail === "buy" ? "Buy" : "Sell"}
        </Tag>
      ),
    },
    {
      title: "Image",
      dataIndex: "item",
      width: 80,
      render: item => (
        <img
          src={item?.image_url || "/placeholder.svg"}
          alt={item?.name || "Item"}
          className="w-10 h-10 object-cover rounded-md"
        />
      ),
    },
    {
      title: "Item Name",
      dataIndex: ["item", "name"],
      render: (_, record) => (
        <BuySellPopover transaction={record}>
          <span className="font-medium cursor-pointer">{record.item_name || "Unknown Item"}</span>
        </BuySellPopover>
      ),
    },
    {
      title: "Category",
      dataIndex: ["item", "category", "name"],
      className: "hidden md:table-cell",
      render: cat => <span className="text-muted-foreground">{cat}</span>,
    },
    {
      title: "Quantity",
      dataIndex: "quantity",
      align: "right",
      render: (q, record) => (
        <span className={record.detail === "buy" ? "text-red-600" : "text-green-600"}>
          {record.detail === "buy" ? "+" : "-"}
          {q}
        </span>
      ),
    },
    {
      title: "Price",
      dataIndex: "price",
      align: "right",
      render: (price, record) => (
        <span className={record.detail === "buy" ? "text-red-600" : "text-green-600"}>
          {formatPrice(price)}
        </span>
      ),
    },
    {
      title: "Stock Left",
      dataIndex: ["item", "stock"],
      className: "hidden lg:table-cell",
      render: (_, record) => `${record.stock_left ?? "-"} ${record.unit ?? ""}`,
    },
    {
      title: "Date",
      dataIndex: "created_at",
      className: "hidden md:table-cell text-muted-foreground",
      render: (date: string) =>
        new Date(date).toLocaleDateString("id-ID", {
          month: "short",
          day: "numeric",
          year: "numeric",
        }),
    },
  ]

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Expenses"
          value={formatPrice(stats.totalExpenses)}
          icon={ArrowDownOutlined}
          variant="destructive"
          isActive={activeFilter === "expenses"}
          onClick={() =>
            setActiveFilter(activeFilter === "expenses" ? "all" : "expenses")
          }
        />
        <StatCard
          title="Total Earnings"
          value={formatPrice(stats.totalEarnings)}
          icon={ArrowUpOutlined}
          variant="primary"
          isActive={activeFilter === "earnings"}
          onClick={() =>
            setActiveFilter(activeFilter === "earnings" ? "all" : "earnings")
          }
        />
        <StatCard
          title="Monthly Expenses"
          value={formatPrice(stats.monthExpenses)}
          icon={CalendarOutlined}
          variant="warning"
          isActive={activeFilter === "month-expenses"}
          onClick={() =>
            setActiveFilter(
              activeFilter === "month-expenses" ? "all" : "month-expenses"
            )
          }
        />
        <StatCard
          title="Monthly Earnings"
          value={formatPrice(stats.monthEarnings)}
          icon={DollarOutlined}
          variant="default"
          isActive={activeFilter === "month-earnings"}
          onClick={() =>
            setActiveFilter(
              activeFilter === "month-earnings" ? "all" : "month-earnings"
            )
          }
        />
      </div>

      <Card className="mb-4!">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm text-muted-foreground">Net Profit (All Time)</p>
            <p
              className={`text-lg font-semibold ${stats.totalEarnings - stats.totalExpenses >= 0
                ? "text-green-600"
                : "text-red-600"
                }`}
            >
              {formatPrice(stats.totalEarnings - stats.totalExpenses)}
            </p>
          </div>

          <div className="text-right">
            <p className="text-sm text-muted-foreground">This Month</p>
            <p
              className={`text-lg font-semibold ${stats.monthEarnings - stats.monthExpenses >= 0
                ? "text-green-600"
                : "text-red-600"
                }`}
            >
              {formatPrice(stats.monthEarnings - stats.monthExpenses)}
            </p>
          </div>
        </div>
      </Card>

      <Card>
        <div className="flex items-center gap-4 mb-4">
          <Input
            placeholder="Search items..."
            prefix={<SearchOutlined />}
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={{ width: 250 }}
          />

          <Select
            value={typeFilter}
            onChange={val => setTypeFilter(val)}
            style={{ width: 150 }}
            options={[
              { value: "all", label: "All" },
              { value: "buy", label: "Buy" },
              { value: "sell", label: "Sell" },
            ]}
          />
        </div>

        <Table
          loading={isLoading}
          dataSource={filteredTransactions}
          columns={columns}
          rowKey="id"
        />
      </Card>
    </div>
  )
}
