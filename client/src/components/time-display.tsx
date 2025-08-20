import { useState, useEffect } from "react";

export function TimeDisplay() {
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 60000); // Update every minute

    return () => clearInterval(timer);
  }, []);

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString([], { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const getTimezone = () => {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    const offset = new Date().getTimezoneOffset();
    const hours = Math.abs(Math.floor(offset / 60));
    const minutes = Math.abs(offset % 60);
    const sign = offset > 0 ? '-' : '+';
    return `UTC${sign}${hours}:${minutes.toString().padStart(2, '0')} (${tz.split('/').pop()})`;
  };

  return (
    <section className="bg-gradient-to-r from-ios-blue to-blue-600 text-white p-4">
      <div className="text-center">
        <div className="text-sm opacity-90">Current Time</div>
        <div className="text-2xl font-semibold" data-testid="current-time">
          {formatTime(currentTime)}
        </div>
        <div className="text-sm opacity-90" data-testid="current-date">
          {formatDate(currentTime)}
        </div>
        <div className="text-xs opacity-75 mt-1" data-testid="timezone">
          {getTimezone()}
        </div>
      </div>
    </section>
  );
}
