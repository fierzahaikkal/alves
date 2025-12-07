"use client"

import { useState, useEffect } from "react"
import type { CreateUser, User, UserRole } from "@/types"

import {
  Modal,
  Input,
  Select,
  Form,
  Button,
  Typography,
  message,
} from "antd"

import {
  EyeInvisibleOutlined,
  EyeTwoTone,
  UserOutlined,
  MailOutlined,
  LockOutlined,
  TeamOutlined,
} from "@ant-design/icons"
import { useCreateUser, useUpdateUser } from "@/hooks/use-api"
import { useSWRConfig } from "swr"
import { api } from "@/lib/api-client"

const { Text } = Typography

interface UserFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  user?: User | null
  onSave: (user: Partial<User> & { password?: string }) => void
  isLoading?: boolean
}

export function UserFormDialog({ open, onOpenChange, user, onSave }: UserFormDialogProps) {
  const [form] = Form.useForm()
  const [roles, setRoles] = useState<{ id: number; name: string }[]>([])
  const [showPassword, setShowPassword] = useState(false)

  const createUser = useCreateUser()
  const updateUser = useUpdateUser()
  const { mutate } = useSWRConfig()

  useEffect(() => {
    api.role_name.getAll().then(setRoles).catch(() => { })
  }, [])

  useEffect(() => {
    if (user) {
      form.setFieldsValue({
        name: user.name,
        email: user.email,
        password: "",
        confirmPassword: "",
        role_id: String(user.role_id),
      })
    } else {
      form.resetFields()
    }
    setShowPassword(false)
  }, [user, open, form])

  const submit = async (values: CreateUser) => {
    const payload = {
      name: values.name,
      email: values.email,
      role_id: Number(values.role_id),
      ...({ password: values.password }),
    }

    try {
      if (user) {
        await updateUser(user.id, payload)
        message.success("User updated successfully!")
      } else {
        await createUser(payload)
        message.success("User created successfully!")
      }

      mutate(["users"]) // refresh table
      onOpenChange(false)
    } catch (err: any) {
      console.error("save user error", err)
      message.error(err?.message || "Failed to save user. Please try again.")
    }
  }


  return (
    <Modal
      open={open}
      onCancel={() => onOpenChange(false)}
      onOk={() => form.submit()}
      title={user ? "Edit User" : "Add New User"}
      okText={user ? "Update" : "Create"}
      className="sm:max-w-md"
      forceRender
    >
      <Form
        layout="vertical"
        form={form}
        onFinish={submit}
        className="space-y-4 py-4"
      >
        <Form.Item
          label="Name"
          name="name"
          rules={[{ required: true, message: "Name is required" }]}
        >
          <Input
            placeholder="Full name"
            prefix={<UserOutlined />}
          />
        </Form.Item>

        <Form.Item
          label="Email"
          name="email"
          rules={[
            { required: true, message: "Email is required" },
            { type: "email", message: "Invalid email format" },
          ]}
        >
          <Input
            placeholder="user@example.com"
            prefix={<MailOutlined />}
          />
        </Form.Item>

        <Form.Item
          label={
            <span>
              Password{" "}
              {user && (
                <span className="text-muted-foreground font-normal text-xs">
                  (leave empty to keep current)
                </span>
              )}
            </span>
          }
          name="password"
          rules={
            user
              ? []
              : [{ required: true, message: "Password is required" }]
          }
        >
          <Input.Password
            placeholder={user ? "•••••••" : "Enter password"}
            iconRender={(visible) =>
              visible ? <EyeTwoTone /> : <EyeInvisibleOutlined />
            }
            prefix={<LockOutlined />}
            visibilityToggle={{
              visible: showPassword,
              onVisibleChange: setShowPassword,
            }}
          />
        </Form.Item>

        <Form.Item
          label="Confirm Password"
          name="confirmPassword"
          dependencies={["password"]}
          rules={[
            ({ getFieldValue }) => ({
              validator(_, value) {
                if (!getFieldValue("password") && !user) {
                  return Promise.reject("Confirm password is required")
                }
                if (value !== getFieldValue("password")) {
                  return Promise.reject("Passwords do not match")
                }
                return Promise.resolve()
              },
            }),
          ]}
        >
          <Input.Password
            placeholder="Confirm password"
            iconRender={(visible) =>
              visible ? <EyeTwoTone /> : <EyeInvisibleOutlined />
            }
            prefix={<LockOutlined />}
            visibilityToggle={{
              visible: showPassword,
              onVisibleChange: setShowPassword,
            }}
          />
        </Form.Item>

        <Form.Item
          label="Role"
          name="role_id"
          rules={[{ required: true, message: "Role is required" }]}
        >
          <Select
            placeholder="Select role_name"
            suffixIcon={<TeamOutlined />}
            options={roles.map((role_name) => ({
              value: role_name.id.toString(),
              label: role_name.name,
            }))}
          />
        </Form.Item>
      </Form>
    </Modal>
  )
}