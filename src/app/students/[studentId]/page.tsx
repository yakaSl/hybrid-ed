'use client';

import { AppLayout } from "@/components/layout/app-layout";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogTrigger, DialogClose } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { students, applications, Task, tasks, Application, ApplicationStatus } from "@/lib/placeholder-data";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { Building, Calendar, Edit, FileText, Mail, Phone, UserCheck, CheckCircle, UploadCloud, File as FileIcon, X, History, ThumbsUp, ThumbsDown } from "lucide-react";
import { notFound, useParams } from "next/navigation";
import { useUser } from "@/firebase";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
    Table,
    TableHeader,
    TableRow,
    TableHead,
    TableBody,
    TableCell
  } from "@/components/ui/table";
import { documentTemplates, DocumentChecklistItem } from "@/lib/document-templates";
import { Badge } from "@/components/ui/badge";
import { ApplicationReadiness } from "@/components/students/application-readiness";
import { PreVisaChecklist } from "@/components/students/pre-visa-checklist";
import { VisaDocumentChecklist } from "@/components/students/visa-document-checklist";

const statusStyles: { [key in ApplicationStatus]: string } = {
    "Draft": "bg-gray-100 text-gray-800",
    "Document Collection": "bg-blue-100 text-blue-800",
    "Ready to Submit": "bg-cyan-100 text-cyan-800",
    "Submitted": "bg-yellow-100 text-yellow-800",
    "Under Review": "bg-yellow-100 text-yellow-800",
    "Additional Documents Requested": "bg-orange-100 text-orange-800",
    "Interview Scheduled": "bg-purple-100 text-purple-800",
    "Offer Received": "bg-green-100 text-green-800",
    "Offer Accepted": "bg-green-100 text-green-800",
    "Offer Declined": "bg-red-100 text-red-800",
    "Rejected": "bg-red-100 text-red-800",
    "Withdrawn": "bg-gray-100 text-gray-800",
};


const ApplicationsTable = ({ applications, showStudent = true }: { applications: Application[], showStudent?: boolean }) => {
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
                    <Badge className={`font-medium ${statusStyles[app.status] ?? 'bg-gray-100 text-gray-800'}`}>{app.status}</Badge>
                </TableCell>
                <TableCell>{app.lastUpdated}</TableCell>
            </TableRow>
            ))}
        </TableBody>
        </Table>
    );
};

export type DocumentStatus = "Not Uploaded" | "Uploaded - Pending Verification" | "Verified" | "Rejected" | "Expired";

export interface DocumentVersion {
    version: number;
    status: DocumentStatus;
    fileName?: string;
    fileSize?: number;
    uploadDate?: string;
    uploadedBy?: string;
    rejectionReason?: string;
}

export interface DocumentState {
    versions: DocumentVersion[];
}

