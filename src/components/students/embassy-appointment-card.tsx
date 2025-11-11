'use client';

import { useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogTrigger,
  DialogClose,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  PlusCircle,
  MapPin,
  Calendar,
  Clock,
  Ticket,
  Check,
  X,
} from "lucide-react";
import { addAppointment, appointments, EmbassyAppointment, Student } from "@/lib/placeholder-data";
import { format } from "date-fns";

interface EmbassyAppointmentCardProps {
  student: Student;
}

export function EmbassyAppointmentCard({ student }: EmbassyAppointmentCardProps) {
  const [appointment, setAppointment] = useState<EmbassyAppointment | undefined>(
    appointments.find((a) => a.studentId === student.id)
  );
  const [isScheduling, setIsScheduling] = useState(false);

  const handleSaveAppointment = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const data = Object.fromEntries(formData.entries());

    const newAppointment = {
        studentId: student.id,
        visaApplicationId: "visa-1", // Placeholder
        embassyLocation: data.location as string,
        appointmentDateTime: new Date(`${data.date}T${data.time}`).toISOString(),
        confirmationNumber: data.confirmation as string,
        specialInstructions: data.instructions as string,
        status: "Scheduled" as const,
    };
    
    setAppointment(addAppointment(newAppointment));
    setIsScheduling(false);
  };
  
  const handleStatusChange = (newStatus: "Completed" | "Cancelled") => {
    if (appointment) {
        const updatedAppointment = {...appointment, status: newStatus};
        setAppointment(updatedAppointment);
        // In a real app, this would also update the placeholder data source
        const index = appointments.findIndex(a => a.id === appointment.id);
        if (index !== -1) {
            appointments[index] = updatedAppointment;
        }
    }
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-start justify-between">
        <div>
          <CardTitle>Embassy Appointment</CardTitle>
          <CardDescription>
            Details of the scheduled visa interview.
          </CardDescription>
        </div>
        {!appointment || appointment.status === "Cancelled" ? (
          <Dialog open={isScheduling} onOpenChange={setIsScheduling}>
            <DialogTrigger asChild>
              <Button>
                <PlusCircle className="mr-2 h-4 w-4" />
                Schedule Appointment
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
              <DialogHeader>
                <DialogTitle>Schedule Embassy Appointment</DialogTitle>
                <DialogDescription>
                  Fill in the details for the visa appointment. Click save when
                  you're done.
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleSaveAppointment}>
                <div className="grid gap-4 py-4">
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="location" className="text-right">
                      Location
                    </Label>
                    <Input
                      id="location"
                      name="location"
                      placeholder="e.g., German Embassy, Ottawa"
                      className="col-span-3"
                      required
                    />
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="date" className="text-right">
                      Date
                    </Label>
                    <Input id="date" name="date" type="date" className="col-span-3" required />
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="time" className="text-right">
                      Time
                    </Label>
                    <Input id="time" name="time" type="time" className="col-span-3" required />
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="confirmation" className="text-right">
                      Confirmation #
                    </Label>
                    <Input
                      id="confirmation"
                      name="confirmation"
                      placeholder="DE-OTT-123456"
                      className="col-span-3"
                    />
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="instructions" className="text-right">
                      Instructions
                    </Label>
                    <Textarea
                      id="instructions"
                      name="instructions"
                      placeholder="e.g., Arrive 15 minutes early."
                      className="col-span-3"
                    />
                  </div>
                </div>
                <DialogFooter>
                  <DialogClose asChild>
                    <Button type="button" variant="outline">
                      Cancel
                    </Button>
                  </DialogClose>
                  <Button type="submit">Save Appointment</Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        ) : null}
      </CardHeader>
      <CardContent>
        {appointment && appointment.status !== "Cancelled" ? (
          <div className="space-y-4">
            <div className="p-4 rounded-lg border bg-muted/50">
              <div className="flex items-center gap-3">
                <MapPin className="h-5 w-5 text-muted-foreground" />
                <p className="font-semibold">{appointment.embassyLocation}</p>
              </div>
              <div className="grid grid-cols-2 gap-4 mt-4 text-sm">
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <span>
                    {format(
                      new Date(appointment.appointmentDateTime),
                      "MMMM dd, yyyy"
                    )}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-muted-foreground" />
                  <span>
                    {format(new Date(appointment.appointmentDateTime), "h:mm a")}
                  </span>
                </div>
                {appointment.confirmationNumber && (
                  <div className="flex items-center gap-2 col-span-2">
                    <Ticket className="h-4 w-4 text-muted-foreground" />
                    <span>
                      Confirmation #:{" "}
                      <span className="font-mono bg-gray-100 px-1 py-0.5 rounded">
                        {appointment.confirmationNumber}
                      </span>
                    </span>
                  </div>
                )}
              </div>
              {appointment.specialInstructions && (
                 <div className="mt-4 border-t pt-4">
                    <p className="text-sm font-semibold">Special Instructions:</p>
                    <p className="text-sm text-muted-foreground">{appointment.specialInstructions}</p>
                </div>
              )}
            </div>
            {appointment.status === "Scheduled" && (
                <div className="flex justify-end gap-2">
                    <Button variant="outline" size="sm" onClick={() => handleStatusChange("Cancelled")}>
                        <X className="mr-2 h-4 w-4" /> Cancel
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => { /* Logic for reschedule */ }}>
                        Reschedule
                    </Button>
                    <Button size="sm" onClick={() => handleStatusChange("Completed")}>
                        <Check className="mr-2 h-4 w-4" /> Mark as Completed
                    </Button>
                </div>
            )}
            {appointment.status === "Completed" && (
                 <div className="flex items-center justify-center gap-2 text-green-600 bg-green-50 p-3 rounded-md">
                    <Check className="h-5 w-5" />
                    <p className="font-medium text-sm">Appointment Completed</p>
                </div>
            )}
          </div>
        ) : (
          <div className="text-center py-8">
            <p className="text-muted-foreground">No appointment scheduled.</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
