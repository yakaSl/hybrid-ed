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
import { Student } from "@/lib/placeholder-data";
import { format } from "date-fns";
import { useFirestore, useDoc, setDocumentNonBlocking, useMemoFirebase } from "@/firebase";
import { doc, serverTimestamp } from "firebase/firestore";

interface EmbassyAppointmentCardProps {
  student: Student;
  visaApplication: any;
}

export function EmbassyAppointmentCard({ student, visaApplication }: EmbassyAppointmentCardProps) {
  const firestore = useFirestore();
  const [isScheduling, setIsScheduling] = useState(false);

  // Since we are using subcollections, the path to the appointment is more complex.
  // This hook will manage the single appointment document within the visa application.
  const appointmentRef = useMemoFirebase(() => {
    if (!firestore || !student.id || !visaApplication?.id) return null;
    // Assuming there's only one appointment doc, or you'd query a collection.
    // For this case, we'll assume a single doc with a known ID 'main'.
    return doc(firestore, `students/${student.id}/visaApplications/${visaApplication.id}/appointments/main`);
  }, [firestore, student.id, visaApplication?.id]);

  const { data: appointment, isLoading } = useDoc(appointmentRef);

  const handleSaveAppointment = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!appointmentRef) return;

    const formData = new FormData(e.currentTarget);
    const data = Object.fromEntries(formData.entries());

    const newAppointmentData = {
        embassyLocation: data.location as string,
        appointmentDate: new Date(`${data.date}T${data.time}`),
        confirmationNumber: data.confirmation as string,
        notes: data.instructions as string,
        status: "scheduled",
        metadata: {
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
        }
    };
    
    setDocumentNonBlocking(appointmentRef, newAppointmentData, { merge: true });
    setIsScheduling(false);
  };
  
  const handleStatusChange = (newStatus: "completed" | "cancelled") => {
    if (appointmentRef) {
        setDocumentNonBlocking(appointmentRef, { 
            status: newStatus,
            'metadata.updatedAt': serverTimestamp()
        }, { merge: true });
    }
  }

  if (isLoading) {
    return <Card><CardContent><p>Loading appointment...</p></CardContent></Card>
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
        {(!appointment || (appointment as any).status === "cancelled") && (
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
        )}
      </CardHeader>
      <CardContent>
        {appointment && (appointment as any).status !== "cancelled" ? (
          <div className="space-y-4">
            <div className="p-4 rounded-lg border bg-muted/50">
              <div className="flex items-center gap-3">
                <MapPin className="h-5 w-5 text-muted-foreground" />
                <p className="font-semibold">{(appointment as any).embassyLocation}</p>
              </div>
              <div className="grid grid-cols-2 gap-4 mt-4 text-sm">
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <span>
                    {format(
                      new Date((appointment as any).appointmentDate.seconds * 1000),
                      "MMMM dd, yyyy"
                    )}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-muted-foreground" />
                  <span>
                    {format(new Date((appointment as any).appointmentDate.seconds * 1000), "h:mm a")}
                  </span>
                </div>
                {(appointment as any).confirmationNumber && (
                  <div className="flex items-center gap-2 col-span-2">
                    <Ticket className="h-4 w-4 text-muted-foreground" />
                    <span>
                      Confirmation #:{" "}
                      <span className="font-mono bg-gray-100 px-1 py-0.5 rounded">
                        {(appointment as any).confirmationNumber}
                      </span>
                    </span>
                  </div>
                )}
              </div>
              {(appointment as any).notes && (
                 <div className="mt-4 border-t pt-4">
                    <p className="text-sm font-semibold">Special Instructions:</p>
                    <p className="text-sm text-muted-foreground">{(appointment as any).notes}</p>
                </div>
              )}
            </div>
            {(appointment as any).status === "scheduled" && (
                <div className="flex justify-end gap-2">
                    <Button variant="outline" size="sm" onClick={() => handleStatusChange("cancelled")}>
                        <X className="mr-2 h-4 w-4" /> Cancel
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => { /* Logic for reschedule */ }}>
                        Reschedule
                    </Button>
                    <Button size="sm" onClick={() => handleStatusChange("completed")}>
                        <Check className="mr-2 h-4 w-4" /> Mark as Completed
                    </Button>
                </div>
            )}
            {(appointment as any).status === "completed" && (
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
