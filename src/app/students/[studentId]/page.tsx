'use client';

import { AppLayout } from "@/components/layout/app-layout";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { students, applications, Task, tasks } from "@/lib/placeholder-data";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { Building, Calendar, Edit, FileText, Mail, Phone, UserCheck, CheckCircle } from "lucide-react";
import { notFound, useParams } from "next/navigation";
import { useUser } from "@/firebase";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import {
    Table,
    TableHeader,
    TableRow,
    TableHead,
    TableBody,
    TableCell,
  } from "@/components/ui/table";
import { documentTemplates } from "@/lib/document-templates";

function StudentProfilePage() {
    const { user, isUserLoading } = useUser();
    const router = useRouter();
    const params = useParams();
    const studentId = params.studentId as string;

    const student = students.find((s) => s.id === studentId);
    
    useEffect(() => {
        if (!isUserLoading && !user) {
        router.push('/login');
        }
    }, [user, isUserLoading, router]);

    if (isUserLoading || !user) {
        return <div>Loading...</div>; // Or a proper loading spinner
    }

    if (!student) {
        notFound();
    }

    const studentApplications = applications.filter(app => app.studentId === student.id);
    const studentTasks = tasks.filter(task => task.assignedTo === student.id || task.title.includes(student.fullName.split(' ')[0]));
    const countryChecklist = documentTemplates.find(template => template.country === student.preferredCountry);


  const getStudentAvatar = (avatarId: string) => {
    return (
      PlaceHolderImages.find((img) => img.id === avatarId)?.imageUrl ??
      `https://picsum.photos/seed/${avatarId}/96/96`
    );
  };

  const getConsultantName = (consultantId: string) => {
    // In a real app, you'd fetch this from your users data
    const consultants: {[key: string]: string} = {
        'consultant-1': 'Alice',
        'consultant-2': 'Bob'
    }
    return consultants[consultantId] || 'Unassigned';
  }

  return (
    <AppLayout>
      <PageHeader
        title={student.fullName}
        description={`Student ID: ${student.id}`}
      >
        <Button variant="outline">
          <Edit className="mr-2 h-4 w-4" />
          Edit Profile
        </Button>
      </PageHeader>
      <main className="flex-1 space-y-4 p-4 pt-6 md:p-8">
        <div className="grid gap-4 md:grid-cols-3">
            {/* Left Column - Student Info */}
            <div className="md:col-span-1 space-y-4">
                <Card>
                    <CardHeader className="flex flex-row items-center gap-4">
                        <Avatar className="h-24 w-24">
                            <AvatarImage src={getStudentAvatar(student.avatarId)} alt={student.fullName} />
                            <AvatarFallback>{student.fullName.split(" ").map((n) => n[0]).join("")}</AvatarFallback>
                        </Avatar>
                        <div>
                            <CardTitle className="text-2xl">{student.fullName}</CardTitle>
                            <CardDescription>{student.preferredCountry}</CardDescription>
                        </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                         <div className="flex items-center gap-2">
                            <Mail className="h-4 w-4 text-muted-foreground" />
                            <span>{student.email}</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <Phone className="h-4 w-4 text-muted-foreground" />
                            <span>{student.phoneNumber}</span>
                        </div>
                         <div className="flex items-center gap-2">
                            <FileText className="h-4 w-4 text-muted-foreground" />
                            <span>Passport: {student.passportNumber}</span>
                        </div>
                         <div className="flex items-center gap-2">
                            <Calendar className="h-4 w-4 text-muted-foreground" />
                            <span>DOB: {student.dateOfBirth}</span>
                        </div>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between">
                        <CardTitle>Consultant</CardTitle>
                        <Button variant="outline" size="sm">
                            <UserCheck className="mr-2 h-4 w-4" />
                            Re-assign
                        </Button>
                    </CardHeader>
                    <CardContent>
                       <p className="text-sm font-medium">{getConsultantName(student.assignedConsultantId)}</p>
                       <p className="text-xs text-muted-foreground">Assigned Consultant</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader>
                        <CardTitle>Internal Notes</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-sm text-muted-foreground">
                            {student.notes || "No notes for this student."}
                        </p>
                    </CardContent>
                </Card>
            </div>

            {/* Right Column - Tabs for details */}
            <div className="md:col-span-2 space-y-4">
                 <Tabs defaultValue="applications">
                    <TabsList>
                        <TabsTrigger value="applications">Applications</TabsTrigger>
                        <TabsTrigger value="documents">Documents</TabsTrigger>
                        <TabsTrigger value="tasks">Tasks</TabsTrigger>
                    </TabsList>
                    <TabsContent value="applications">
                        <Card>
                            <CardHeader>
                                <CardTitle>Application History</CardTitle>
                                <CardDescription>All university applications for {student.fullName}.</CardDescription>
                            </CardHeader>
                            <CardContent>
                                {studentApplications.length > 0 ? (
                                <ApplicationsTable applications={studentApplications} showStudent={false} />
                                ) : (
                                    <p>No applications found for this student.</p>
                                )}
                            </CardContent>
                        </Card>
                    </TabsContent>
                    <TabsContent value="documents">
                        <Card>
                            <CardHeader>
                                <CardTitle>Document Checklist</CardTitle>
                                <CardDescription>Required documents for {student.preferredCountry}.</CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                {countryChecklist ? (
                                    countryChecklist.items.map(item => (
                                        <div key={item.id} className="flex justify-between items-center p-3 rounded-md border bg-card">
                                            <div>
                                                <p className="font-medium">{item.name}</p>
                                                <p className="text-sm text-muted-foreground">{item.description}</p>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                {/* Placeholder for status */}
                                                <span className="text-sm text-gray-500">Not Uploaded</span> 
                                                <Button variant="outline" size="sm">Upload</Button>
                                            </div>
                                        </div>
                                    ))
                                ) : (
                                    <p>No document checklist found for {student.preferredCountry}.</p>
                                )}
                            </CardContent>
                        </Card>
                    </TabsContent>
                    <TabsContent value="tasks">
                        <Card>
                            <CardHeader>
                                <CardTitle>Tasks</CardTitle>
                                <CardDescription>Tasks related to {student.fullName}.</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-2">
                                    {studentTasks.map(task => (
                                        <div key={task.id} className="flex justify-between items-center p-2 rounded-md border">
                                            <p>{task.title}</p>
                                            <span className={`px-2 py-1 text-xs rounded-full ${task.status === 'Done' ? 'bg-green-100 text-green-800' : task.status === 'In Progress' ? 'bg-yellow-100 text-yellow-800' : 'bg-gray-100 text-gray-800'}`}>{task.status}</span>
                                        </div>
                                    ))}
                                </div>
                            </CardContent>
                        </Card>
                    </TabsContent>
                </Tabs>
            </div>
        </div>
      </main>
    </AppLayout>
  );
}

export default StudentProfilePage;


const ApplicationsTable = ({ applications, showStudent = true }: { applications: any[], showStudent?: boolean }) => {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          {showStudent && <TableHead>Student</TableHead>}
          <TableHead>University</TableHead>
          <TableHead>Status</TableHead>
          <TableHead>Last Updated</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {applications.map((app) => (
          <TableRow key={app.id}>
             {showStudent && <TableCell>{app.studentId}</TableCell>}
            <TableCell>{app.university}</TableCell>
            <TableCell>
              <span className={`px-2 py-1 text-xs rounded-full ${app.status === 'Accepted' ? 'bg-green-100 text-green-800' : app.status === 'Submitted' ? 'bg-yellow-100 text-yellow-800' : 'bg-blue-100 text-blue-800'}`}>{app.status}</span>
            </TableCell>
            <TableCell>{app.lastUpdated}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
};
