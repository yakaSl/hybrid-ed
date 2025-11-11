'use server';

import { Firestore, collection, writeBatch } from 'firebase/firestore';
import {
  students,
  applications,
  tasks,
  users,
  payments,
  appointments,
} from './placeholder-data';
import { documentTemplates } from './document-templates';
import { visaDocumentTemplates } from './visa-document-templates';

/**
 * Seeds the Firestore database with the placeholder data.
 * This is a destructive operation and will overwrite existing data in the collections.
 */
export async function seedDatabase(db: Firestore) {
  try {
    const batch = writeBatch(db);

    // Seed users and roles
    users.forEach((user) => {
      const userRef = doc(db, 'users', user.id);
      batch.set(userRef, {
        id: user.id,
        fullName: user.fullName,
        email: user.email,
        role: user.role,
        // Add other fields from your User entity if needed
        contactNumber: ``,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });

      const roleRef = doc(db, 'roles', user.id);
      batch.set(roleRef, { role: user.role });
    });

    // Seed students
    students.forEach((student) => {
      const { id, ...studentData } = student;
      const studentRef = doc(db, 'students', id);
      batch.set(studentRef, studentData);
    });

    // Seed applications
    applications.forEach((app) => {
      const { id, ...appData } = app;
      const appRef = doc(db, 'applications', id);
      batch.set(appRef, appData);
    });

    // Seed tasks
    tasks.forEach((task) => {
      const { id, ...taskData } = task;
      const taskRef = doc(db, 'tasks', id);
      batch.set(taskRef, taskData);
    });

    // Seed payments
    payments.forEach((payment) => {
      const { id, ...paymentData } = payment;
      const paymentRef = doc(db, 'payments', id);
      batch.set(paymentRef, paymentData);
    });
    
    // Seed appointments
    appointments.forEach((appointment) => {
        const { id, ...appointmentData } = appointment;
        const studentId = appointment.studentId;
        const visaAppId = appointment.visaApplicationId;
        // This path is a bit arbitrary since we don't have real visa apps yet
        const apptRef = doc(db, `students/${studentId}/visaApplications/${visaAppId}/appointments`, id);
        batch.set(apptRef, appointmentData);
    });

    // Seed document types
    documentTemplates.forEach(template => {
        template.items.forEach(item => {
            const docTypeRef = doc(db, 'documentTypes', item.id);
            batch.set(docTypeRef, {
                id: item.id,
                name: item.name,
                description: item.description,
                country: template.country,
                isRequired: true, // Defaulting, you might want to make this configurable
                expiryTracking: item.name.toLowerCase().includes('passport'), // Example logic
            });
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
