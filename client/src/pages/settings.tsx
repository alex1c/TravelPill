import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { storage, type AppSettings } from "@/lib/storage";
import { notificationManager } from "@/lib/notifications";
import { reminderManager } from "@/lib/reminders";

export function Settings() {
  const [settings, setSettings] = useState<AppSettings>(storage.getSettings());
  const [storageUsage, setStorageUsage] = useState({ used: 0, total: 0 });

  useEffect(() => {
    // Calculate localStorage usage
    const calculateStorageUsage = () => {
      let totalSize = 0;
      for (let key in localStorage) {
        if (localStorage.hasOwnProperty(key)) {
          totalSize += localStorage[key].length + key.length;
        }
      }
      
      // Estimate total available (varies by browser, typically 5-10MB)
      const estimatedTotal = 5 * 1024 * 1024; // 5MB
      setStorageUsage({ used: totalSize, total: estimatedTotal });
    };

    calculateStorageUsage();
  }, []);

  const handleSettingChange = (key: keyof AppSettings, value: any) => {
    const newSettings = { ...settings, [key]: value };
    setSettings(newSettings);
    storage.saveSettings(newSettings);

    // Handle notification permission changes
    if (key === 'notificationsEnabled') {
      if (value) {
        notificationManager.requestPermission().then(granted => {
          if (granted) {
            reminderManager.rescheduleAllReminders();
          } else {
            // Revert the setting if permission was denied
            const revertedSettings = { ...newSettings, notificationsEnabled: false };
            setSettings(revertedSettings);
            storage.saveSettings(revertedSettings);
          }
        });
      }
    }
  };

  const clearAllData = () => {
    if (confirm("Are you sure you want to clear all medication data? This action cannot be undone.")) {
      const keys = ['medtracker_medications', 'medtracker_history', 'medtracker_reminders'];
      keys.forEach(key => localStorage.removeItem(key));
      
      // Refresh the page to reset the app state
      window.location.reload();
    }
  };

  const exportData = () => {
    const medications = storage.getMedications();
    const history = storage.getHistory();
    const exportData = {
      medications,
      history,
      exportDate: new Date().toISOString(),
      version: '1.0'
    };

    const dataStr = JSON.stringify(exportData, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    
    const link = document.createElement('a');
    link.href = url;
    link.download = `medtracker-backup-${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    
    URL.revokeObjectURL(url);
  };

  const formatBytes = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const storagePercentage = (storageUsage.used / storageUsage.total) * 100;

  return (
    <div className="max-w-md mx-auto bg-white min-h-screen">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="p-4">
          <h1 className="text-xl font-semibold" data-testid="settings-title">Settings</h1>
        </div>
      </header>

      <div className="p-4 space-y-6">
        {/* Notification Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center">
              <i className="fas fa-bell mr-2 text-ios-blue"></i>
              Notifications
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <Label className="text-sm font-medium">Medication Reminders</Label>
                <p className="text-xs text-ios-gray">Get notified when medications are due</p>
              </div>
              <Switch
                checked={settings.notificationsEnabled}
                onCheckedChange={(checked) => handleSettingChange('notificationsEnabled', checked)}
                data-testid="switch-notifications"
              />
            </div>

            <div className="space-y-2">
              <Label className="text-sm font-medium">Reminder Offset</Label>
              <Select 
                value={settings.reminderOffset.toString()} 
                onValueChange={(value) => handleSettingChange('reminderOffset', parseInt(value))}
              >
                <SelectTrigger data-testid="select-reminder-offset">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="0">Exactly on time</SelectItem>
                  <SelectItem value="5">5 minutes before</SelectItem>
                  <SelectItem value="10">10 minutes before</SelectItem>
                  <SelectItem value="15">15 minutes before</SelectItem>
                  <SelectItem value="30">30 minutes before</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Timezone Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center">
              <i className="fas fa-clock mr-2 text-ios-blue"></i>
              Time Zone
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <Label className="text-sm font-medium">Current Time Zone</Label>
              <div className="p-3 bg-ios-light-gray rounded-lg">
                <span className="text-sm" data-testid="current-timezone">
                  {settings.timezone}
                </span>
              </div>
              <p className="text-xs text-ios-gray">
                Time zone is automatically detected. Medications will adjust when traveling.
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Data Management */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center">
              <i className="fas fa-database mr-2 text-ios-blue"></i>
              Data Management
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Storage Usage */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <Label className="text-sm font-medium">Storage Used</Label>
                <span className="text-xs text-ios-gray" data-testid="storage-usage">
                  {formatBytes(storageUsage.used)} of {formatBytes(storageUsage.total)}
                </span>
              </div>
              <div className="bg-gray-200 rounded-full h-2 mb-1">
                <div 
                  className="bg-ios-blue h-2 rounded-full transition-all" 
                  style={{ width: `${Math.min(storagePercentage, 100)}%` }}
                ></div>
              </div>
              <p className="text-xs text-ios-gray">
                Data is stored locally on your device for offline access.
              </p>
            </div>

            {/* Data Actions */}
            <div className="space-y-3">
              <Button
                variant="outline"
                onClick={exportData}
                className="w-full"
                data-testid="button-export-data"
              >
                <i className="fas fa-download mr-2"></i>
                Export Data
              </Button>
              
              <Button
                variant="outline"
                onClick={clearAllData}
                className="w-full text-ios-red border-ios-red hover:bg-ios-red hover:text-white"
                data-testid="button-clear-data"
              >
                <i className="fas fa-trash mr-2"></i>
                Clear All Data
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* App Information */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center">
              <i className="fas fa-info-circle mr-2 text-ios-blue"></i>
              App Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex justify-between">
              <span className="text-sm">Version</span>
              <span className="text-sm text-ios-gray" data-testid="app-version">1.0.0</span>
            </div>
            
            <div className="flex justify-between">
              <span className="text-sm">Offline Status</span>
              <span className="text-sm text-ios-green" data-testid="offline-status">
                <i className="fas fa-check mr-1"></i>Ready
              </span>
            </div>

            <div className="flex justify-between">
              <span className="text-sm">Total Medications</span>
              <span className="text-sm text-ios-gray" data-testid="total-medications-count">
                {storage.getMedications().length}
              </span>
            </div>

            <div className="flex justify-between">
              <span className="text-sm">History Entries</span>
              <span className="text-sm text-ios-gray" data-testid="total-history-count">
                {storage.getHistory().length}
              </span>
            </div>
          </CardContent>
        </Card>

        {/* Privacy Notice */}
        <Card>
          <CardContent className="pt-6">
            <div className="text-center">
              <i className="fas fa-shield-alt text-ios-green text-2xl mb-2"></i>
              <h3 className="text-sm font-medium mb-1">Your Privacy Matters</h3>
              <p className="text-xs text-ios-gray">
                All your medication data is stored locally on your device. 
                No information is sent to external servers.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Padding for bottom nav */}
      <div className="h-20"></div>
    </div>
  );
}
