"use client"

import useSWR, { mutate, type SWRConfiguration } from "swr"
import { api, type ItemStockParams, type ItemBuySellParams, type UserParams } from "@/lib/api-client"

export function useItemStocks(params: ItemStockParams = {}, config?: SWRConfiguration) {
  const key = params ? ["items", JSON.stringify(params)] : null

  return useSWR(
    key,
    () => api.itemStock.getAll(params),
    {
      revalidateOnFocus: false,
      ...config,
    }
  )
}

export function useItemStock(id: string | null, config?: SWRConfiguration) {
  return useSWR(
    id ? ["item", id] : null,
    () => api.itemStock.getById(id!),
    {
      revalidateOnFocus: false,
      ...config,
    }
  )
}

export function useTransactions(params: ItemBuySellParams = {}, config?: SWRConfiguration) {
  const key = params ? ["transactions", JSON.stringify(params)] : null

  return useSWR(
    key,
    () => api.itemBuySell.getAll(params),
    {
      revalidateOnFocus: false,
      ...config,
    }
  )
}

export function useTransaction(id: string | null, config?: SWRConfiguration) {
  return useSWR(
    id ? ["transaction", id] : null,
    () => api.itemBuySell.getById(id!),
    {
      revalidateOnFocus: false,
      ...config,
    }
  )
}

export function useTransactionSummary(config?: SWRConfiguration) {
  return useSWR(
    ["transaction-summary"],
    () => api.itemBuySell.getSummary(),
    {
      revalidateOnFocus: false,
      refreshInterval: 30000,
      ...config,
    }
  )
}

export function useMonthlySummary(
  year?: string,
  month?: string,
  config?: SWRConfiguration
) {
  const key = ["monthly-summary", year, month]

  return useSWR(
    key,
    () => api.itemBuySell.getMonthlySummary(year, month),
    {
      revalidateOnFocus: false,
      refreshInterval: 30000,
      ...config,
    }
  )
}

export function useCategories(config?: SWRConfiguration) {
  return useSWR(
    ["categories"],
    () => api.category.getAll(),
    {
      revalidateOnFocus: false,
      dedupingInterval: 60000,
      ...config,
    }
  )
}

export function useStatuses(config?: SWRConfiguration) {
  return useSWR(
    ["statuses"],
    () => api.status.getAll(),
    {
      revalidateOnFocus: false,
      dedupingInterval: 60000,
      ...config,
    }
  )
}

export function useUsers(params: UserParams = {}, config?: SWRConfiguration) {
  const key = params ? ["users", JSON.stringify(params)] : null

  return useSWR(
    key,
    () => api.user.getAll(params),
    {
      revalidateOnFocus: false,
      ...config,
    }
  )
}

export function useUser(id: string | null, config?: SWRConfiguration) {
  return useSWR(
    id ? ["user", id] : null,
    () => api.user.getById(id!),
    {
      revalidateOnFocus: false,
      ...config,
    }
  )
}

export function useRoles(config?: SWRConfiguration) {
  return useSWR(
    ["roles"],
    () => api.role_name.getAll(),
    {
      revalidateOnFocus: false,
      dedupingInterval: 60000,
      ...config,
    }
  )
}

export function useCreateItem() {
  return async (data: FormData) => {
    try {
      const result = await api.itemStock.create(data)
      await mutate((key) => Array.isArray(key) && key[0] === "items")
      return result
    } catch (error) {
      throw error
    }
  }
}

export function useUpdateItem() {
  return async (id: string, data: FormData) => {
    try {
      const result = await api.itemStock.update(id, data)
      await mutate((key) => Array.isArray(key) && key[0] === "items")
      await mutate(["item", id])
      return result
    } catch (error) {
      throw error
    }
  }
}

export function useDeleteItem() {
  return async (id: string) => {
    try {
      const result = await api.itemStock.delete(id)
      await mutate((key) => Array.isArray(key) && key[0] === "items")
      return result
    } catch (error) {
      throw error
    }
  }
}

export function useBuyItem() {
  const { mutate: mutateTransactions } = useSWR(["transactions"])
  const { mutate: mutateSummary } = useSWR(["transaction-summary"])
  const { mutate: mutateItems } = useSWR(["items"])

  return async (data: { item_id: string; quantity: number; price: number }) => {
    const result = await api.itemBuySell.buy(data)

    await Promise.all([
      mutateTransactions(),
      mutateSummary(),
      mutateItems(),
      mutate(["item", data.item_id]),
    ])

    return result
  }
}

export function useSellItem() {
  const { mutate: mutateTransactions } = useSWR(["transactions"])
  const { mutate: mutateSummary } = useSWR(["transaction-summary"])
  const { mutate: mutateItems } = useSWR(["items"])

  return async (data: { item_id: string; quantity: number; price: number }) => {
    const result = await api.itemBuySell.sell(data)

    await Promise.all([
      mutateTransactions(),
      mutateSummary(),
      mutateItems(),
      mutate(["item", data.item_id]),
    ])

    return result
  }
}

export function useCreateUser() {
  const { mutate } = useSWR(["users"])

  return async (data: { name: string; email: string; password: string; role_id: number }) => {
    const result = await api.user.create(data)
    await mutate()
    return result
  }
}

export function useUpdateUser() {
  const { mutate: mutateList } = useSWR(["users"])

  return async (
    id: string,
    data: { name: string; email: string; password?: string; role_id: number }
  ) => {
    const result = await api.user.update(id, data)
    await mutateList()
    await mutate(["user", id])
    return result
  }
}

export function useDeleteUser() {
  const { mutate } = useSWR(["users"])

  return async (id: string) => {
    const result = await api.user.delete(id)
    await mutate()
    return result
  }
}

export function useAuth() {
  if (typeof window === "undefined") return false
  return !!localStorage.getItem("warehouse_token")
}

export function useCurrentUser() {
  if (typeof window === "undefined") return null

  const userStr = localStorage.getItem("warehouse_user")
  return userStr ? JSON.parse(userStr) : null
}

export { mutate } from "swr"