function StudentProfilePage() {
    const { user, isUserLoading } = useUser();
    const router = useRouter();
    const params = useParams();
    const studentId = params.studentId as string;
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [uploadingDoc, setUploadingDoc] = useState<DocumentChecklistItem | null>(null);
    const [rejectionReason, setRejectionReason] = useState("");
    const [verifyingDoc, setVerifyingDoc] = useState<{ docId: string; version: number } | null>(null);


    const student = students.find((s) => s.id === studentId);
    
    const countryChecklist = documentTemplates.find(template => template.country === student?.preferredCountry);
    const initialDocStates = countryChecklist?.items.reduce((acc, item) => {
        acc[item.id] = { versions: [] };
        return acc;
    }, {} as Record<string, DocumentState>) || {};

    const [documentStates, setDocumentStates] = useState<Record<string, DocumentState>>(initialDocStates);

    // Mock data for pre-visa checklist
    const visaChecklistStatus = {
        bankAccountOpened: true,
        bankConfirmationReceived: true,
        healthInsuranceApplied: true,
        healthInsuranceConfirmed: false,
        allDocumentsCollected: false,
      };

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

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
        setSelectedFile(e.target.files[0]);
    }
  }

  const handleUpload = () => {
    if (selectedFile && uploadingDoc) {
        const currentState = documentStates[uploadingDoc.id];
        const newVersionNumber = (currentState.versions[currentState.versions.length - 1]?.version || 0) + 1;
        
        const studentIdFormatted = student.id.padStart(4, '0');
        const docTypeFormatted = uploadingDoc.name.replace(/\s+/g, '');
        const dateFormatted = new Date().toISOString().slice(0, 10).replace(/-/g, '');
        const extension = selectedFile.name.split('.').pop();
        const newFileName = `${studentIdFormatted}_${docTypeFormatted}_${dateFormatted}_v${newVersionNumber}.${extension}`;

        const newVersion: DocumentVersion = {
            version: newVersionNumber,
            status: 'Uploaded - Pending Verification',
            fileName: newFileName,
            fileSize: selectedFile.size,
            uploadDate: new Date().toLocaleDateString(),
            uploadedBy: user?.displayName || 'Consultant'
        };

        setDocumentStates(prev => ({
            ...prev,
            [uploadingDoc.id]: {
                ...prev[uploadingDoc.id],
                versions: [...prev[uploadingDoc.id].versions, newVersion],
            }
        }));

        setSelectedFile(null);
        setUploadingDoc(null);
    }
  }
  
  const getStatusBadge = (status: DocumentStatus) => {
    const styles: Record<DocumentStatus, string> = {
        "Not Uploaded": "bg-gray-100 text-gray-800",
        "Uploaded - Pending Verification": "bg-yellow-100 text-yellow-800",
        "Verified": "bg-green-100 text-green-800",
        "Rejected": "bg-red-100 text-red-800",
        "Expired": "bg-orange-100 text-orange-800",
    };
    return <Badge className={`${styles[status]} hover:${styles[status]}`}>{status}</Badge>;
  }

  const handleVerification = (docId: string, version: number, newStatus: "Verified" | "Rejected") => {
    setDocumentStates(prev => {
        const docState = prev[docId];
        const updatedVersions = docState.versions.map(v => {
            if (v.version === version) {
                const updatedVersion = { ...v, status: newStatus };
                if (newStatus === "Rejected") {
                    updatedVersion.rejectionReason = rejectionReason;
                }
                return updatedVersion;
            }
            return v;
        });
        return {
            ...prev,
            [docId]: { ...docState, versions: updatedVersions }
        };
    });
    setRejectionReason("");
    setVerifyingDoc(null);
  };
  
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
                 <Tabs defaultValue="documents">
                    <TabsList>
                        <TabsTrigger value="applications">Applications</TabsTrigger>
                        <TabsTrigger value="documents">Documents</TabsTrigger>
                        <TabsTrigger value="visa">Visa</TabsTrigger>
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
                            {countryChecklist && <ApplicationReadiness checklist={countryChecklist} documentStates={documentStates} />}
                            
                            {countryChecklist ? (
                                    countryChecklist.items.map(item => {
                                        const docState = documentStates[item.id];
                                        const latestVersion = docState?.versions[docState.versions.length - 1];
                                        const status = latestVersion?.status || "Not Uploaded";

                                        return (
                                        <Dialog key={item.id} onOpenChange={(isOpen) => !isOpen && setVerifyingDoc(null)}>
                                            <div className="flex justify-between items-center p-3 rounded-md border bg-card">
                                                <div>
                                                    <p className="font-medium">{item.name}</p>
                                                    <p className="text-sm text-muted-foreground">{item.description}</p>
                                                    {latestVersion && (
                                                        <div className="text-xs text-muted-foreground mt-1 space-y-1">
                                                            <p><span className="font-medium text-blue-500">{latestVersion.fileName}</span> (v{latestVersion.version})</p>
                                                            <p>Uploaded by {latestVersion.uploadedBy} on {latestVersion.uploadDate}</p>
                                                            {latestVersion.status === "Rejected" && latestVersion.rejectionReason && (
                                                                <p className="text-red-500">Reason: {latestVersion.rejectionReason}</p>
                                                            )}
                                                        </div>
                                                    )}
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    {getStatusBadge(status)}
                                                    {docState?.versions.length > 0 && (
                                                        <Button variant="ghost" size="icon" className="h-8 w-8">
                                                            <History className="h-4 w-4" />
                                                        </Button>
                                                    )}

                                                    {status === "Uploaded - Pending Verification" && (
                                                        <>
                                                        <Button variant="outline" size="sm" className="h-8 border-green-500 text-green-500 hover:bg-green-50 hover:text-green-600" onClick={() => handleVerification(item.id, latestVersion!.version, "Verified")}>
                                                            <ThumbsUp className="mr-2 h-4 w-4" />
                                                            Verify
                                                        </Button>
                                                        <DialogTrigger asChild>
                                                            <Button variant="outline" size="sm" className="h-8 border-red-500 text-red-500 hover:bg-red-50 hover:text-red-600" onClick={() => setVerifyingDoc({docId: item.id, version: latestVersion!.version })}>
                                                            <ThumbsDown className="mr-2 h-4 w-4" />
                                                            Reject
                                                            </Button>
                                                        </DialogTrigger>
                                                        </>
                                                    )}
                                                    
                                                    {(status === "Not Uploaded" || status === "Rejected" || status === "Verified" || status === "Expired") && (
                                                    <DialogTrigger asChild>
                                                        <Button variant="outline" size="sm" onClick={() => { setUploadingDoc(item); setSelectedFile(null); }}>
                                                            {latestVersion ? 'Upload New Version' : 'Upload'}
                                                        </Button>
                                                    </DialogTrigger>
                                                    )}
                                                </div>
                                            </div>
                                            <DialogContent className="sm:max-w-[425px]">
                                                {verifyingDoc && verifyingDoc.docId === item.id ? (
                                                    <>
                                                    <DialogHeader>
                                                        <DialogTitle>Reject Document</DialogTitle>
                                                        <DialogDescription>
                                                        Please provide a reason for rejecting this document. This will be visible to the uploader.
                                                        </DialogDescription>
                                                    </DialogHeader>
                                                    <div className="py-4">
                                                        <Textarea 
                                                            placeholder="e.g., Document is blurry, incorrect document type..."
                                                            value={rejectionReason}
                                                            onChange={(e) => setRejectionReason(e.target.value)}
                                                        />
                                                    </div>
                                                    <DialogFooter>
                                                        <DialogClose asChild>
                                                            <Button type="button" variant="outline">Cancel</Button>
                                                        </DialogClose>
                                                        <DialogClose asChild>
                                                            <Button variant="destructive" onClick={() => handleVerification(verifyingDoc.docId, verifyingDoc.version, "Rejected")} disabled={!rejectionReason}>
                                                                Confirm Rejection
                                                            </Button>
                                                        </DialogClose>
                                                    </DialogFooter>
                                                    </>
                                                ) : (
                                                    <>
                                                    <DialogHeader>
                                                        <DialogTitle>Upload: {uploadingDoc?.name}</DialogTitle>
                                                        <DialogDescription>{uploadingDoc?.description}</DialogDescription>
                                                    </DialogHeader>
                                                    <div className="space-y-4 py-4">
                                                        {!selectedFile ? (
                                                            <div className="relative border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                                                                <UploadCloud className="mx-auto h-12 w-12 text-gray-400" />
                                                                <p className="mt-2 text-sm text-muted-foreground">Drag & drop a file here, or click to select a file</p>
                                                                <Input id="file-upload" type="file" className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" onChange={handleFileSelect}/>
                                                            </div>
                                                        ) : (
                                                            <div className="relative rounded-lg border p-4 flex items-center justify-between">
                                                                <div className="flex items-center gap-3">
                                                                    <FileIcon className="h-6 w-6 text-primary" />
                                                                    <div>
                                                                        <p className="text-sm font-medium">{selectedFile.name}</p>
                                                                        <p className="text-xs text-muted-foreground">{(selectedFile.size / 1024).toFixed(2)} KB</p>
                                                                    </div>
                                                                </div>
                                                                <Button variant="ghost" size="icon" onClick={() => setSelectedFile(null)}>
                                                                    <X className="h-4 w-4" />
                                                                </Button>
                                                            </div>
                                                        )}
                                                    </div>
                                                    <DialogFooter>
                                                        <DialogClose asChild>
                                                            <Button type="button" variant="outline">Cancel</Button>
                                                        </DialogClose>
                                                        <DialogClose asChild>
                                                            <Button onClick={handleUpload} disabled={!selectedFile}>Upload & Save</Button>
                                                        </DialogClose>
                                                    </DialogFooter>
                                                    </>
                                                )}
                                            </DialogContent>
                                        </Dialog>
                                    )})
                                ) : (
                                    <p>No document checklist found for {student.preferredCountry}.</p>
                                )}
                            
                            </CardContent>
                        </Card>
                    </TabsContent>
                    <TabsContent value="visa" className="space-y-4">
                        <Card>
                            <CardHeader>
                                <CardTitle>Pre-Visa Checklist</CardTitle>
                                <CardDescription>Status of requirements before starting the visa application.</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <PreVisaChecklist status={visaChecklistStatus} />
                                <div className="mt-6 flex justify-end">
                                    <Button disabled>Start Visa Application</Button>
                                </div>
                            </CardContent>
                        </Card>
                        <VisaDocumentChecklist studentCountry={student.preferredCountry} />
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
