import type { ItemStock, ItemBuySell, User, Category, ItemStatus } from "@/types"

const API_BASE_URL = process.env.API_URL || "http://localhost:8080/api"

interface ApiResponse<T> {
  data?: T
  message?: string
  error?: string
}

interface PaginatedResponse<T> {
  data: T[]
  total: number
  page: number
  limit: number
}

async function fetchApi<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const url = `${API_BASE_URL}${endpoint}`

  const defaultHeaders: HeadersInit = {}

  if (!(options.body instanceof FormData)) {
    defaultHeaders["Content-Type"] = "application/json"
  }

  if (typeof window !== "undefined") {
    const token = localStorage.getItem("alves_token")
    if (token) {
      defaultHeaders["Authorization"] = `Bearer ${token}`
    }
  }

  const response = await fetch(url, {
    ...options,
    headers: {
      ...defaultHeaders,
      ...options.headers,
    },
  })

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: "An error occurred" }))
    throw new Error(error.error || error.message || `HTTP error! status: ${response.status}`)
  }

  return response.json()
}

export const authApi = {
  login: async (email: string, password: string) => {
    const response = await fetchApi<{ token: string; user: User }>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    })

    if (typeof window !== "undefined" && response.token) {
      localStorage.setItem("alves_token", response.token)
    }

    return response
  },

  logout: () => {
    if (typeof window !== "undefined") {
      localStorage.removeItem("alves_token")
    }
  },

  getCurrentUser: () => {
    if (typeof window !== "undefined") {
      const userStr = localStorage.getItem("alves_user")
      return userStr ? JSON.parse(userStr) : null
    }
    return null
  },
}

export interface ItemStockParams {
  page?: number
  limit?: number
  search?: string
  category_id?: number
  is_catalog?: boolean
}

export const itemStockApi = {
  getAll: async (params: ItemStockParams = {}) => {
    const searchParams = new URLSearchParams()
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        searchParams.append(key, String(value))
      }
    })
    return fetchApi<PaginatedResponse<ItemStock>>(`/items?${searchParams.toString()}`)
  },

  getById: async (id: string) => {
    return fetchApi<ItemStock>(`/items/${id}`)
  },

  create: async (data: FormData) => {
    const token = typeof window !== "undefined" ? localStorage.getItem("alves_token") : null

    const response = await fetch(`${API_BASE_URL}/items`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body: data,
    })

    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: "An error occurred" }))
      throw new Error(error.error || "Failed to create item")
    }

    return response.json()
  },

  update: async (id: string, data: FormData) => {
    const token = typeof window !== "undefined" ? localStorage.getItem("alves_token") : null

    const response = await fetch(`${API_BASE_URL}/items/${id}`, {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body: data,
    })

    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: "An error occurred" }))
      throw new Error(error.error || "Failed to update item")
    }

    return response.json()
  },

  delete: async (id: string) => {
    return fetchApi<{ message: string }>(`/items/${id}`, {
      method: "DELETE",
    })
  },
}

export interface ItemBuySellParams {
  page?: number
  limit?: number
  detail?: "buy" | "sell"
  item_id?: string
}

export const itemBuySellApi = {
  getAll: async (params: ItemBuySellParams = {}) => {
    const searchParams = new URLSearchParams()
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        searchParams.append(key, String(value))
      }
    })
    return fetchApi<PaginatedResponse<ItemBuySell>>(`/transactions?${searchParams.toString()}`)
  },

  getById: async (id: string) => {
    return fetchApi<ItemBuySell>(`/transactions/${id}`)
  },

  buy: async (data: { item_id: string; quantity: number; price: number }) => {
    return fetchApi<{ id: string; message: string; stock_left: number }>("/transactions/buy", {
      method: "POST",
      body: JSON.stringify(data),
    })
  },

  sell: async (data: { item_id: string; quantity: number; price: number }) => {
    return fetchApi<{ id: string; message: string; stock_left: number }>("/transactions/sell", {
      method: "POST",
      body: JSON.stringify(data),
    })
  },

  getSummary: async () => {
    return fetchApi<{
      total_buy_amount: number
      total_sell_amount: number
      total_buy_quantity: number
      total_sell_quantity: number
      net_amount: number
    }>("/transactions/summary")
  },

  getMonthlySummary: async (year?: string, month?: string) => {
    const params = new URLSearchParams()
    if (year) params.append("year", year)
    if (month) params.append("month", month)
    return fetchApi<{
      year: string
      month: string
      total_buy_amount: number
      total_sell_amount: number
      total_buy_quantity: number
      total_sell_quantity: number
      net_amount: number
    }>(`/transactions/monthly?${params.toString()}`)
  },
}

export const categoryApi = {
  getAll: async () => {
    return fetchApi<Category[]>("/categories")
  },
}

export const statusApi = {
  getAll: async () => {
    return fetchApi<{ id: number; name: string }[]>("/statuses")
  },
}

export interface UserParams {
  page?: number
  limit?: number
  search?: string
  role_id?: number
}

export const userApi = {
  getAll: async (params: UserParams = {}) => {
    const searchParams = new URLSearchParams()
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        searchParams.append(key, String(value))
      }
    })
    return fetchApi<PaginatedResponse<User>>(`/users?${searchParams.toString()}`)
  },

  getById: async (id: string) => {
    return fetchApi<User>(`/users/${id}`)
  },

  create: async (data: { name: string; email: string; password: string; role_id: number }) => {
    return fetchApi<{ id: string; message: string }>("/users", {
      method: "POST",
      body: JSON.stringify(data),
    })
  },

  update: async (id: string, data: { name: string; email: string; password?: string; role_id: number }) => {
    return fetchApi<{ message: string }>(`/users/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    })
  },

  delete: async (id: string) => {
    return fetchApi<{ message: string }>(`/users/${id}`, {
      method: "DELETE",
    })
  },
}

export const roleApi = {
  getAll: async () => {
    return fetchApi<{ id: number; name: string }[]>("/roles")
  },
}

export function createItemFormData(item: {
  name: string
  price: number
  stock: number
  unit?: string
  is_catalog?: boolean
  status_id?: number
  category_id?: number
  image?: File
}): FormData {
  const formData = new FormData()

  formData.append("name", item.name)
  formData.append("price", String(item.price))
  formData.append("stock", String(item.stock))

  if (item.unit) formData.append("unit", item.unit)
  if (item.is_catalog !== undefined) formData.append("is_catalog", String(item.is_catalog))
  if (item.status_id) formData.append("status_id", String(item.status_id))
  if (item.category_id) formData.append("category_id", String(item.category_id))
  if (item.image) formData.append("image", item.image)

  return formData
}

export const api = {
  auth: authApi,
  itemStock: itemStockApi,
  itemBuySell: itemBuySellApi,
  category: categoryApi,
  status: statusApi,
  user: userApi,
  role_name: roleApi,
}