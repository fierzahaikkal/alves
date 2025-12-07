"use client"

import { useState, useMemo } from "react"
import type { ItemStock } from "@/types"

import {
  useCategories,
  useStatuses,
  useItemStocks,
  useCreateItem,
  useUpdateItem,
  useDeleteItem
} from "@/hooks/use-api"

import {
  Input,
  Select,
  Button,
  Table,
  Tag,
  Switch,
  message,
  Tooltip
} from "antd"

import {
  PlusOutlined,
  SearchOutlined,
  EditOutlined,
  DeleteOutlined,
  CheckCircleOutlined,
  InboxOutlined,
  ClockCircleOutlined,
  CloseCircleOutlined
} from "@ant-design/icons"

import { StatCard } from "./stat-card"
import { ItemPopover } from "./item-popover"
import { ItemFormDialog } from "./item-form-dialog"
import { DeleteConfirmDialog } from "./delete-confirm-dialog"
import { ColumnsType } from "antd/es/table"

type FilterType = "all" | "recent" | "arrived" | "in-stock" | "out-of-stock"

export function ItemStockTab() {
  const [search, setSearch] = useState("")
  const [categoryFilter, setCategoryFilter] = useState<string>("all")
  const [activeFilter, setActiveFilter] = useState<FilterType>("all")
  const [formOpen, setFormOpen] = useState(false)
  const [editingItem, setEditingItem] = useState<ItemStock | null>(null)
  const [deleteItem, setDeleteItem] = useState<ItemStock | null>(null)
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [isSaving, setIsSaving] = useState<boolean>(false)

  const { data: categories, isLoading: categoriesLoading } = useCategories()
  const { data: statuses, isLoading: statusLoading } = useStatuses()

  const { data: itemsResponse, isLoading: itemsLoading, mutate: mutateItems } = useItemStocks({
    page,
    limit: pageSize,
    search: search || undefined,
    category_id: categoryFilter !== "all" ? Number(categoryFilter) : undefined
  })

  const createItem = useCreateItem()
  const updateItem = useUpdateItem()
  const deleteItemMutation = useDeleteItem()

  const items = itemsResponse?.data || []
  const totalItems = itemsResponse?.total || 0

  const stats = useMemo(() => {
    const now = new Date()
    const weekAgo = new Date(now.getTime() - 7 * 86400000)

    return {
      recent: items.filter(i => new Date(i.created_at) > weekAgo).length,
      arrived: items.filter(i => new Date(i.updated_at) > weekAgo).length,
      inStock: items.filter(i => i.stock > 0).length,
      outOfStock: items.filter(i => i.stock === 0).length
    }
  }, [items])

  const filteredItems = useMemo(() => {
    let result = items

    const now = new Date()
    const weekAgo = new Date(now.getTime() - 7 * 86400000)

    const filterMap: Record<FilterType, () => ItemStock[]> = {
      recent: () => result.filter(i => new Date(i.created_at) > weekAgo),
      arrived: () => result.filter(i => new Date(i.updated_at) > weekAgo),
      "in-stock": () => result.filter(i => i.stock > 0),
      "out-of-stock": () => result.filter(i => i.stock === 0),
      all: () => result
    }

    return filterMap[activeFilter]()
  }, [items, activeFilter])

  const handleSave = async (data: Partial<ItemStock> & { imageFile?: File }) => {
    setIsSaving(true)
    const formData = new FormData()

    if (data.name) formData.append("name", data.name)
    if (data.price !== undefined) formData.append("price", String(data.price))
    if (data.stock !== undefined) formData.append("stock", String(data.stock))
    if (data.unit) formData.append("unit", data.unit)
    if (data.is_catalog !== undefined) formData.append("is_catalog", String(data.is_catalog))
    if (data.status_id !== undefined) formData.append("status_id", String(data.status_id))
    if (data.category_id !== undefined) formData.append("category_id", String(data.category_id))

    if (data.imageFile) {
      formData.append("image", data.imageFile)
    }

    try {
      if (data.id) {
        await updateItem(data.id, formData)
        message.success("Item updated successfully")
      } else {
        await createItem(formData)
        message.success("Item created successfully")
      }

      await mutateItems()
      setFormOpen(false)
      setEditingItem(null)
    } catch (error: any) {
      console.error("Save error:", error)
      message.error(error.message || "Failed to save item")
    } finally {
      setIsSaving(false)
    }
  }



  const handleDelete = async () => {
    if (!deleteItem) return

    try {
      await deleteItemMutation(deleteItem.id)
      await mutateItems()
      setDeleteItem(null)
      message.success("Item deleted successfully")
    } catch (error: any) {
      message.error(error.message || "Failed to delete item")
      console.error("Delete error:", error)
    }
  }

  const handleCatalogToggle = async (id: string, value: boolean) => {
    const formData = new FormData()
    formData.append("is_catalog", String(value))

    try {
      await updateItem(id, formData)
      await mutateItems()
      message.success("Catalog status updated")
    } catch (error: any) {
      console.error("Catalog toggle error:", error)
      message.error(error.message || "Failed to update catalog status")
      await mutateItems()
    }
  }

  const handleTableChange = (pagination: any) => {
    setPage(pagination.current)
    setPageSize(pagination.pageSize)
  }

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR"
    }).format(price)
  }

  const getStatusName = (statusId: number) => {
    const status = statuses?.find(s => s.id === statusId)
    return status?.name || "Unknown"
  }

  const renderStatusTag = (statusId: number) => {
    const map: Record<number, string> = {
      1: "green",
      2: "orange",
      3: "red",
      4: "default"
    }
    const statusName = getStatusName(statusId)
    return <Tag color={map[statusId] || "default"}>{statusName}</Tag>
  }

  const columns: ColumnsType<ItemStock> = [
    {
      title: "Image",
      dataIndex: "image_url",
      width: 70,
      render: (url: string) => (
        <img src={url || undefined} className="w-10 h-10 rounded-md object-cover" />
      )
    },
    {
      title: "Name",
      dataIndex: "name",
      className: "font-medium",
      render: (text: string, row: ItemStock) => (
        <ItemPopover item={row}>
          <span className="cursor-pointer">{text}</span>
        </ItemPopover>
      )
    },
    {
      title: "Category",
      dataIndex: "category",
      responsive: ["md"],
      render: (cat: string | undefined) => cat
    },
    {
      title: "Price",
      dataIndex: "price",
      render: (v: number) => formatPrice(v)
    },
    {
      title: "Stock",
      dataIndex: "stock",
      render: (v: number, item: ItemStock) => (
        <span
          className={
            v === 0
              ? "text-red-600"
              : v < 10
                ? "text-amber-600"
                : ""
          }
        >
          {v} {item.unit}
        </span>
      )
    },
    {
      title: "Status",
      dataIndex: "status_id",
      responsive: ["lg"],
      render: (statusId: number) => renderStatusTag(statusId)
    },
    {
      title: "Catalog",
      dataIndex: "is_catalog",
      align: "center",
      render: (val: boolean, row: ItemStock) => (
        <Switch
          checked={val}
          onChange={checked => handleCatalogToggle(row.id, checked)}
        />
      )
    },
    {
      title: "Actions",
      width: 100,
      render: (_: any, row: ItemStock) => (
        <div className="flex gap-2">
          <Tooltip title="Edit">
            <Button
              type="text"
              icon={<EditOutlined />}
              onClick={e => {
                e.stopPropagation()
                setEditingItem(row)
                setFormOpen(true)
              }}
            />
          </Tooltip>

          <Tooltip title="Delete">
            <Button
              type="text"
              danger
              icon={<DeleteOutlined />}
              onClick={e => {
                e.stopPropagation()
                setDeleteItem(row)
              }}
            />
          </Tooltip>
        </div>
      )
    }
  ]

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Recently Added"
          value={stats.recent}
          icon={ClockCircleOutlined}
          variant="primary"
          isActive={activeFilter === "recent"}
          onClick={() =>
            setActiveFilter(activeFilter === "recent" ? "all" : "recent")
          }
        />
        <StatCard
          title="Arrived This Week"
          value={stats.arrived}
          icon={InboxOutlined}
          variant="secondary"
          isActive={activeFilter === "arrived"}
          onClick={() =>
            setActiveFilter(activeFilter === "arrived" ? "all" : "arrived")
          }
        />
        <StatCard
          title="In Stock"
          value={stats.inStock}
          icon={CheckCircleOutlined}
          variant="accent"
          isActive={activeFilter === "in-stock"}
          onClick={() =>
            setActiveFilter(activeFilter === "in-stock" ? "all" : "in-stock")
          }
        />
        <StatCard
          title="Out Of Stock"
          value={stats.outOfStock}
          icon={CloseCircleOutlined}
          variant="destructive"
          isActive={activeFilter === "out-of-stock"}
          onClick={() =>
            setActiveFilter(
              activeFilter === "out-of-stock" ? "all" : "out-of-stock"
            )
          }
        />
      </div>

      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex gap-3">
          <Input
            prefix={<SearchOutlined />}
            placeholder="Search items..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            allowClear
          />

          <Select
            value={categoryFilter}
            onChange={setCategoryFilter}
            className="w-40"
            loading={categoriesLoading}
            options={[
              { label: "All Categories", value: "all" },
              ...(categories?.map(c => ({ label: c.name, value: c.id.toString() })) || [])
            ]}
          />
        </div>

        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={() => {
            setEditingItem(null)
            setFormOpen(true)
          }}
        >
          Add Item
        </Button>
      </div>

      <Table
        rowKey="id"
        loading={itemsLoading}
        columns={columns}
        dataSource={filteredItems}
        onChange={handleTableChange}
        pagination={{
          current: page,
          pageSize: pageSize,
          total: totalItems,
          showSizeChanger: true,
          showTotal: (total, range) => `${range[0]}-${range[1]} of ${total} items`,
          pageSizeOptions: ['10', '20', '50', '100']
        }}
      />

      <ItemFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        item={editingItem}
        onSave={handleSave}
      />

      <DeleteConfirmDialog
        open={!!deleteItem}
        onOpenChange={(open) => {
          if (!open) setDeleteItem(null)
        }}
        title="Delete Item"
        description="This item will be permanently removed."
        onConfirm={handleDelete}
      />
    </div>
  )
}