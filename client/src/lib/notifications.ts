export class NotificationManager {
  private static instance: NotificationManager;

  static getInstance(): NotificationManager {
    if (!NotificationManager.instance) {
      NotificationManager.instance = new NotificationManager();
    }
    return NotificationManager.instance;
  }

  async requestPermission(): Promise<boolean> {
    if (!('Notification' in window)) {
      console.warn('Browser does not support notifications');
      return false;
    }

    if (Notification.permission === 'granted') {
      return true;
    }

    if (Notification.permission === 'denied') {
      return false;
    }

    const permission = await Notification.requestPermission();
    return permission === 'granted';
  }

  isPermissionGranted(): boolean {
    return 'Notification' in window && Notification.permission === 'granted';
  }

  showNotification(title: string, options: {
    body?: string;
    icon?: string;
    badge?: string;
    tag?: string;
    requireInteraction?: boolean;
    actions?: Array<{
      action: string;
      title: string;
      icon?: string;
    }>;
  } = {}): void {
    if (!this.isPermissionGranted()) {
      console.warn('Notification permission not granted');
      return;
    }

    const defaultOptions = {
      icon: '/favicon.ico',
      badge: '/favicon.ico',
      requireInteraction: true,
      ...options
    };

    new Notification(title, defaultOptions);
  }

  showMedicationReminder(medicationName: string, dosage: string, scheduledTime: Date): void {
    const timeString = scheduledTime.toLocaleTimeString([], { 
      hour: '2-digit', 
      minute: '2-digit' 
    });

    this.showNotification(`Time for ${medicationName}`, {
      body: `Take ${dosage} at ${timeString}`,
      tag: `medication-${medicationName}`,
      requireInteraction: true,
      actions: [
        { action: 'taken', title: 'Mark as Taken' },
        { action: 'snooze', title: 'Snooze 10min' }
      ]
    });
  }

  showOverdueReminder(medicationName: string, dosage: string, minutesOverdue: number): void {
    this.showNotification(`Overdue: ${medicationName}`, {
      body: `${dosage} was due ${minutesOverdue} minutes ago`,
      tag: `overdue-${medicationName}`,
      requireInteraction: true
    });
  }
}

export const notificationManager = NotificationManager.getInstance();
