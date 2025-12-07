"use client"

import { Modal, Button } from "antd"
import { ExclamationCircleOutlined } from "@ant-design/icons"

interface DeleteConfirmDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  description: string
  onConfirm: () => void
}

export function DeleteConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  onConfirm,
}: DeleteConfirmDialogProps) {
  const handleCancel = () => {
    onOpenChange(false)
  }

  const handleOk = () => {
    onConfirm()
  }

  return (
    <Modal
      open={open}
      onCancel={handleCancel}
      onOk={handleOk}
      centered
      closable={false}
      okText="Delete"
      cancelText="Cancel"
      okButtonProps={{
        className:
          "bg-destructive text-destructive-foreground hover:bg-destructive/90",
      }}
      cancelButtonProps={{
        className: "hover:bg-muted",
      }}
      className="rounded-lg"
    >
      <div className="flex gap-3">
        <ExclamationCircleOutlined className="text-red-500 text-xl mt-1" />
        <div>
          <h2 className="text-lg font-semibold">{title}</h2>
          <p className="text-muted-foreground mt-1">{description}</p>
        </div>
      </div>
    </Modal>
  )
}