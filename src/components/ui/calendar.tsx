"use client"

import * as React from "react"
import {
  format,
  addMonths,
  subMonths,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  isSameMonth,
  isSameDay,
  isToday,
} from "date-fns"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "./button"

interface CalendarProps {
  selectedDate: Date | null
  onDateSelect: (date: Date) => void
  onClose?: () => void
}

export function Calendar({ selectedDate, onDateSelect, onClose }: CalendarProps) {
  const [currentMonth, setCurrentMonth] = React.useState(selectedDate || new Date())

  const handlePrevMonth = () => {
    setCurrentMonth(subMonths(currentMonth, 1))
  }

  const handleNextMonth = () => {
    setCurrentMonth(addMonths(currentMonth, 1))
  }

  const handleDateClick = (day: Date) => {
    onDateSelect(day)
    if (onClose) onClose()
  }

  const daysInMonth = eachDayOfInterval({
    start: startOfWeek(startOfMonth(currentMonth)),
    end: endOfWeek(endOfMonth(currentMonth)),
  })

  const weekdays = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"]

  return (
    <div className="p-3 w-fit bg-card rounded-lg border">
      <div className="flex justify-between items-center mb-2">
        <Button variant="ghost" size="icon" onClick={handlePrevMonth}>
          <ChevronLeft className="h-4 w-4" />
        </Button>
        <div className="text-sm font-semibold">
          {format(currentMonth, "MMMM yyyy")}
        </div>
        <Button variant="ghost" size="icon" onClick={handleNextMonth}>
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>
      <div className="grid grid-cols-7 gap-1 text-center text-xs text-muted-foreground">
        {weekdays.map((day) => (
          <div key={day} className="w-9 h-9 flex items-center justify-center font-medium">
            {day}
          </div>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-1">
        {daysInMonth.map((day) => (
          <Button
            key={day.toString()}
            variant="ghost"
            size="icon"
            onClick={() => handleDateClick(day)}
            className={cn(
              "w-9 h-9 font-normal rounded-full",
              !isSameMonth(day, currentMonth) && "text-muted-foreground opacity-50",
              isToday(day) && "bg-accent text-accent-foreground",
              selectedDate &&
                isSameDay(day, selectedDate) &&
                "bg-primary text-primary-foreground hover:bg-primary/90"
            )}
          >
            {format(day, "d")}
          </Button>
        ))}
      </div>
    </div>
  )
}
