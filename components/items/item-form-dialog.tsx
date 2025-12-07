"use client"

import { useState, useEffect } from "react"
import { Modal, Input, InputNumber, Select, Switch, Button, Upload, Form, message } from "antd"
import { PlusOutlined, CloseCircleFilled } from "@ant-design/icons"
import type { ItemStock, Category, ItemStatus } from "@/types"
import { compressImage } from "@/lib/image-utils"
import { useCategories, useStatuses } from "@/hooks/use-api"

interface ItemFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  item?: ItemStock | null
  onSave: (item: Partial<ItemStock> & { imageFile?: File }) => void
  isLoading?: boolean
}

export function ItemFormDialog({ open, onOpenChange, item, onSave, isLoading = false }: ItemFormDialogProps) {
  const [formData, setFormData] = useState({
    name: "",
    price: "",
    stock: "",
    unit: "pcs",
    categoryId: "",
    statusId: "",
    isCatalog: true,
    imageUrl: "",
  })

  const [errors, setErrors] = useState<Record<string, string>>({})
  const [imageFile, setImageFile] = useState<File | null>(null)

  const { data: categoriesData, isLoading: categoriesLoading } = useCategories()
  const { data: statusesData, isLoading: statusesLoading } = useStatuses()

  const categories: Category[] = categoriesData || []
  const statuses: ItemStatus[] = statusesData || []

  useEffect(() => {
    if (!open) return
    if (item) {
      setFormData({
        name: item.name,
        price: (item.price / 100).toString(),
        stock: item.stock.toString(),
        unit: item.unit,
        categoryId: item.category_id.toString(),
        statusId: item.status_id.toString(),
        isCatalog: item.is_catalog,
        imageUrl: item.image_url,
      })
      setImageFile(null)
    } else {
      setFormData({
        name: "",
        price: "",
        stock: "",
        unit: "pcs",
        categoryId: "",
        statusId: "1",
        isCatalog: true,
        imageUrl: "",
      })
      setImageFile(null)
    }
    setErrors({})
  }, [item, open])

  const validate = () => {
    const newErrors: Record<string, string> = {}
    if (!formData.name.trim()) newErrors.name = "Name is required"
    if (!formData.price || Number.parseFloat(formData.price) <= 0) newErrors.price = "Valid price is required"
    if (!formData.stock || Number.parseInt(formData.stock) < 0) newErrors.stock = "Valid stock is required"
    if (!formData.categoryId) newErrors.categoryId = "Category is required"
    if (!formData.statusId) newErrors.statusId = "Status is required"
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleImageUpload = async (info: any) => {
    const file = info.file.originFileObj || info.file
    if (!file) return

    try {
      const compressed = await compressImage(file, 400, 0.7)
      setFormData(prev => ({ ...prev, imageUrl: compressed }))
      setImageFile(file)
    } catch (error) {
      message.error("Failed to process image")
      console.error(error)
    }
  }

  const handleSubmit = async () => {
    if (!validate()) return

    const dataToSave: Partial<ItemStock> & { imageFile?: File } = {
      id: item?.id,
      name: formData.name,
      price: Math.round(Number.parseFloat(formData.price) * 100),
      stock: Number.parseInt(formData.stock),
      unit: formData.unit,
      category_id: Number.parseInt(formData.categoryId),
      status_id: Number.parseInt(formData.statusId),
      is_catalog: formData.isCatalog,
      ...(item?.id && !imageFile && item.image_url ? { image_url: item.image_url } : {}),
    }
    if (imageFile) {
      dataToSave.imageFile = imageFile
    }
    onSave(dataToSave)
  }

  return (
    <Modal
      open={open}
      onCancel={() => onOpenChange(false)}
      onOk={handleSubmit}
      confirmLoading={isLoading}
      title={item ? "Edit Item" : "Add New Item"}
      okText={item ? "Update" : "Create"}
      className="sm:max-w-md"
    >
      <div className="space-y-4 py-4">
        <div className="flex flex-col items-center gap-3">
          <div className="relative w-32 h-32 border-2 border-dashed rounded-xl overflow-hidden bg-muted/50 flex items-center justify-center">
            {formData.imageUrl ? (
              <>
                <img
                  src={formData.imageUrl}
                  alt="Preview"
                  className="w-full h-full object-cover"
                />
                <button
                  type="button"
                  onClick={() => {
                    setFormData(prev => ({ ...prev, imageUrl: "" }))
                    setImageFile(null)
                  }}
                  className="absolute top-1 right-1 p-1 bg-red-600 text-white rounded-full"
                >
                  <CloseCircleFilled className="text-xs" />
                </button>
              </>
            ) : (
              <Upload
                accept="image/*"
                showUploadList={false}
                beforeUpload={() => false}
                onChange={handleImageUpload}
                disabled={isLoading}
              >
                <div className="cursor-pointer flex flex-col items-center gap-2 text-muted-foreground">
                  <PlusOutlined className="text-2xl" />
                  <span className="text-xs">Upload Image</span>
                </div>
              </Upload>
            )}
          </div>
        </div>

        <Form layout="vertical">
          <Form.Item label="Name" validateStatus={errors.name ? "error" : ""} help={errors.name}>
            <Input
              value={formData.name}
              onChange={e => setFormData(prev => ({ ...prev, name: e.target.value }))}
            />
          </Form.Item>

          <div className="grid grid-cols-2 gap-4">
            <Form.Item label="Price ($)" validateStatus={errors.price ? "error" : ""} help={errors.price}>
              <InputNumber
                className="w-full"
                value={Number(formData.price) || undefined}
                onChange={value => setFormData(prev => ({ ...prev, price: value?.toString() || "" }))}
                step={0.01}
              />
            </Form.Item>

            <Form.Item label="Stock" validateStatus={errors.stock ? "error" : ""} help={errors.stock}>
              <div className="flex gap-2">
                <InputNumber
                  className="w-full"
                  value={Number(formData.stock) || undefined}
                  onChange={value => setFormData(prev => ({ ...prev, stock: value?.toString() || "" }))}
                />
                <Input
                  className="w-20"
                  value={formData.unit}
                  onChange={e => setFormData(prev => ({ ...prev, unit: e.target.value }))}
                />
              </div>
            </Form.Item>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Form.Item label="Category" validateStatus={errors.categoryId ? "error" : ""} help={errors.categoryId}>
              <Select
                value={formData.categoryId}
                onChange={value => setFormData(prev => ({ ...prev, categoryId: value }))}
                placeholder="Select category"
                loading={categoriesLoading}
                options={categories.map(cat => ({ value: cat.id.toString(), label: cat.name }))}
              />
            </Form.Item>

            <Form.Item label="Status" validateStatus={errors.statusId ? "error" : ""} help={errors.statusId}>
              <Select
                value={formData.statusId}
                onChange={value => setFormData(prev => ({ ...prev, statusId: value }))}
                placeholder="Select status"
                loading={statusesLoading}
                options={statuses.map(st => ({ value: st.id.toString(), label: st.name }))}
              />
            </Form.Item>
          </div>

          <Form.Item label="Show in Catalog">
            <Switch
              checked={formData.isCatalog}
              onChange={checked => setFormData(prev => ({ ...prev, isCatalog: checked }))}
            />
          </Form.Item>
        </Form>
      </div>
    </Modal>
  )
}