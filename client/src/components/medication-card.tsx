import { Medication } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface MedicationCardProps {
  medication: Medication;
  onEdit?: (medication: Medication) => void;
  onToggleActive?: (id: string) => void;
  onDelete?: (id: string) => void;
  showActions?: boolean;
}

export function MedicationCard({ 
  medication, 
  onEdit, 
  onToggleActive, 
  onDelete,
  showActions = false 
}: MedicationCardProps) {
  const getFrequencyText = (frequency: string) => {
    switch (frequency) {
      case 'once': return 'Once daily';
      case 'twice': return 'Twice daily';
      case 'thrice': return 'Three times daily';
      case 'four_times': return 'Four times daily';
      case 'as_needed': return 'As needed';
      default: return frequency;
    }
  };

  const getNextDose = () => {
    const now = new Date();
    const today = new Date().toISOString().split('T')[0];
    
    for (const time of medication.times) {
      const [hours, minutes] = time.split(':').map(Number);
      const doseTime = new Date();
      doseTime.setHours(hours, minutes, 0, 0);
      
      if (doseTime > now) {
        return doseTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      }
    }
    
    // If no more doses today, show tomorrow's first dose
    const tomorrowFirst = medication.times[0];
    return `Tomorrow ${tomorrowFirst}`;
  };

  const getMedicationIcon = () => {
    // Simple icon selection based on medication name/type
    const name = medication.name.toLowerCase();
    if (name.includes('vitamin')) return 'fas fa-capsules';
    if (name.includes('tablet')) return 'fas fa-tablets';
    return 'fas fa-pills';
  };

  const getIconColor = () => {
    if (!medication.isActive) return 'text-ios-gray';
    const colors = ['text-ios-blue', 'text-ios-green', 'text-ios-orange'];
    return colors[medication.name.length % colors.length];
  };

  return (
    <Card className="shadow-sm">
      <CardContent className="p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className={`w-10 h-10 bg-opacity-10 rounded-lg flex items-center justify-center ${
              medication.isActive ? 'bg-ios-blue' : 'bg-ios-gray'
            }`}>
              <i className={`${getMedicationIcon()} ${getIconColor()}`}></i>
            </div>
            <div>
              <h3 
                className="font-semibold" 
                data-testid={`medication-name-${medication.id}`}
              >
                {medication.name}
              </h3>
              <p 
                className="text-sm text-ios-gray"
                data-testid={`medication-dosage-${medication.id}`}
              >
                {medication.dosage} • {getFrequencyText(medication.frequency)}
              </p>
              <p 
                className="text-xs text-ios-gray"
                data-testid={`medication-next-dose-${medication.id}`}
              >
                Next: {getNextDose()}
              </p>
            </div>
          </div>
          <div className="text-right">
            <Badge 
              variant={medication.isActive ? "default" : "secondary"}
              className={medication.isActive ? "bg-ios-green bg-opacity-20 text-ios-green" : ""}
              data-testid={`medication-status-${medication.id}`}
            >
              {medication.isActive ? "Active" : "Inactive"}
            </Badge>
            {showActions && (
              <div className="flex space-x-1 mt-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onEdit?.(medication)}
                  data-testid={`button-edit-${medication.id}`}
                >
                  Edit
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onToggleActive?.(medication.id)}
                  data-testid={`button-toggle-${medication.id}`}
                >
                  {medication.isActive ? "Disable" : "Enable"}
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onDelete?.(medication.id)}
                  className="text-ios-red"
                  data-testid={`button-delete-${medication.id}`}
                >
                  Delete
                </Button>
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
