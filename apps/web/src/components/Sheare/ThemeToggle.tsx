"use client";

import { useEffect } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Moon02Icon, Sun01Icon } from "@hugeicons/core-free-icons";

import { Button } from "@/components/ui/button";

// Applies the saved theme on mount and toggles the `dark` class on <html>.
// Icon visibility is CSS-driven to avoid hydration mismatches.
const ThemeToggle = () => {
  useEffect(() => {
    if (localStorage.getItem("theme") === "dark") {
      document.documentElement.classList.add("dark");
    }
  }, []);

  const toggleTheme = () => {
    const isDarkNow = document.documentElement.classList.toggle("dark");
    document.documentElement.style.colorScheme = isDarkNow ? "dark" : "light";
    localStorage.setItem("theme", isDarkNow ? "dark" : "light");
  };

  return (
    <Button
      type="button"
      variant="outline"
      size="icon"
      onClick={toggleTheme}
      aria-label="Toggle theme"
      className="h-9 w-9 rounded-lg border-dark-outline-variant bg-dark-surface-container-low text-dark-on-surface shadow-none transition-colors duration-state-change hover:border-dark-primary/60 hover:bg-dark-surface-container-high hover:text-dark-primary sm:h-10 sm:w-10"
    >
      <HugeiconsIcon icon={Sun01Icon} size={18} strokeWidth={1.8} className="dark:hidden" />
      <HugeiconsIcon icon={Moon02Icon} size={18} strokeWidth={1.8} className="hidden dark:block" />
    </Button>
  );
};

export default ThemeToggle;
