import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { TimeDisplay } from "@/components/time-display";
import { useReminders } from "@/hooks/use-reminders";
import { notificationManager } from "@/lib/notifications";
import { reminderManager } from "@/lib/reminders";

interface HomeProps {
  onNavigate: (path: string) => void;
}

export function Home({ onNavigate }: HomeProps) {
  const [showNotificationModal, setShowNotificationModal] = useState(false);
  const [isOnline] = useState(navigator.onLine);
  const {
    upcomingReminders,
    overdueReminders,
    markMedicationTaken,
    snoozeMedication,
    getTodayStats,
    isLoading
  } = useReminders();

  const todayStats = getTodayStats();
  const allReminders = [...overdueReminders, ...upcomingReminders].slice(0, 3);

  useEffect(() => {
    // Check notification permission on load
    if (!notificationManager.isPermissionGranted() && 'Notification' in window) {
      setTimeout(() => setShowNotificationModal(true), 2000);
    }

    // Initialize reminder scheduling
    reminderManager.rescheduleAllReminders();
  }, []);

  const handleEnableNotifications = async () => {
    const granted = await notificationManager.requestPermission();
    setShowNotificationModal(false);
    
    if (granted) {
      reminderManager.rescheduleAllReminders();
    }
  };

  const getTimeUntilReminder = (scheduledTime: string) => {
    const now = new Date();
    const scheduled = new Date(scheduledTime);
    const diff = scheduled.getTime() - now.getTime();
    
    if (diff < 0) {
      const minutesOverdue = Math.floor(Math.abs(diff) / (1000 * 60));
      return `${minutesOverdue} min overdue`;
    }
    
    const minutes = Math.floor(diff / (1000 * 60));
    const hours = Math.floor(minutes / 60);
    
    if (hours > 0) {
      const remainingMinutes = minutes % 60;
      return `${hours}h ${remainingMinutes}m`;
    }
    
    return `${minutes}m`;
  };

  const getReminderStatus = (scheduledTime: string) => {
    const now = new Date();
    const scheduled = new Date(scheduledTime);
    const diff = scheduled.getTime() - now.getTime();
    
    if (diff < 0) return { label: "DUE NOW", color: "bg-ios-red text-white" };
    if (diff < 30 * 60 * 1000) return { label: "IN 25 MIN", color: "bg-ios-orange text-white" };
    return { label: "LATER", color: "bg-ios-gray text-white" };
  };

  if (isLoading) {
    return (
      <div className="max-w-md mx-auto bg-white min-h-screen">
        <div className="p-4">Loading...</div>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto bg-white min-h-screen">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="flex items-center justify-between p-4">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-ios-blue rounded-lg flex items-center justify-center">
              <i className="fas fa-pills text-white text-sm"></i>
            </div>
            <h1 className="text-xl font-semibold" data-testid="app-title">MedTracker</h1>
          </div>
          <div className="flex items-center space-x-3">
            <div className="flex items-center space-x-1" data-testid="connection-status">
              <div className={`w-2 h-2 rounded-full ${isOnline ? 'bg-ios-green' : 'bg-ios-red'}`}></div>
              <span className="text-xs text-ios-gray">
                {isOnline ? "Online" : "Offline Ready"}
              </span>
            </div>
            <button 
              className="p-2" 
              onClick={() => onNavigate("/settings")}
              data-testid="button-settings"
            >
              <i className="fas fa-cog text-ios-gray"></i>
            </button>
          </div>
        </div>
      </header>

      <TimeDisplay />

      {/* Quick Actions */}
      <section className="p-4 bg-white border-b border-gray-100">
        <div className="flex space-x-3">
          <Button
            onClick={() => onNavigate("/medications")}
            className="flex-1 bg-ios-blue text-white py-3 px-4 rounded-xl font-medium flex items-center justify-center space-x-2"
            data-testid="button-add-medication"
          >
            <i className="fas fa-plus"></i>
            <span>Add Medication</span>
          </Button>
          <Button
            variant="secondary"
            onClick={() => onNavigate("/history")}
            className="bg-ios-light-gray text-ios-dark py-3 px-4 rounded-xl flex items-center justify-center"
            data-testid="button-view-history"
          >
            <i className="fas fa-history"></i>
          </Button>
          <Button
            variant="secondary"
            onClick={() => onNavigate("/history")}
            className="bg-ios-light-gray text-ios-dark py-3 px-4 rounded-xl flex items-center justify-center"
            data-testid="button-view-reports"
          >
            <i className="fas fa-chart-line"></i>
          </Button>
        </div>
      </section>

      {/* Due Soon Section */}
      <section className="p-4">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold">Due Soon</h2>
          <span className="text-sm text-ios-gray" data-testid="reminder-count">
            {allReminders.length} medications
          </span>
        </div>

        <div className="space-y-3">
          {allReminders.length === 0 ? (
            <Card className="border border-gray-200 rounded-xl p-4 shadow-sm">
              <CardContent className="p-0 text-center">
                <p className="text-ios-gray">No upcoming medications</p>
              </CardContent>
            </Card>
          ) : (
            allReminders.map((reminder) => {
              const status = getReminderStatus(reminder.scheduledTime);
              const timeText = getTimeUntilReminder(reminder.scheduledTime);
              const isOverdue = new Date(reminder.scheduledTime) < new Date();

              return (
                <Card 
                  key={reminder.id}
                  className={`rounded-xl shadow-sm ${
                    isOverdue 
                      ? "bg-ios-red bg-opacity-10 border border-ios-red border-opacity-30"
                      : "bg-white border border-gray-200"
                  }`}
                >
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="flex items-center space-x-2 mb-1">
                          <Badge className={`text-xs px-2 py-1 rounded-full font-medium ${status.color}`}>
                            {status.label}
                          </Badge>
                          {isOverdue && (
                            <span className="text-sm text-ios-gray" data-testid={`overdue-time-${reminder.id}`}>
                              {timeText}
                            </span>
                          )}
                        </div>
                        <h3 className="font-semibold" data-testid={`reminder-name-${reminder.id}`}>
                          {reminder.medicationName}
                        </h3>
                        <p className="text-sm text-ios-gray" data-testid={`reminder-dosage-${reminder.id}`}>
                          {reminder.dosage}
                        </p>
                        <p className="text-xs text-ios-gray mt-1" data-testid={`reminder-scheduled-${reminder.id}`}>
                          Scheduled: {new Date(reminder.scheduledTime).toLocaleTimeString([], { 
                            hour: '2-digit', 
                            minute: '2-digit' 
                          })}
                        </p>
                      </div>
                      <div className="flex space-x-2">
                        {isOverdue ? (
                          <>
                            <Button
                              size="sm"
                              className="bg-ios-green text-white px-4 py-2 rounded-lg text-sm font-medium"
                              onClick={() => markMedicationTaken(reminder.id)}
                              data-testid={`button-mark-taken-${reminder.id}`}
                            >
                              <i className="fas fa-check mr-1"></i>Taken
                            </Button>
                            <Button
                              size="sm"
                              className="bg-ios-orange text-white px-3 py-2 rounded-lg text-sm"
                              onClick={() => snoozeMedication(reminder.id, 10)}
                              data-testid={`button-snooze-${reminder.id}`}
                            >
                              <i className="fas fa-clock"></i>
                            </Button>
                          </>
                        ) : (
                          <div className="text-right">
                            <div className="text-lg font-semibold text-ios-orange" data-testid={`time-until-${reminder.id}`}>
                              {timeText}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })
          )}
        </div>
      </section>

      {/* Today's Progress */}
      <section className="p-4 bg-white border-t border-gray-100">
        <h2 className="text-lg font-semibold mb-4">Today's Progress</h2>
        
        <div className="grid grid-cols-3 gap-4 mb-4">
          <div className="text-center">
            <div className="bg-ios-green bg-opacity-10 w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-2">
              <i className="fas fa-check text-ios-green text-lg"></i>
            </div>
            <div className="text-xl font-bold text-ios-green" data-testid="today-taken">
              {todayStats.taken}
            </div>
            <div className="text-xs text-ios-gray">Taken</div>
          </div>
          <div className="text-center">
            <div className="bg-ios-red bg-opacity-10 w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-2">
              <i className="fas fa-times text-ios-red text-lg"></i>
            </div>
            <div className="text-xl font-bold text-ios-red" data-testid="today-missed">
              {todayStats.missed}
            </div>
            <div className="text-xs text-ios-gray">Missed</div>
          </div>
          <div className="text-center">
            <div className="bg-ios-orange bg-opacity-10 w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-2">
              <i className="fas fa-clock text-ios-orange text-lg"></i>
            </div>
            <div className="text-xl font-bold text-ios-orange" data-testid="today-remaining">
              {todayStats.remaining}
            </div>
            <div className="text-xs text-ios-gray">Remaining</div>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="bg-gray-200 rounded-full h-2 mb-2">
          <div 
            className="bg-ios-green h-2 rounded-full transition-all" 
            style={{ width: `${todayStats.adherence}%` }}
            data-testid="adherence-progress"
          ></div>
        </div>
        <div className="text-center text-sm text-ios-gray" data-testid="adherence-text">
          {todayStats.adherence}% adherence today
        </div>
      </section>

      {/* Notification Permission Modal */}
      {showNotificationModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 max-w-sm w-full">
            <div className="text-center">
              <div className="w-16 h-16 bg-ios-blue bg-opacity-10 rounded-full flex items-center justify-center mx-auto mb-4">
                <i className="fas fa-bell text-ios-blue text-2xl"></i>
              </div>
              <h3 className="text-lg font-semibold mb-2">Enable Notifications</h3>
              <p className="text-sm text-ios-gray mb-6">
                Get timely reminders for your medications, even when the app is closed.
              </p>
              <div className="space-y-3">
                <Button
                  onClick={handleEnableNotifications}
                  className="w-full bg-ios-blue text-white py-3 rounded-xl font-medium"
                  data-testid="button-enable-notifications"
                >
                  Enable Notifications
                </Button>
                <Button
                  variant="ghost"
                  onClick={() => setShowNotificationModal(false)}
                  className="w-full text-ios-gray py-2"
                  data-testid="button-skip-notifications"
                >
                  Maybe Later
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Padding for bottom nav */}
      <div className="h-20"></div>
    </div>
  );
}
