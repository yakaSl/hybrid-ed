export interface Student {
  id: string;
  name: string;
  email: string;
  avatarId: string;
}

export type ApplicationStatus = "In Progress" | "Submitted" | "Accepted" | "Rejected";

export interface Application {
  id: string;
  studentId: string;
  university: string;
  program: string;
  status: ApplicationStatus;
  lastUpdated: string;
}

export const students: Student[] = [
  { id: "1", name: "Liam Johnson", email: "liam@example.com", avatarId: "avatar1" },
  { id: "2", name: "Olivia Smith", email: "olivia@example.com", avatarId: "avatar2" },
  { id: "3", name: "Noah Williams", email: "noah@example.com", avatarId: "avatar3" },
  { id: "4", name: "Emma Brown", email: "emma@example.com", avatarId: "avatar4" },
  { id: "5", name: "Ava Jones", email: "ava@example.com", avatarId: "avatar5" },
];

export const applications: Application[] = [
  { id: "app-1", studentId: "1", university: "University of Toronto", program: "Computer Science", status: "Accepted", lastUpdated: "2 days ago" },
  { id: "app-2", studentId: "2", university: "McGill University", program: "Mechanical Engineering", status: "Submitted", lastUpdated: "1 day ago" },
  { id: "app-3", studentId: "3", university: "University of British Columbia", program: "Business Administration", status: "In Progress", lastUpdated: "5 hours ago" },
  { id: "app-4", studentId: "4", university: "University of Alberta", program: "Medicine", status: "Rejected", lastUpdated: "3 days ago" },
  { id_1: "app-5", id: "app-5", studentId: "5", university: "University of Waterloo", program: "Software Engineering", status: "In Progress", lastUpdated: "1 week ago" },
  { id: "app-6", studentId: "1", university: "Stanford University", program: "Data Science", status: "Submitted", lastUpdated: "4 days ago" },
  { id: "app-7", studentId: "2", university: "Harvard University", program: "Law", status: "In Progress", lastUpdated: "6 days ago" },
];

export interface Task {
    id: string;
    title: string;
    status: 'To-Do' | 'In Progress' | 'Done';
    dueDate: string;
    assignedTo: string; // studentId or staffId
}

export const tasks: Task[] = [
    { id: 'task-1', title: "Submit Liam's transcript to UofT", status: 'Done', dueDate: '2024-07-15', assignedTo: 'consultant-1' },
    { id: 'task-2', title: "Follow up with Olivia on recommendation letter", status: 'In Progress', dueDate: '2024-07-25', assignedTo: 'consultant-1' },
    { id: 'task-3', title: "Prepare Noah's visa documents", status: 'To-Do', dueDate: '2024-08-01', assignedTo: 'consultant-2' },
]
