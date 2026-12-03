import { Select, type SelectProps } from "@teamofsilicons/silicon-ui/select"
import { cn } from "@/lib/utils"

export function FilterSelect({ allValue = "all", className, value, ...props }: SelectProps & { allValue?: string; value: string }) {
  return <Select {...props} value={value} className={cn("data-app-filter", value !== allValue && "data-app-filter-active", className)} />
}
