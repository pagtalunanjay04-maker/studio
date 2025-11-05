'use client';

import { useState, useEffect } from 'react';
import { Calendar as CalendarIcon, Clock } from 'lucide-react';

export function LiveClock() {
  const [date, setDate] = useState(new Date());

  useEffect(() => {
    const timerId = setInterval(() => setDate(new Date()), 1000);
    return () => clearInterval(timerId);
  }, []);

  const time = date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
  const day = date.toLocaleDateString('en-US', { weekday: 'long' });
  const fullDate = date.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });

  return (
    <div className="flex flex-col rounded-lg bg-card p-4 shadow-sm">
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <Clock size={16} />
        <span>{time}</span>
      </div>
      <div className="mt-2 flex items-center gap-2 text-sm text-muted-foreground">
        <CalendarIcon size={16} />
        <span>{day}, {fullDate}</span>
      </div>
    </div>
  );
}
