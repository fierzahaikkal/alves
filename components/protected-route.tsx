"use client";

import type { ReactNode } from "react";
import type { UserRole } from "@/types";
import Link from "next/link";
import { useAuth } from "@/contexts/auth-context";

import { Result, Button } from "antd";
import { StopOutlined } from "@ant-design/icons";

interface ProtectedRouteProps {
  children: ReactNode;
  allowedRoles: UserRole[];
}

export function ProtectedRoute({ children, allowedRoles }: ProtectedRouteProps) {
  const { hasPermission, user } = useAuth();

  const isUnauthorized = !hasPermission(allowedRoles);
  if (isUnauthorized) {
    const roleInfo = user?.role_name
      ? `Your current role_name is ${user.role_name}.`
      : "";

    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
        <Result
          icon={
            <div className="w-20 h-20 bg-red-500/10 rounded-full flex items-center justify-center mb-2">
              <StopOutlined className="text-red-500 text-4xl" />
            </div>
          }
          status="403"
          title="Access Denied"
          subTitle={
            <span>
              You don't have permission to access this page. {roleInfo}
            </span>
          }
          extra={
            <Button type="primary">
              <Link href="/dashboard">Go to Dashboard</Link>
            </Button>
          }
        />
      </div>
    );
  }

  return <>{children}</>;
}