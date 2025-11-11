'use server';

import { Firestore, collection, doc, writeBatch } from 'firebase/firestore';

const users = [
  { id: 'admin-user', fullName: 'Super Admin', email: 'super.admin@studyflow.com', role: 'Super Admin' },
  { id: 'consultant-1', fullName: 'Alice', email: 'alice@studyflow.com', role: 'Consultant' },
  { id: 'consultant-2', fullName: 'Bob', email: 'bob@studyflow.com', role: 'Consultant' },
  { id: 'student-user-1', fullName: 'Liam Johnson', email: 'liam@example.com', role: 'Client (Student)' },
  { id: 'student-user-2', fullName: 'Olivia Smith', email: 'olivia@example.com', role: 'Client (Student)' },
  { id: 'student-user-3', fullName: 'Noah Williams', email: 'noah@example.com', role: 'Client (Student)' },
];

const students = [
  { id: "student-1", studentId: "S001", fullName: "Liam Johnson", email: "liam@example.com", photoURL: "https://images.unsplash.com/photo-1590086782792-42dd2350140d?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3NDE5ODJ8MHwxfHNlYXJjaHw1fHxwZXJzb24lMjBwb3J0cmFpdHxlbnwwfHx8fDE3NjI4MDgwNTN8MA&ixlib=rb-4.1.0&q=80&w=1080", phone: '202-555-0101', passportNumber: 'L12345678', dateOfBirth: new Date('1998-05-15'), nationality: 'Canadian', preferredCountry: 'Germany', assignedConsultantId: 'consultant-1', assignedConsultantName: "Alice", portalUserId: 'student-user-1' },
  { id: "student-2", studentId: "S002", fullName: "Olivia Smith", email: "olivia@example.com", photoURL: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3NDE5ODJ8MHwxfHNlYXJjaHw2fHxwZXJzb24lMjBwb3J0cmFpdHxlbnwwfHx8fDE3NjI4MDgwNTN8MA&ixlib=rb-4.1.0&q=80&w=1080", phone: '202-555-0102', passportNumber: 'O23456789', dateOfBirth: new Date('1999-08-22'), nationality: 'British', preferredCountry: 'Canada', assignedConsultantId: 'consultant-2', assignedConsultantName: "Bob", portalUserId: 'student-user-2' },
  { id: "student-3", studentId: "S003", fullName: "Noah Williams", email: "noah@example.com", photoURL: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3NDE5ODJ8MHwxfHNlYXJjaHw2fHxwZXJzb24lMjBwb3J0cmFpdHxlbnwwfHx8fDE3NjI4MDgwNTN8MA&ixlib=rb-4.1.0&q=80&w=1080", phone: '202-555-0103', passportNumber: 'N34567890', dateOfBirth: new Date('1997-11-30'), nationality: 'Australian', preferredCountry: 'UK', assignedConsultantId: 'consultant-1', assignedConsultantName: "Alice", portalUserId: 'student-user-3' },
];

const applications = [
  { studentId: "student-1", universityName: "University of Toronto", courseName: "Computer Science", status: "offer_accepted", applicationDeadline: new Date(new Date().setDate(new Date().getDate() + 5)) },
  { studentId: "student-2", universityName: "McGill University", courseName: "Mechanical Engineering", status: "submitted", applicationDeadline: new Date(new Date().setDate(new Date().getDate() + 12)) },
  { studentId: "student-3", universityName: "University of British Columbia", courseName: "Business Administration", status: "document_collection", applicationDeadline: new Date(new Date().setDate(new Date().getDate() + 25)) },
];

const tasks = [
    { title: "Submit Liam's transcript to UofT", status: 'completed', priority: 'high', dueDate: new Date(new Date().setDate(new Date().getDate() - 2)), assignedTo: 'consultant-1', assignedToName: 'Alice', studentId: 'student-1', studentName: "Liam Johnson" },
    { title: "Follow up with Olivia on recommendation letter", status: 'in_progress', priority: 'medium', dueDate: new Date(new Date().setDate(new Date().getDate() + 3)), assignedTo: 'consultant-1', assignedToName: 'Alice', studentId: 'student-2', studentName: "Olivia Smith" },
];

const payments = [
    { studentId: 'student-1', amount: 500, dueDate: new Date(new Date().setDate(new Date().getDate() - 10)), paymentDate: new Date(new Date().setDate(new Date().getDate() - 11)), status: 'paid', paymentMethod: 'Card', description: 'Consultation Fee' },
    { studentId: 'student-2', amount: 2000, dueDate: new Date(new Date().setDate(new Date().getDate() - 5)), paymentDate: new Date(new Date().setDate(new Date().getDate() - 5)), status: 'paid', paymentMethod: 'Bank Transfer', description: 'Application Fee Batch 1' },
];

/**
 * Seeds the Firestore database with the placeholder data.
 * This is a destructive operation and will overwrite existing data in the collections.
 */
export async function seedDatabase(db: Firestore) {
  if (!db) {
    throw new Error("Firestore instance is not available. Make sure Firebase is initialized.");
  }
  try {
    const batch = writeBatch(db);

    // Seed users and roles
    users.forEach((user) => {
      const userRef = doc(db, 'users', user.id);
      batch.set(userRef, {
        fullName: user.fullName,
        email: user.email,
        role: user.role,
        isActive: true,
        metadata: { createdAt: new Date(), updatedAt: new Date() }
      });
      
      const roleRef = doc(db, 'roles', user.id);
      batch.set(roleRef, { role: user.role });
    });

    // Seed students
    students.forEach((student) => {
      const { id, ...studentData } = student;
      const studentRef = doc(db, 'students', id);
      batch.set(studentRef, {
          ...studentData,
          archived: false,
          status: 'active',
          metadata: { createdAt: new Date(), updatedAt: new Date(), createdBy: "admin-user" }
      });
    });

    // Seed applications as a subcollection
    applications.forEach((app, index) => {
      const appRef = doc(db, `students/${app.studentId}/applications`, `app-${index + 1}`);
      batch.set(appRef, {
          ...app,
          id: `app-${index + 1}`,
          metadata: { createdAt: new Date(), updatedAt: new Date(), createdBy: 'admin-user' }
      });
    });

    // Seed tasks
    tasks.forEach((task, index) => {
      const taskRef = doc(db, 'tasks', `task-${index+1}`);
      batch.set(taskRef, {
          ...task,
          id: `task-${index+1}`,
          metadata: { createdAt: new Date(), updatedAt: new Date() }
      });
    });

    // Seed payments as a subcollection
    payments.forEach((payment, index) => {
      const paymentRef = doc(db, `students/${payment.studentId}/payments`, `pay-${index + 1}`);
      batch.set(paymentRef, {
          ...payment,
          id: `pay-${index + 1}`,
          metadata: { createdAt: new Date() }
      });
    });

    // Commit the batch
    await batch.commit();
    console.log('Database seeded successfully!');
    return { success: true };
  } catch (error) {
    console.error('Error seeding database:', error);
    return { success: false, error: (error as Error).message };
  }
}
