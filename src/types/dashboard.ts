import type { Component } from 'vue'

export interface DashboardNavItem<T extends string = string> {
  key: T
  label: string
  /** Rótulo curto para as abas do celular */
  shortLabel?: string
  icon: Component
  badge?: number
}
