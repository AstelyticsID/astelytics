import { Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTheme } from "@/components/theme-provider";
import { useI18n } from "@/lib/i18n";
import { nextTheme, THEME_LABELS } from "@/lib/theme";

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const { language } = useI18n();
  const label = THEME_LABELS[language][nextTheme(theme)];
  return <Button variant="outline" size="icon" aria-label={label} title={label} onClick={() => setTheme(nextTheme(theme))} className="h-9 w-9 shrink-0 border-border bg-background/60 hover:border-primary/50 hover:bg-primary/5">
    {theme === "dark" ? <Sun className="h-4 w-4 text-primary" /> : <Moon className="h-4 w-4 text-primary" />}
  </Button>;
}