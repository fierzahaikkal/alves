"use client"

import { useState, useMemo } from "react"
import { useUsers, useCreateUser, useUpdateUser, useDeleteUser, mutate } from "@/hooks/use-api"
import type { User } from "@/types"
import {
  UserOutlined,
  TeamOutlined,
  SearchOutlined,
  EditOutlined,
  DeleteOutlined,
  BuildTwoTone
} from "@ant-design/icons"
import {
  Button,
  Card,
  Input,
  Select,
  Table,
  Tag,
  Avatar,
  Space,
  message,
} from "antd"
import { UserPopover } from "@/components/users/user-popover"
import { UserFormDialog } from "@/components/users/user-form-dialog"
import { DeleteConfirmDialog } from "@/components/items/delete-confirm-dialog"
import { ProtectedRoute } from "@/components/protected-route"
import { UserParams } from "@/lib/api-client"

const { Option } = Select

export default function UsersPage() {
  const [search, setSearch] = useState("")
  const [roleFilter, setRoleFilter] = useState<string>("all")
  const [formOpen, setFormOpen] = useState(false)
  const [editingUser, setEditingUser] = useState<User | null>(null)
  const [deleteUser, setDeleteUser] = useState<User | null>(null)
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)

  const params: UserParams = {
    page,
    limit: pageSize,
    search,
    role_id: roleFilter === "all" ? undefined : Number(roleFilter)
  }

  const { data, isLoading } = useUsers(params)
  const users = data?.data || []
  const total = data?.total || 0

  const createUser = useCreateUser()
  const updateUser = useUpdateUser()
  const deleteUserApi = useDeleteUser()

  const stats = useMemo(
    () => ({
      total: total,
      admins: users.filter((u) => u.role_name === "admin").length,
      operations: users.filter((u) => u.role_name === "operation").length,
      sales: users.filter((u) => u.role_name === "sales").length
    }),
    [users, total]
  )

  const getRoleTag = (role_name: string) => {
    const map: Record<string, { color: string; label: string }> = {
      admin: { color: "red", label: "Admin" },
      operation: { color: "blue", label: "Operation" },
      sales: { color: "green", label: "Sales" }
    }
    const item = map[role_name]
    return <Tag color={item?.color || "default"}>{item?.label || role_name}</Tag>
  }

  const handleSave = (values: Partial<User> & { password?: string }): void => {
    ; (async () => {
      try {
        if (values.id) {
          await updateUser(values.id, {
            name: (values.name as string) || "",
            email: (values.email as string) || "",
            password: values.password,
            role_id: (values.role_id as number) || 0
          })
          message.success("User updated successfully!")
          setEditingUser(null)
          setFormOpen(false)
          mutate(["users", JSON.stringify(params)])
          return
        }

        if (!values.name || !values.email || !values.password || !values.role_id) {
          message.error("Missing required fields for creating user")
          return
        }

        await createUser({
          name: values.name as string,
          email: values.email as string,
          password: values.password as string,
          role_id: values.role_id as number
        })

        message.success("User created successfully!")
        setFormOpen(false)
      } catch (err: any) {
        console.error("save user error", err)
        message.error(err?.message || "Failed to save user. Please try again.")
      }
    })()
  }

  const handleDelete = (): void => {
    if (!deleteUser) return
      ; (async () => {
        try {
          await deleteUserApi(deleteUser.id)
          message.success(`User "${deleteUser.name}" deleted successfully!`)
          setDeleteUser(null)
          mutate(["users", JSON.stringify(params)])
        } catch (err: any) {
          console.error("delete user error", err)
          message.error(err?.message || "Failed to delete user. Please try again.")
        }
      })()
  }

  const handleTableChange = (pagination: any) => {
    setPage(pagination.current)
    setPageSize(pagination.pageSize)
  }

  const columns = [
    {
      title: "Avatar",
      dataIndex: "name",
      width: 80,
      render: (name: string) => (
        <Avatar style={{ background: "var(--primary)" }}>
          {name?.charAt(0)?.toUpperCase()}
        </Avatar>
      )
    },
    {
      title: "Name",
      dataIndex: "name",
      render: (text: string, record: User) => (
        <UserPopover user={record}>
          <span className="cursor-pointer">{text}</span>
        </UserPopover>
      )
    },
    {
      title: "Email",
      dataIndex: "email"
    },
    {
      title: "Role",
      dataIndex: "role_name",
      render: (role_name: string) => getRoleTag(role_name)
    },
    {
      title: "Created",
      dataIndex: "created_at",
      className: "hidden md:table-cell",
      render: (date: string) =>
        new Date(date).toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
          year: "numeric"
        })
    },
    {
      title: "Updated",
      dataIndex: "updated_at",
      className: "hidden lg:table-cell",
      render: (date: string) =>
        new Date(date).toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
          year: "numeric"
        })
    },
    {
      title: "Actions",
      width: 100,
      render: (_: any, user: User) => (
        <Space>
          <Button
            type="text"
            icon={<EditOutlined />}
            onClick={(e) => {
              e.stopPropagation()
              setEditingUser(user)
              setFormOpen(true)
            }}
          />
          <Button
            danger
            type="text"
            icon={<DeleteOutlined />}
            onClick={(e) => {
              e.stopPropagation()
              setDeleteUser(user)
            }}
          />
        </Space>
      )
    }
  ]

  return (
    <ProtectedRoute allowedRoles={["admin", "operation"]}>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">User Management</h1>
          <p className="text-muted-foreground mt-1">Manage users and their roles</p>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <Card.Meta
              avatar={<TeamOutlined className="text-xl text-muted-foreground" />}
              title={<span className="text-muted-foreground text-sm">Total Users</span>}
              description={<div className="text-2xl font-bold mt-1">{stats.total}</div>}
            />
          </Card>

          <Card>
            <Card.Meta
              avatar={<BuildTwoTone twoToneColor="#ff4d4f" />}
              title={<span className="text-muted-foreground text-sm">Admins</span>}
              description={<div className="text-2xl font-bold mt-1">{stats.admins}</div>}
            />
          </Card>

          <Card>
            <Card.Meta
              avatar={<BuildTwoTone twoToneColor="#1890ff" />}
              title={<span className="text-muted-foreground text-sm">Operations</span>}
              description={<div className="text-2xl font-bold mt-1">{stats.operations}</div>}
            />
          </Card>

          <Card>
            <Card.Meta
              avatar={<BuildTwoTone twoToneColor="#52c41a" />}
              title={<span className="text-muted-foreground text-sm">Sales</span>}
              description={<div className="text-2xl font-bold mt-1">{stats.sales}</div>}
            />
          </Card>
        </div>

        <div className="flex flex-col sm:flex-row gap-4">
          <Input
            prefix={<SearchOutlined />}
            placeholder="Search users..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="flex-1"
          />

          <Select
            value={roleFilter}
            onChange={setRoleFilter}
            style={{ width: 160 }}
          >
            <Option value="all">All Roles</Option>
            <Option value="1">Admin</Option>
            <Option value="2">Operation</Option>
            <Option value="3">Sales</Option>
          </Select>

          <Button
            type="primary"
            icon={<UserOutlined />}
            onClick={() => {
              setEditingUser(null)
              setFormOpen(true)
            }}
          >
            New User
          </Button>
        </div>

        <Table
          rowKey="id"
          loading={isLoading}
          columns={columns}
          dataSource={users}
          onChange={handleTableChange}
          pagination={{
            current: page,
            pageSize: pageSize,
            total: total,
            showSizeChanger: true,
            showTotal: (total, range) => `${range[0]}-${range[1]} of ${total} users`,
            pageSizeOptions: ['10', '20', '50', '100']
          }}
        />

        <UserFormDialog
          open={formOpen}
          onOpenChange={(open) => setFormOpen(open)}
          user={editingUser}
          onSave={handleSave}
        />

        <DeleteConfirmDialog
          open={!!deleteUser}
          onOpenChange={(open) => {
            if (!open) setDeleteUser(null)
          }}
          title="Delete User"
          description={`Are you sure want to delete ${deleteUser?.name ?? ""}?`}
          onConfirm={handleDelete}
        />
      </div>
    </ProtectedRoute>
  )
}