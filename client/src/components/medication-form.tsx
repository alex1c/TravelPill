import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertMedicationSchema, type InsertMedication, type Medication } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";

interface MedicationFormProps {
  medication?: Medication;
  onSave: (medication: InsertMedication) => void;
  onCancel: () => void;
}

const frequencyOptions = [
  { value: "once", label: "Once daily" },
  { value: "twice", label: "Twice daily" },
  { value: "thrice", label: "Three times daily" },
  { value: "four_times", label: "Four times daily" },
  { value: "as_needed", label: "As needed" },
];

export function MedicationForm({ medication, onSave, onCancel }: MedicationFormProps) {
  const [selectedFrequency, setSelectedFrequency] = useState<string>(medication?.frequency || "once");
  
  const form = useForm<InsertMedication>({
    resolver: zodResolver(insertMedicationSchema),
    defaultValues: {
      name: medication?.name || "",
      dosage: medication?.dosage || "",
      frequency: medication?.frequency || "once",
      times: medication?.times || ["08:00"],
      startDate: medication?.startDate || new Date().toISOString().split('T')[0],
      endDate: medication?.endDate || "",
      instructions: medication?.instructions || "",
      isActive: medication?.isActive ?? true,
    },
  });

  const getDefaultTimesForFrequency = (frequency: string): string[] => {
    switch (frequency) {
      case "once": return ["08:00"];
      case "twice": return ["08:00", "20:00"];
      case "thrice": return ["08:00", "14:00", "20:00"];
      case "four_times": return ["08:00", "12:00", "16:00", "20:00"];
      case "as_needed": return ["08:00"];
      default: return ["08:00"];
    }
  };

  const handleFrequencyChange = (frequency: string) => {
    setSelectedFrequency(frequency);
    const defaultTimes = getDefaultTimesForFrequency(frequency);
    form.setValue("times", defaultTimes);
  };

  const updateTime = (index: number, time: string) => {
    const currentTimes = form.getValues("times");
    const newTimes = [...currentTimes];
    newTimes[index] = time;
    form.setValue("times", newTimes);
  };

  const onSubmit = (data: InsertMedication) => {
    onSave(data);
  };

  const currentTimes = form.watch("times");

  return (
    <Card>
      <CardHeader>
        <CardTitle data-testid="form-title">
          {medication ? "Edit Medication" : "Add New Medication"}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Medication Name</FormLabel>
                  <FormControl>
                    <Input 
                      placeholder="e.g., Lisinopril, Vitamin D3" 
                      {...field}
                      data-testid="input-medication-name"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="dosage"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Dosage</FormLabel>
                  <FormControl>
                    <Input 
                      placeholder="e.g., 10mg tablet, 1000 IU capsule" 
                      {...field}
                      data-testid="input-dosage"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="frequency"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Frequency</FormLabel>
                  <Select 
                    onValueChange={(value) => {
                      field.onChange(value);
                      handleFrequencyChange(value);
                    }} 
                    defaultValue={field.value}
                  >
                    <FormControl>
                      <SelectTrigger data-testid="select-frequency">
                        <SelectValue placeholder="Select frequency" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {frequencyOptions.map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="space-y-2">
              <Label>Reminder Times</Label>
              {currentTimes.map((time, index) => (
                <div key={index} className="flex items-center space-x-2">
                  <Input
                    type="time"
                    value={time}
                    onChange={(e) => updateTime(index, e.target.value)}
                    data-testid={`input-time-${index}`}
                  />
                  <span className="text-sm text-ios-gray">
                    {index === 0 && "Morning"}
                    {index === 1 && "Evening"}
                    {index === 2 && "Afternoon"}
                    {index === 3 && "Night"}
                  </span>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="startDate"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Start Date</FormLabel>
                    <FormControl>
                      <Input 
                        type="date" 
                        {...field}
                        data-testid="input-start-date"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="endDate"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>End Date (Optional)</FormLabel>
                    <FormControl>
                      <Input 
                        type="date" 
                        {...field}
                        data-testid="input-end-date"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="instructions"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Instructions (Optional)</FormLabel>
                  <FormControl>
                    <Textarea 
                      placeholder="e.g., Take with food, Take before bedtime"
                      {...field}
                      data-testid="input-instructions"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex space-x-2 pt-4">
              <Button 
                type="submit" 
                className="flex-1 bg-ios-blue hover:bg-ios-blue/90"
                data-testid="button-save-medication"
              >
                {medication ? "Update Medication" : "Add Medication"}
              </Button>
              <Button 
                type="button" 
                variant="outline" 
                onClick={onCancel}
                data-testid="button-cancel-medication"
              >
                Cancel
              </Button>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
