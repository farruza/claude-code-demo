// ABOUTME: Theme toggle component with dropdown menu for Light/Dark/System theme selection
// ABOUTME: Uses next-themes for theme management and shadcn/ui dropdown component

"use client"

import { useTheme } from "next-themes"
import { useEffect, useState } from "react"
import { Sun, Moon, Monitor, Check } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

export function ThemeToggle() {
  const [mounted, setMounted] = useState(false)
  const { theme, setTheme, resolvedTheme } = useTheme()

  // Handle hydration mismatch by only rendering after mount
  useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted) {
    return null
  }

  // Determine which icon to show in the trigger button
  // If theme is explicitly "system", show Monitor icon
  // Otherwise show Sun/Moon based on resolved theme
  const TriggerIcon = theme === "system"
    ? Monitor
    : resolvedTheme === "dark"
      ? Moon
      : Sun

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="h-9 w-9"
          aria-label="Toggle theme menu"
        >
          <TriggerIcon className="h-[1.2rem] w-[1.2rem]" />
          <span className="sr-only">Toggle theme</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-[180px]">
        <DropdownMenuItem
          onClick={() => setTheme("light")}
          className="gap-2 cursor-pointer"
        >
          <Sun className="h-4 w-4" aria-hidden="true" />
          <span className="flex-1">Light</span>
          {theme === "light" && <Check className="h-4 w-4" aria-label="Selected" />}
        </DropdownMenuItem>
        <DropdownMenuItem
          onClick={() => setTheme("dark")}
          className="gap-2 cursor-pointer"
        >
          <Moon className="h-4 w-4" aria-hidden="true" />
          <span className="flex-1">Dark</span>
          {theme === "dark" && <Check className="h-4 w-4" aria-label="Selected" />}
        </DropdownMenuItem>
        <DropdownMenuItem
          onClick={() => setTheme("system")}
          className="gap-2 cursor-pointer"
        >
          <Monitor className="h-4 w-4" aria-hidden="true" />
          <span className="flex-1">System</span>
          {theme === "system" && <Check className="h-4 w-4" aria-label="Selected" />}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
