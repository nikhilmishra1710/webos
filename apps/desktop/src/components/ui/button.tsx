import { cn } from "@/lib/utils"

type Variant = "default" | "outline" | "secondary" | "ghost" | "destructive" | "link"
type Size = "default" | "sm" | "lg" | "icon" | "icon-sm" | "icon-lg"

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
  size?: Size
  className?: string
}

function baseSize(size: Size): string {
  switch (size) {
    case "default":
      return "h-8 px-3 py-2 gap-1.5"
    case "sm":
      return "h-7 px-2.5 gap-1 text-[0.8rem]"
    case "lg":
      return "h-9 px-3.5 gap-1.5"
    case "icon":
      return "size-8"
    case "icon-sm":
      return "size-7"
    case "icon-lg":
      return "size-9"
    default:
      return "h-8 px-3 py-2 gap-1.5"
  }
}

function baseVariant(variant: Variant): string {
  switch (variant) {
    case "default":
      return "bg-primary text-primary-foreground hover:bg-primary/80 focus-visible:ring-primary"
    case "outline":
      return "border-border bg-background hover:bg-muted hover:text-foreground focus-visible:ring-border"
    case "secondary":
      return "bg-secondary text-secondary-foreground hover:bg-secondary/80 focus-visible:ring-secondary"
    case "ghost":
      return "hover:bg-muted hover:text-foreground focus-visible:ring-muted/50"
    case "destructive":
      return "bg-destructive text-destructive-foreground hover:bg-destructive/90 focus-visible:ring-destructive"
    case "link":
      return "text-primary underline-offset-4 hover:underline"
    default:
      return "bg-primary text-primary-foreground hover:bg-primary/80"
  }
}

function Button({ className, variant = "default", size = "default", ...props }: ButtonProps) {
  return (
    <button
      className={cn(
        "inline-flex items-center justify-center rounded-lg border border-transparent text-sm font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50",
        baseVariant(variant),
        baseSize(size),
        className,
      )}
      {...props}
    />
  )
}

export { Button }
