"use client"

import { useState } from "react"
import { Card, Form, Input, Button } from "antd"
import {
  InboxOutlined,
  EyeInvisibleOutlined,
  EyeOutlined,
} from "@ant-design/icons"
import { useAuth } from "@/contexts/auth-context"

export function LoginPage() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState("")
  const [isLoading, setIsLoading] = useState(false)

  const { login } = useAuth()

  const handleSubmit = async () => {
    setError("")
    setIsLoading(true)

    try {
      await login(email, password)
    } catch {
      setError("Invalid email or password")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-linear-to-br from-green-200 to-green-50 p-4">
      <Card className="w-full max-w-md shadow-xl border-primary/20">
        <div className="text-center space-y-4 mb-6">
          <div className="mx-auto w-32 h-32 rounded-2xl flex items-center justify-center">
            <img src="/Alner_logo.svg" alt="logo" className="w-64 h-64 object-contain" />
          </div>
          <div>
            <h1 className="text-2xl font-bold">Alves</h1>
            <p className="text-muted-foreground mt-2">
              Alner Inventory System
            </p>
          </div>
        </div>

        <Form layout="vertical" onFinish={handleSubmit}>
          {error && (
            <div className="p-3 rounded-lg bg-destructive/10 text-destructive text-sm text-center mb-4">
              {error}
            </div>
          )}

          <Form.Item label="Email" required>
            <Input
              type="email"
              placeholder="admin@warehouse.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </Form.Item>

          <Form.Item label="Password" required>
            <div className="relative">
              <Input
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                suffix={
                  showPassword ? (
                    <EyeInvisibleOutlined
                      className="cursor-pointer text-muted-foreground hover:text-foreground"
                      onClick={() => setShowPassword(false)}
                    />
                  ) : (
                    <EyeOutlined
                      className="cursor-pointer text-muted-foreground hover:text-foreground"
                      onClick={() => setShowPassword(true)}
                    />
                  )
                }
              />
            </div>
          </Form.Item>

          <Button
            variant="solid"
            htmlType="submit"
            className="w-full"
            loading={isLoading}
            color="cyan"
          >
            {isLoading ? "Signing in..." : "Sign In"}
          </Button>
        </Form>
      </Card>
    </div>
  )
}