import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { CalendarIcon } from "lucide-react";
import { format, subDays, startOfMonth, endOfMonth, startOfDay, endOfDay } from "date-fns";
import { ptBR } from "date-fns/locale";
import { cn } from "@/lib/utils";
import { DateRange } from "react-day-picker";

export type PeriodType = "7" | "30" | "90" | "thisMonth" | "lastMonth" | "custom";

interface ReportDateFilterProps {
  period: PeriodType;
  onPeriodChange: (period: PeriodType) => void;
  customRange?: DateRange;
  onCustomRangeChange?: (range: DateRange | undefined) => void;
}

export function ReportDateFilter({
  period,
  onPeriodChange,
  customRange,
  onCustomRangeChange,
}: ReportDateFilterProps) {
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);

  const handlePeriodChange = (value: PeriodType) => {
    onPeriodChange(value);
    if (value === "custom") {
      setIsCalendarOpen(true);
    }
  };

  const getDisplayText = () => {
    if (period === "custom" && customRange?.from) {
      const from = format(customRange.from, "dd/MM/yyyy", { locale: ptBR });
      const to = customRange.to
        ? format(customRange.to, "dd/MM/yyyy", { locale: ptBR })
        : from;
      return `${from} - ${to}`;
    }

    const labels: Record<PeriodType, string> = {
      "7": "Últimos 7 dias",
      "30": "Últimos 30 dias",
      "90": "Últimos 90 dias",
      thisMonth: "Este mês",
      lastMonth: "Mês anterior",
      custom: "Personalizado",
    };

    return labels[period];
  };

  return (
    <div className="flex items-center gap-2">
      <Select value={period} onValueChange={handlePeriodChange}>
        <SelectTrigger className="w-[180px]">
          <SelectValue>{getDisplayText()}</SelectValue>
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="7">Últimos 7 dias</SelectItem>
          <SelectItem value="30">Últimos 30 dias</SelectItem>
          <SelectItem value="90">Últimos 90 dias</SelectItem>
          <SelectItem value="thisMonth">Este mês</SelectItem>
          <SelectItem value="lastMonth">Mês anterior</SelectItem>
          <SelectItem value="custom">Personalizado</SelectItem>
        </SelectContent>
      </Select>

      {period === "custom" && (
        <Popover open={isCalendarOpen} onOpenChange={setIsCalendarOpen}>
          <PopoverTrigger asChild>
            <Button variant="outline" size="icon">
              <CalendarIcon className="h-4 w-4" />
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0" align="end">
            <Calendar
              mode="range"
              selected={customRange}
              onSelect={(range) => {
                onCustomRangeChange?.(range);
                if (range?.from && range?.to) {
                  setIsCalendarOpen(false);
                }
              }}
              numberOfMonths={2}
              locale={ptBR}
              className={cn("p-3 pointer-events-auto")}
            />
          </PopoverContent>
        </Popover>
      )}
    </div>
  );
}

export function getDateRangeFromPeriod(
  period: PeriodType,
  customRange?: DateRange
): { startDate: Date; endDate: Date } {
  const now = new Date();
  const endDate = endOfDay(now);

  switch (period) {
    case "7":
      return { startDate: startOfDay(subDays(now, 7)), endDate };
    case "30":
      return { startDate: startOfDay(subDays(now, 30)), endDate };
    case "90":
      return { startDate: startOfDay(subDays(now, 90)), endDate };
    case "thisMonth":
      return { startDate: startOfMonth(now), endDate: endOfMonth(now) };
    case "lastMonth":
      const lastMonth = subDays(startOfMonth(now), 1);
      return { startDate: startOfMonth(lastMonth), endDate: endOfMonth(lastMonth) };
    case "custom":
      if (customRange?.from) {
        return {
          startDate: startOfDay(customRange.from),
          endDate: customRange.to ? endOfDay(customRange.to) : endOfDay(customRange.from),
        };
      }
      return { startDate: startOfDay(subDays(now, 30)), endDate };
    default:
      return { startDate: startOfDay(subDays(now, 30)), endDate };
  }
}
