import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { Search, X } from "lucide-react";

interface FilterOption {
  value: string;
  label: string;
}

interface FilterConfig {
  key: string;
  placeholder: string;
  options: FilterOption[];
}

interface FilterBarProps {
  searchPlaceholder?: string;
  searchValue?: string;
  onSearchChange?: (value: string) => void;
  filters?: FilterConfig[];
  filterValues?: Record<string, string>;
  onFilterChange?: (key: string, value: string) => void;
  onReset?: () => void;
  className?: string;
  "data-ocid"?: string;
}

export function FilterBar({
  searchPlaceholder = "Search...",
  searchValue = "",
  onSearchChange,
  filters = [],
  filterValues = {},
  onFilterChange,
  onReset,
  className,
  "data-ocid": ocid,
}: FilterBarProps) {
  const hasFilters =
    searchValue || Object.values(filterValues).some((v) => v && v !== "all");

  return (
    <div
      data-ocid={ocid}
      className={cn("flex flex-wrap items-center gap-3", className)}
    >
      {onSearchChange && (
        <div className="relative flex-1 min-w-[200px] max-w-sm">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <Input
            data-ocid={ocid ? `${ocid}.search_input` : undefined}
            value={searchValue}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={searchPlaceholder}
            className="pl-9 h-9 bg-muted/30"
          />
        </div>
      )}

      {filters.map((filter) => (
        <Select
          key={filter.key}
          value={filterValues[filter.key] ?? "all"}
          onValueChange={(v) => onFilterChange?.(filter.key, v)}
        >
          <SelectTrigger
            data-ocid={ocid ? `${ocid}.${filter.key}.select` : undefined}
            className="h-9 w-[150px] bg-muted/30 text-sm"
          >
            <SelectValue placeholder={filter.placeholder} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{filter.placeholder}</SelectItem>
            {filter.options.map((opt) => (
              <SelectItem key={opt.value} value={opt.value}>
                {opt.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      ))}

      {hasFilters && onReset && (
        <Button
          data-ocid={ocid ? `${ocid}.reset_button` : undefined}
          variant="ghost"
          size="sm"
          onClick={onReset}
          className="h-9 px-3 text-muted-foreground hover:text-foreground"
        >
          <X className="w-3.5 h-3.5 mr-1.5" />
          Reset
        </Button>
      )}
    </div>
  );
}
