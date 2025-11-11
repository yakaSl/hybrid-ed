export interface Note {
    content: string;
    createdBy: string;
    createdAt: any; // Firestore Timestamp
    tags?: string[];
    visibility: 'Private' | 'Team' | 'All';
}

export interface Student {
  id: string;
  studentId: string;
  fullName: string;
  email: string;
  phone: string;
  photoURL?: string;
  passportNumber: string;
  dateOfBirth: any; // Firestore Timestamp
  nationality: string;
  preferredCountry: string;
  assignedConsultantId: string;
  assignedConsultantName?: string;
  secondaryContact?: string;
  address?: string;
  emergencyContact?: string;
  educationBackground?: any;
  notes?: Note[];
  status: string;
}

export type ApplicationStatus =
  | "draft"
  | "document_collection"
  | "ready_to_submit"
  | "submitted"
  | "under_review"
  | "additional_docs_requested"
  | "interview_scheduled"
  | "offer_received"
  | "offer_accepted"
  | "offer_declined"
  | "rejected"
  | "withdrawn";

export interface Application {
  id: string;
  studentId: string;
  universityName: string;
  courseName: string;
  status: ApplicationStatus;
  applicationDeadline: any; // Firestore timestamp
  metadata: {
      createdAt: any; // Firestore Timestamp
      updatedAt: any; // Firestore Timestamp
      createdBy: string;
  }
}

export type TaskPriority = 'low' | 'medium' | 'high' | 'critical';
export type TaskStatus = 'open' | 'in_progress' | 'completed' | 'cancelled';

export interface Task {
    id: string;
    title: string;
    status: TaskStatus;
    priority: TaskPriority;
    dueDate: any; // Firestore Timestamp
    assignedTo: string;
    studentId?: string;
}

export type PaymentStatus = 'pending' | 'paid' | 'overdue' | 'cancelled';
export type PaymentMethod = 'cash' | 'bank_transfer' | 'card' | 'online';

export interface Payment {
  id: string;
  studentId: string;
  amount: number;
  dueDate: any; // Firestore Timestamp
  paymentDate?: any; // Firestore Timestamp
  status: PaymentStatus;
  paymentMethod?: PaymentMethod;
  description: string;
}

export type UserRole = "super_admin" | "admin" | "consultant" | "doc_officer" | "finance" | "student";

export interface User {
  id: string;
  fullName: string;
  email: string;
  role: UserRole;
}

export type AppointmentStatus = "scheduled" | "completed" | "rescheduled" | "cancelled";

export interface EmbassyAppointment {
  id: string;
  studentId: string;
  visaApplicationId: string;
  embassyLocation: string;
  appointmentDateTime: any; // Firestore Timestamp
  confirmationNumber?: string;
  specialInstructions?: string;
  status: AppointmentStatus;
}
