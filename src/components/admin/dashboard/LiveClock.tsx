'use client';

import { useState, useEffect } from 'react';
import { Calendar as CalendarIcon, Clock, Eye } from 'lucide-react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';

export function LiveClock() {
  const [date, setDate] = useState(new Date());

  useEffect(() => {
    const timerId = setInterval(() => setDate(new Date()), 1000);
    return () => clearInterval(timerId);
  }, []);

  const time = date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  const day = date.toLocaleDateString('en-US', { weekday: 'long' });
  const fullDate = date.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });

  return (
    <div className="flex flex-col justify-center rounded-lg bg-card/70 backdrop-blur-sm border border-white/10 p-4 shadow-sm text-white">
      <div className="flex items-center gap-2 text-2xl font-semibold">
        <Clock size={20} className="text-white/80" />
        <span>{time}</span>
      </div>
      <div className="mt-1 flex items-center justify-between text-xs text-white/60">
        <div className="flex items-center gap-2">
            <CalendarIcon size={14} />
            <span>{day}, {fullDate}</span>
        </div>
        <Popover>
          <PopoverTrigger asChild>
            <Button variant="ghost" size="icon" className="h-6 w-6 text-white/80 hover:bg-white/10 hover:text-white">
              <Eye size={16} />
              <span className="sr-only">View Calendar</span>
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0">
            <Calendar
              mode="single"
              selected={date}
              onSelect={(d) => d && setDate(d)}
              initialFocus
            />
          </PopoverContent>
        </Popover>
      </div>
    </div>
  );
}
