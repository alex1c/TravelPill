import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { MedicationCard } from "@/components/medication-card";
import { MedicationForm } from "@/components/medication-form";
import { useMedications } from "@/hooks/use-medications";
import { type Medication, type InsertMedication } from "@shared/schema";

export function Medications() {
  const [showForm, setShowForm] = useState(false);
  const [editingMedication, setEditingMedication] = useState<Medication | undefined>();
  const { 
    medications, 
    addMedication, 
    updateMedication, 
    deleteMedication, 
    toggleMedicationActive,
    isLoading 
  } = useMedications();

  const handleSaveMedication = (medicationData: InsertMedication) => {
    if (editingMedication) {
      updateMedication(editingMedication.id, medicationData);
    } else {
      addMedication(medicationData);
    }
    setShowForm(false);
    setEditingMedication(undefined);
  };

  const handleEditMedication = (medication: Medication) => {
    setEditingMedication(medication);
    setShowForm(true);
  };

  const handleCancelForm = () => {
    setShowForm(false);
    setEditingMedication(undefined);
  };

  const handleDeleteMedication = (id: string) => {
    if (confirm("Are you sure you want to delete this medication?")) {
      deleteMedication(id);
    }
  };

  const activeMedications = medications.filter(med => med.isActive);
  const inactiveMedications = medications.filter(med => !med.isActive);

  if (showForm) {
    return (
      <div className="max-w-md mx-auto bg-white min-h-screen">
        <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
          <div className="flex items-center justify-between p-4">
            <h1 className="text-xl font-semibold" data-testid="medications-title">
              {editingMedication ? "Edit Medication" : "Add Medication"}
            </h1>
          </div>
        </header>

        <div className="p-4">
          <MedicationForm
            medication={editingMedication}
            onSave={handleSaveMedication}
            onCancel={handleCancelForm}
          />
        </div>

        <div className="h-20"></div>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto bg-white min-h-screen">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="flex items-center justify-between p-4">
          <h1 className="text-xl font-semibold" data-testid="medications-title">Medications</h1>
          <Button
            onClick={() => setShowForm(true)}
            className="bg-ios-blue text-white"
            data-testid="button-add-medication"
          >
            <i className="fas fa-plus mr-2"></i>Add
          </Button>
        </div>
      </header>

      <div className="p-4">
        {isLoading ? (
          <div className="text-center py-8">
            <p className="text-ios-gray">Loading medications...</p>
          </div>
        ) : medications.length === 0 ? (
          <Card className="text-center py-8">
            <CardContent>
              <div className="w-16 h-16 bg-ios-blue bg-opacity-10 rounded-full flex items-center justify-center mx-auto mb-4">
                <i className="fas fa-pills text-ios-blue text-2xl"></i>
              </div>
              <h3 className="text-lg font-semibold mb-2" data-testid="no-medications-title">
                No Medications Added
              </h3>
              <p className="text-sm text-ios-gray mb-4">
                Add your first medication to start tracking your schedule.
              </p>
              <Button
                onClick={() => setShowForm(true)}
                className="bg-ios-blue text-white"
                data-testid="button-add-first-medication"
              >
                Add Medication
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-6">
            {/* Active Medications */}
            {activeMedications.length > 0 && (
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-semibold">Active Medications</h2>
                  <span className="text-sm text-ios-gray" data-testid="active-medications-count">
                    {activeMedications.length} active
                  </span>
                </div>
                <div className="space-y-3">
                  {activeMedications.map(medication => (
                    <MedicationCard
                      key={medication.id}
                      medication={medication}
                      onEdit={handleEditMedication}
                      onToggleActive={toggleMedicationActive}
                      onDelete={handleDeleteMedication}
                      showActions={true}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Inactive Medications */}
            {inactiveMedications.length > 0 && (
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-semibold">Inactive Medications</h2>
                  <span className="text-sm text-ios-gray" data-testid="inactive-medications-count">
                    {inactiveMedications.length} inactive
                  </span>
                </div>
                <div className="space-y-3">
                  {inactiveMedications.map(medication => (
                    <MedicationCard
                      key={medication.id}
                      medication={medication}
                      onEdit={handleEditMedication}
                      onToggleActive={toggleMedicationActive}
                      onDelete={handleDeleteMedication}
                      showActions={true}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Padding for bottom nav */}
      <div className="h-20"></div>
    </div>
  );
}
