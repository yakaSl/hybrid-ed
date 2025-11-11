

export interface Note {
    content: string;
    createdBy: string;
    createdAt: string;
    tags?: string[];
    visibility: 'Private' | 'Team' | 'All';
  }

export interface Student {
  id: string;
  fullName: string;
  email: string;
  phoneNumber: string;
  passportNumber: string;
  dateOfBirth: string;
  nationality: string;
  preferredCountry: string;
  assignedConsultantId: string;
  secondaryContact?: string;
  address?: string;
  emergencyContact?: string;
  educationBackground?: string;
  preferredUniversities?: string[];
  notes?: Note[];
  avatarId: string;
}

export type ApplicationStatus =
  | "Draft"
  | "Document Collection"
  | "Ready to Submit"
  | "Submitted"
  | "Under Review"
  | "Additional Documents Requested"
  | "Interview Scheduled"
  | "Offer Received"
  | "Offer Accepted"
  | "Offer Declined"
  | "Rejected"
  | "Withdrawn";

export interface Application {
  id: string;
  studentId: string;
  university: string;
  program: string;
  status: ApplicationStatus;
  lastUpdated: string;
  deadline: string;
}

const d = new Date();
const getFutureDate = (days: number) => new Date(d.getTime() + days * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
const getPastDate = (days: number) => new Date(d.getTime() - days * 24 * 60 * 60 * 1000).toISOString().split('T')[0];


export let students: Student[] = [
  { id: "1", fullName: "Liam Johnson", email: "liam@example.com", avatarId: "avatar1", phoneNumber: '202-555-0101', passportNumber: 'L12345678', dateOfBirth: '1998-05-15', nationality: 'Canadian', preferredCountry: 'Germany', assignedConsultantId: 'consultant-1', notes: [
    { content: 'Initial consultation call. Very interested in AI programs at top-tier US universities. Strong academic background.', createdBy: 'Alice', createdAt: getPastDate(10), tags: ['consultation', 'academics'], visibility: 'Team' },
    { content: 'Followed up with a list of potential universities. Liam seems to favor Stanford and MIT.', createdBy: 'Alice', createdAt: getPastDate(8), tags: ['follow-up', 'university-list'], visibility: 'Team' },
    { content: 'Liam has started gathering his recommendation letters.', createdBy: 'Liam Johnson', createdAt: getPastDate(5), visibility: 'Private' },
    { content: 'Needs to finalize his statement of purpose by end of next week.', createdBy: 'Alice', createdAt: getPastDate(2), tags: ['action-item', 'deadline'], visibility: 'Team' },
  ] },
  { id: "2", fullName: "Olivia Smith", email: "olivia@example.com", avatarId: "avatar2", phoneNumber: '202-555-0102', passportNumber: 'O23456789', dateOfBirth: '1999-08-22', nationality: 'British', preferredCountry: 'Canada', assignedConsultantId: 'consultant-2', notes: [] },
  { id: "3", fullName: "Noah Williams", email: "noah@example.com", avatarId: "avatar3", phoneNumber: '202-555-0103', passportNumber: 'N34567890', dateOfBirth: '1997-11-30', nationality: 'Australian', preferredCountry: 'UK', assignedConsultantId: 'consultant-1', notes: [] },
  { id: "4", fullName: "Emma Brown", email: "emma@example.com", avatarId: "avatar4", phoneNumber: '202-555-0104', passportNumber: 'E45678901', dateOfBirth: '2000-02-10', nationality: 'American', preferredCountry: 'Australia', assignedConsultantId: 'consultant-2', notes: [] },
  { id: "5", fullName: "Ava Jones", email: "ava@example.com", avatarId: "avatar5", phoneNumber: '202-555-0105', passportNumber: 'A56789012', dateOfBirth: '1999-12-05', nationality: 'New Zealander', preferredCountry: 'Canada', assignedConsultantId: 'consultant-1', notes: [] },
];

// Function to add a new student (simulated)
export const addStudent = (studentData: Omit<Student, 'id' | 'assignedConsultantId' | 'avatarId' | 'notes'>): Student => {
    const newId = (Math.max(...students.map(s => parseInt(s.id))) + 1).toString();
    const newAvatarId = `avatar${(students.length % 5) + 1}`; // Cycle through avatars
    const newStudent: Student = {
        ...studentData,
        id: newId,
        assignedConsultantId: 'consultant-1', // Default assignment
        avatarId: newAvatarId,
        notes: [],
    };
    students.push(newStudent);
    return newStudent;
};

export let applications: Application[] = [
  { id: "app-1", studentId: "1", university: "University of Toronto", program: "Computer Science", status: "Offer Accepted", lastUpdated: "2 days ago", deadline: getFutureDate(5) },
  { id: "app-2", studentId: "2", university: "McGill University", program: "Mechanical Engineering", status: "Submitted", lastUpdated: "1 day ago", deadline: getFutureDate(12) },
  { id: "app-3", studentId: "3", university: "University of British Columbia", program: "Business Administration", status: "Document Collection", lastUpdated: "5 hours ago", deadline: getFutureDate(25) },
  { id: "app-4", studentId: "4", university: "University of Alberta", program: "Medicine", status: "Rejected", lastUpdated: "3 days ago", deadline: getPastDate(-10) },
  { id: "app-5", studentId: "5", university: "University of Waterloo", program: "Software Engineering", status: "Ready to Submit", lastUpdated: "1 week ago", deadline: getFutureDate(45) },
  { id: "app-6", studentId: "1", university: "Stanford University", program: "Data Science", status: "Under Review", lastUpdated: "4 days ago", deadline: getFutureDate(80) },
  { id: "app-7", studentId: "2", university: "Harvard University", program: "Law", status: "Additional Documents Requested", lastUpdated: "6 days ago", deadline: getFutureDate(3) },
];

// Function to add a new application (simulated)
export const addApplication = (applicationData: Omit<Application, 'id' | 'status' | 'lastUpdated'>): Application => {
    const newId = `app-${applications.length + 1}`;
    const newApplication: Application = {
        ...applicationData,
        id: newId,
        status: 'Draft',
        lastUpdated: 'Just now',
    };
    applications.unshift(newApplication); // Add to the top of the list
    return newApplication;
};


export type TaskPriority = 'Low' | 'Medium' | 'High' | 'Critical';
export type TaskStatus = 'Open' | 'In Progress' | 'Completed' | 'Cancelled';

export interface Task {
    id: string;
    title: string;
    status: TaskStatus;
    priority: TaskPriority;
    dueDate: string;
    assignedTo: string; // studentId or staffId
}

export const tasks: Task[] = [
    { id: 'task-1', title: "Submit Liam's transcript to UofT", status: 'Completed', priority: 'High', dueDate: getPastDate(2), assignedTo: 'consultant-1' },
    { id: 'task-2', title: "Follow up with Olivia on recommendation letter", status: 'In Progress', priority: 'Medium', dueDate: getFutureDate(3), assignedTo: 'consultant-1' },
    { id: 'task-3', title: "Prepare Noah's visa documents", status: 'Open', priority: 'High', dueDate: getFutureDate(10), assignedTo: 'consultant-2' },
    { id: 'task-4', title: "Review Emma's Statement of Purpose", status: 'Open', priority: 'Medium', dueDate: getFutureDate(5), assignedTo: 'consultant-2' },
    { id: 'task-5', title: "Confirm Ava's portfolio submission", status: 'In Progress', priority: 'Critical', dueDate: getFutureDate(1), assignedTo: 'consultant-1' },
    { id: 'task-6', title: "Send reminders for application fee payment", status: 'Open', priority: 'Low', dueDate: getFutureDate(14), assignedTo: 'consultant-2' },
    { id: 'task-7', title: "Finalize visa application for Liam", status: 'Open', priority: 'Critical', dueDate: getPastDate(1), assignedTo: 'consultant-1' }
];

export type PaymentStatus = 'Paid' | 'Pending' | 'Overdue' | 'Cancelled';
export type PaymentMethod = 'Cash' | 'Bank Transfer' | 'Card' | 'Online';

export interface Payment {
  id: string;
  studentId: string;
  amount: number;
  dueDate: string;
  paymentDate?: string;
  status: PaymentStatus;
  paymentMethod?: PaymentMethod;
  description: string;
}

export const payments: Payment[] = [
    { id: 'pay-1', studentId: '1', amount: 500, dueDate: getPastDate(10), paymentDate: getPastDate(11), status: 'Paid', paymentMethod: 'Card', description: 'Consultation Fee' },
    { id: 'pay-2', studentId: '2', amount: 2000, dueDate: getPastDate(5), paymentDate: getPastDate(5), status: 'Paid', paymentMethod: 'Bank Transfer', description: 'Application Fee Batch 1' },
    { id: 'pay-3', studentId: '3', amount: 750, dueDate: getFutureDate(5), status: 'Pending', description: 'Visa Assistance Fee' },
    { id: 'pay-4', studentId: '4', amount: 1200, dueDate: getPastDate(2), status: 'Overdue', description: 'University Application Fee' },
    { id: 'pay-5', studentId: '1', amount: 300, dueDate: getFutureDate(20), status: 'Pending', description: 'Document Attestation' },
    { id: 'pay-6', studentId: '2', amount: 450, dueDate: getPastDate(1), status: 'Overdue', description: 'Courier Charges' }
]

export type UserRole = "Super Admin" | "Admin" | "Consultant" | "Document Officer" | "Finance Officer" | "Client (Student)";

export interface User {
  id: string;
  fullName: string;
  email: string;
  role: UserRole;
}

export let users: User[] = [
  { id: 'user-1', fullName: 'Super Admin', email: 'super.admin@studyflow.com', role: 'Super Admin' },
  { id: 'user-2', fullName: 'Admin User', email: 'admin@studyflow.com', role: 'Admin' },
  { id: 'consultant-1', fullName: 'Alice', email: 'consultant@studyflow.com', role: 'Consultant' },
  { id: 'consultant-2', fullName: 'Bob', email: 'consultant2@studyflow.com', role: 'Consultant' },
  { id: 'user-4', fullName: 'Document Officer', email: 'doc.officer@studyflow.com', role: 'Document Officer' },
  { id: 'user-5', fullName: 'Finance Officer', email: 'finance.officer@studyflow.com', role: 'Finance Officer' },
  { id: 'user-6', fullName: 'Student User', email: 'student@studyflow.com', role: 'Client (Student)' },
];

export const addUser = (userData: User) => {
    if (!users.find(u => u.id === userData.id)) {
        users.push(userData);
    }
}

export type AppointmentStatus = "Scheduled" | "Completed" | "Rescheduled" | "Cancelled";

export interface EmbassyAppointment {
  id: string;
  studentId: string;
  visaApplicationId: string;
  embassyLocation: string;
  appointmentDateTime: string;
  confirmationNumber?: string;
  specialInstructions?: string;
  status: AppointmentStatus;
}

export const appointments: EmbassyAppointment[] = [
    {
        id: "appt-1",
        studentId: "1",
        visaApplicationId: "visa-1",
        embassyLocation: "German Embassy, Ottawa",
        appointmentDateTime: new Date(new Date().setDate(new Date().getDate() + 20)).toISOString(),
        confirmationNumber: "DE-OTT-987654",
        status: "Scheduled",
        specialInstructions: "Please bring original copies of all uploaded documents. Arrive 15 minutes early."
    }
];

export const addAppointment = (appointment: Omit<EmbassyAppointment, 'id'>): EmbassyAppointment => {
    const newAppointment = { ...appointment, id: `appt-${Date.now()}` };
    const index = appointments.findIndex(a => a.studentId === appointment.studentId);
    if (index !== -1) {
        appointments[index] = newAppointment;
    } else {
        appointments.push(newAppointment);
    }
    return newAppointment;
}
