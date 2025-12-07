export interface Role {
  id: number
  name: string
}

export interface User {
  id: string
  name: string
  email: string
  role_id: number
  role_name?: string
  created_at: string
  updated_at: string
}

export interface CreateUser {
  id: string
  name: string
  email: string
  password: string
  role_id: number
  role_name?: string
  created_at: string
  updated_at: string
}

export interface LoginResponse {
  token: string
  user: User
}

export interface Category {
  id: number
  name: string
  created_at: string
  updated_at: string
}

export interface ItemStatus {
  id: number
  name: string
}

export interface ItemStock {
  id: string
  name: string
  image_url: string
  price: number
  stock: number
  unit: string
  is_catalog: boolean
  update_by: string
  status_id: number
  category_id: number
  created_at: string
  updated_at: string
  category?: string
  status?: string
  updater_name?: string
}

export interface ItemStockFormData {
  name: string
  price: number
  stock: number
  unit?: string
  is_catalog?: boolean
  status_id?: number
  category_id?: number
  image?: File
}

export interface ItemBuySell {
  id: string
  detail: "buy" | "sell"
  quantity: number
  price: number
  item_id: string
  created_at: string
  updated_at: string
  item_name?: string
  image_url?: string
  category?: string
  stock_left?: number
  unit?: string
}

export interface TransactionRequest {
  item_id: string
  quantity: number
  price: number
}

export interface TransactionSummary {
  total_buy_amount: number
  total_sell_amount: number
  total_buy_quantity: number
  total_sell_quantity: number
  net_amount: number
}

export interface MonthlySummary extends TransactionSummary {
  year: string
  month: string
}

export interface PaginationParams {
  page?: number
  limit?: number
  search?: string
}

export interface PaginatedResponse<T> {
  data: T[]
  total: number
  page: number
  limit: number
}

export interface ApiSuccessResponse<T = any> {
  data?: T
  message?: string
}

export interface ApiErrorResponse {
  error: string
}

export interface LoginFormData {
  email: string
  password: string
}

export interface UserFormData {
  name: string
  email: string
  password?: string
  role_id: number
}

export interface ItemStockFilters extends PaginationParams {
  category_id?: number
  is_catalog?: boolean
}

export interface TransactionFilters extends PaginationParams {
  detail?: "buy" | "sell"
  item_id?: string
}

export interface UserFilters extends PaginationParams {
  role_id?: number
}

export interface DashboardStats {
  totalItems: number
  totalValue: number
  lowStockItems: number
  catalogItems: number
  totalBuyAmount: number
  totalSellAmount: number
  netAmount: number
  monthlyBuyAmount: number
  monthlySellAmount: number
  monthlyNetAmount: number
}

export interface TableColumn<T = any> {
  key: keyof T | string
  label: string
  sortable?: boolean
  render?: (item: T) => React.ReactNode
  className?: string
}

export interface SortConfig {
  key: string
  direction: "asc" | "desc"
}

export interface AuthContextType {
  user: User | null
  token: string | null
  login: (email: string, password: string) => Promise<void>
  logout: () => void
  isAuthenticated: boolean
  isLoading: boolean
}

export const USER_ROLES = {
  ADMIN: "admin",
  OPERATION: "operation",
  SALES: "sales",
} as const

export const TRANSACTION_TYPES = {
  BUY: "buy",
  SELL: "sell",
} as const

export const ITEM_STATUS = {
  ACTIVE: 1,
  INACTIVE: 2,
  DISCONTINUED: 3,
} as const

export type UserRole = typeof USER_ROLES[keyof typeof USER_ROLES]
export type TransactionType = typeof TRANSACTION_TYPES[keyof typeof TRANSACTION_TYPES]