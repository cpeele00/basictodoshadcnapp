import { createContext } from "react"

type Theme = "light" | "dark"

export type ThemeProviderState = {
  theme: Theme
  setTheme: (theme: Theme) => void
  toggleTheme: () => void
}

export const ThemeProviderContext = createContext<ThemeProviderState | undefined>(undefined)