import { Badge as SiliconBadge, type BadgeProps } from "@teamofsilicons/silicon-ui/badge"
import { cn } from "@/lib/utils"

export function Badge({ className, status, ...props }: BadgeProps & { status?: boolean }) {
  return <SiliconBadge {...props} className={cn("data-app-badge", className)} data-app-status={status || undefined} />
}
