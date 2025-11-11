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
import { Application, Task, Note, Payment, ApplicationStatus } from "@/lib/placeholder-data";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { Building, Calendar, Edit, FileText, Mail, Phone, UserCheck, CheckCircle, UploadCloud, File as FileIcon, X, History, ThumbsUp, ThumbsDown, PlusCircle, Search, Paperclip, Send } from "lucide-react";
import { notFound, useParams, useRouter } from "next/navigation";
import { useUser, useDoc, useCollection, useFirestore, useMemoFirebase } from "@/firebase";
import { useRole } from "@/hooks/useRole";
import { useEffect, useMemo, useState } from "react";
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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { EmbassyAppointmentCard } from "@/components/students/embassy-appointment-card";
import { collection, doc, query, where } from "firebase/firestore";

const statusStyles: { [key in ApplicationStatus]: string } = {
    "draft": "bg-gray-100 text-gray-800",
    "document_collection": "bg-blue-100 text-blue-800",
    "ready_to_submit": "bg-cyan-100 text-cyan-800",
    "submitted": "bg-yellow-100 text-yellow-800",
    "under_review": "bg-yellow-100 text-yellow-800",
    "additional_docs_requested": "bg-orange-100 text-orange-800",
    "interview_scheduled": "bg-purple-100 text-purple-800",
    "offer_received": "bg-green-100 text-green-800",
    "offer_accepted": "bg-green-100 text-green-800",
    "offer_declined": "bg-red-100 text-red-800",
    "rejected": "bg-red-100 text-red-800",
    "withdrawn": "bg-gray-100 text-gray-800",
};

const paymentStatusStyles: { [key: string]: string } = {
    "paid": "bg-green-100 text-green-800",
    "pending": "bg-yellow-100 text-yellow-800",
    "overdue": "bg-red-100 text-red-800",
    "cancelled": "bg-gray-100 text-gray-800",
};

const paymentMethodStyles: { [key: string]: string } = {
    "bank_transfer": "bg-blue-100 text-blue-800",
    "card": "bg-purple-100 text-purple-800",
    "cash": "bg-gray-200 text-gray-800",
    "online": "bg-indigo-100 text-indigo-800",
}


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
                <TableCell>{app.universityName}</TableCell>
                <TableCell>
                    <Badge className={cn('font-medium', statusStyles[app.status] ?? 'bg-gray-100 text-gray-800')}>{app.status}</Badge>
                </TableCell>
                <TableCell>{(app.metadata?.updatedAt as any)?.toDate().toLocaleDateString()}</TableCell>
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
    const { role, isRoleLoading } = useRole(user?.uid);
    const router = useRouter();
    const params = useParams();
    const studentId = params.studentId as string;
    const firestore = useFirestore();
    
    // Fetch student data
    const studentRef = useMemoFirebase(() => firestore && studentId ? doc(firestore, 'students', studentId) : null, [firestore, studentId]);
    const { data: student, isLoading: isStudentLoading } = useDoc(studentRef);

    // Fetch sub-collections
    const applicationsRef = useMemoFirebase(() => firestore && studentId ? collection(firestore, 'students', studentId, 'applications') : null, [firestore, studentId]);
    const { data: studentApplications, isLoading: applicationsLoading } = useCollection<Application>(applicationsRef);

    const paymentsRef = useMemoFirebase(() => firestore && studentId ? collection(firestore, 'students', studentId, 'payments') : null, [firestore, studentId]);
    const { data: studentPayments, isLoading: paymentsLoading } = useCollection<Payment>(paymentsRef);
    
    const notesRef = useMemoFirebase(() => firestore && studentId ? collection(firestore, 'students', studentId, 'notes') : null, [firestore, studentId]);
    const { data: studentNotes, isLoading: notesLoading } = useCollection<Note>(notesRef);

    const visaApplicationsRef = useMemoFirebase(() => firestore && studentId ? collection(firestore, 'students', studentId, 'visaApplications') : null, [firestore, studentId]);
    const { data: visaApplications, isLoading: visaApplicationsLoading } = useCollection(visaApplicationsRef);
    const primaryVisaApplication = useMemo(() => (visaApplications || [])[0], [visaApplications]);

    // Fetch related top-level collections
    const tasksQuery = useMemoFirebase(() => firestore && studentId ? query(collection(firestore, 'tasks'), where('studentId', '==', studentId)) : null, [firestore, studentId]);
    const { data: studentTasks, isLoading: tasksLoading } = useCollection<Task>(tasksQuery);
    
    const usersCollection = useMemoFirebase(() => firestore ? collection(firestore, 'users') : null, [firestore]);
    const { data: allUsers, isLoading: usersLoading } = useCollection(usersCollection);


    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [uploadingDoc, setUploadingDoc] = useState<DocumentChecklistItem | null>(null);
    const [rejectionReason, setRejectionReason] = useState("");
    const [verifyingDoc, setVerifyingDoc] = useState<{ docId: string; version: number } | null>(null);
    const [historyDoc, setHistoryDoc] = useState<DocumentChecklistItem | null>(null);
    const [noteSearch, setNoteSearch] = useState("");
    const [noteTagFilter, setNoteTagFilter] = useState("all");
    const [noteCreatorFilter, setNoteCreatorFilter] = useState("all");
    const [isReassignDialogOpen, setReassignDialogOpen] = useState(false);
    const [selectedConsultant, setSelectedConsultant] = useState(student?.assignedConsultantId || "");

    const countryChecklist = documentTemplates.find(template => template.country === student?.preferredCountry);
    const initialDocStates = countryChecklist?.items.reduce((acc, item) => {
        acc[item.id] = { versions: [] };
        return acc;
    }, {} as Record<string, DocumentState>) || {};

    const [documentStates, setDocumentStates] = useState<Record<string, DocumentState>>(initialDocStates);

    const filteredNotes = useMemo(() => {
        if (!studentNotes) return [];
        return studentNotes
          .filter(note => {
            const searchTermMatch = note.content.toLowerCase().includes(noteSearch.toLowerCase());
            const tagMatch = noteTagFilter === 'all' || (note.tags && note.tags.includes(noteTagFilter));
            const creatorMatch = noteCreatorFilter === 'all' || note.createdBy === noteCreatorFilter;
            return searchTermMatch && tagMatch && creatorMatch;
          })
          .sort((a, b) => (b.createdAt as any)?.toDate().getTime() - (a.createdAt as any)?.toDate().getTime());
      }, [studentNotes, noteSearch, noteTagFilter, noteCreatorFilter]);
    
      const allNoteTags = useMemo(() => {
        if (!studentNotes) return [];
        const tags = new Set<string>();
        studentNotes.forEach(note => note.tags?.forEach(tag => tags.add(tag)));
        return ['all', ...Array.from(tags)];
      }, [studentNotes]);
    
      const allNoteCreators = useMemo(() => {
        if (!studentNotes) return [];
        const creators = new Set<string>();
        studentNotes.forEach(note => creators.add(note.createdBy));
        return ['all', ...Array.from(creators)];
      }, [studentNotes]);


    // Mock data for pre-visa checklist
    const visaChecklistStatus = {
        bankAccountOpened: primaryVisaApplication?.preVisa?.bankAccount?.opened || false,
        bankConfirmationReceived: primaryVisaApplication?.preVisa?.bankAccount?.confirmationReceived || false,
        healthInsuranceApplied: primaryVisaApplication?.preVisa?.insurance?.applied || false,
        healthInsuranceConfirmed: primaryVisaApplication?.preVisa?.insurance?.confirmed || false,
        allDocumentsCollected: false, // This needs more complex logic based on document states
      };

    useEffect(() => {
        if (!isUserLoading && !user) {
            router.push('/login');
            return;
        }
        if (!isRoleLoading && role === 'student') {
            if (studentId !== user?.uid) {
                router.push(`/students/${user?.uid}`);
            }
        }
    }, [user, isUserLoading, role, isRoleLoading, studentId, router]);
    
    useEffect(() => {
        if (student) {
            setSelectedConsultant(student.assignedConsultantId);
        }
    }, [student]);

    const isLoading = isUserLoading || isRoleLoading || isStudentLoading || applicationsLoading || paymentsLoading || notesLoading || tasksLoading || usersLoading || visaApplicationsLoading;

    if (isLoading) {
        return <div>Loading...</div>; // Or a proper loading spinner
    }

    if (!student) {
        notFound();
    }

  const getStudentAvatar = (avatarId: string) => {
    return (
      PlaceHolderImages.find((img) => img.id === avatarId)?.imageUrl ??
      `https://picsum.photos/seed/${avatarId}/96/96`
    );
  };

  const getConsultantName = (consultantId: string) => {
    const consultant = allUsers?.find(u => u.id === consultantId);
    return consultant?.fullName || 'Unassigned';
  }

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
        setSelectedFile(e.target.files[0]);
    }
  }

  const handleUpload = () => {
    if (selectedFile && uploadingDoc) {
        // In a real app, this would upload to Cloud Storage and then create a Firestore doc record
        const currentState = documentStates[uploadingDoc.id];
        const newVersionNumber = (currentState.versions[currentState.versions.length - 1]?.version || 0) + 1;
        
        const studentIdFormatted = student.studentId;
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
    // In a real app, this would update a Firestore document
    setDocumentStates(prev => {
        const docState = prev[docId];
        const updatedVersions = docState.versions.map(v => {
            if (v.version === version) {
                const updatedVersion = { ...v, status: newStatus as DocumentStatus };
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

  const handleReassign = () => {
    // In a real app, this would be an API call to update Firestore
    if (studentRef) {
        // updateDocumentNonBlocking(studentRef, { assignedConsultantId: selectedConsultant });
        console.log(`Reassigning student ${studentId} to ${selectedConsultant}`);
        setReassignDialogOpen(false);
    }
  };

  const consultants = allUsers?.filter(u => u.role === 'consultant') || [];
  
  return (
    <AppLayout>
      <PageHeader
        title={student.fullName}
        description={`Student ID: ${student.studentId} | Client Portal`}
      >
        <Button variant="outline">
          <Edit className="mr-2 h-4 w-4" />
          Edit Profile
        </Button>
      </PageHeader>
      <main className="flex-1 space-y-4 p-4 pt-6 md:p-8">
        <div className="grid gap-6 md:grid-cols-12">
            {/* Left Column - Student Info */}
            <div className="md:col-span-4 lg:col-span-3 space-y-6">
                <Card>
                    <CardHeader className="flex flex-col items-center text-center gap-4">
                        <Avatar className="h-24 w-24">
                            <AvatarImage src={student.photoURL} alt={student.fullName} />
                            <AvatarFallback>{student.fullName.split(" ").map((n) => n[0]).join("")}</AvatarFallback>
                        </Avatar>
                        <div>
                            <CardTitle className="text-2xl">{student.fullName}</CardTitle>
                            <CardDescription>Destination: {student.preferredCountry}</CardDescription>
                        </div>
                    </CardHeader>
                    <CardContent className="space-y-4 text-sm">
                         <div className="flex items-center gap-2">
                            <Mail className="h-4 w-4 text-muted-foreground" />
                            <span>{student.email}</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <Phone className="h-4 w-4 text-muted-foreground" />
                            <span>{student.phone}</span>
                        </div>
                         <div className="flex items-center gap-2">
                            <FileText className="h-4 w-4 text-muted-foreground" />
                            <span>Passport: {student.passportNumber}</span>
                        </div>
                         <div className="flex items-center gap-2">
                            <Calendar className="h-4 w-4 text-muted-foreground" />
                            <span>DOB: {new Date(student.dateOfBirth.seconds * 1000).toLocaleDateString()}</span>
                        </div>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between">
                        <CardTitle>Consultant</CardTitle>
                        <Dialog open={isReassignDialogOpen} onOpenChange={setReassignDialogOpen}>
                            <DialogTrigger asChild>
                                <Button variant="outline" size="sm">
                                    <UserCheck className="mr-2 h-4 w-4" />
                                    Re-assign
                                </Button>
                            </DialogTrigger>
                            <DialogContent>
                                <DialogHeader>
                                    <DialogTitle>Re-assign Consultant</DialogTitle>
                                    <DialogDescription>
                                        Assign a new consultant to {student.fullName}. The new consultant will be notified.
                                    </DialogDescription>
                                </DialogHeader>
                                <div className="py-4">
                                    <Select value={selectedConsultant} onValueChange={setSelectedConsultant}>
                                        <SelectTrigger>
                                            <SelectValue placeholder="Select a consultant" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {consultants.map(c => (
                                                <SelectItem key={c.id} value={c.id}>{c.fullName}</SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                                <DialogFooter>
                                    <Button variant="outline" onClick={() => setReassignDialogOpen(false)}>Cancel</Button>
                                    <Button onClick={handleReassign}>Save & Notify</Button>
                                </DialogFooter>
                            </DialogContent>
                        </Dialog>
                    </CardHeader>
                    <CardContent>
                       <p className="text-sm font-medium">{getConsultantName(student.assignedConsultantId)}</p>
                       <p className="text-xs text-muted-foreground">Assigned Consultant</p>
                    </CardContent>
                </Card>
                
            </div>

            {/* Right Column - Tabs for details */}
            <div className="md:col-span-8 lg:col-span-9 space-y-6">
                 <Tabs defaultValue="overview" className="w-full">
                    <TabsList className="grid w-full grid-cols-7">
                        <TabsTrigger value="overview">Overview</TabsTrigger>
                        <TabsTrigger value="applications">Applications</TabsTrigger>
                        <TabsTrigger value="documents">Documents</TabsTrigger>
                        <TabsTrigger value="visa">Visa</TabsTrigger>
                        <TabsTrigger value="payments">Payments</TabsTrigger>
                        <TabsTrigger value="messages">Messages</TabsTrigger>
                        <TabsTrigger value="notes">Notes</TabsTrigger>
                    </TabsList>
                    <TabsContent value="overview">
                        <div className="grid gap-6">
                            {countryChecklist && <ApplicationReadiness checklist={countryChecklist} documentStates={documentStates} />}
                            <Card>
                                <CardHeader>
                                    <CardTitle>Next Actions</CardTitle>
                                    <CardDescription>Tasks and next steps for {student.fullName}.</CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <div className="space-y-2">
                                        {studentTasks && studentTasks.length > 0 ? studentTasks.map(task => (
                                            <div key={task.id} className="flex justify-between items-center p-2 rounded-md border">
                                                <p>{task.title}</p>
                                                <span className={`px-2 py-1 text-xs rounded-full ${task.status === 'Completed' ? 'bg-green-100 text-green-800' : task.status === 'In Progress' ? 'bg-yellow-100 text-yellow-800' : 'bg-blue-100 text-blue-800'}`}>{task.status}</span>
                                            </div>
                                        )) : <p className="text-muted-foreground">No tasks assigned.</p>}
                                    </div>
                                </CardContent>
                            </Card>
                            <Card>
                                <CardHeader>
                                    <CardTitle>Visa Process Stage</CardTitle>
                                    <CardDescription>Current status of the visa application process.</CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <PreVisaChecklist status={visaChecklistStatus} />
                                </CardContent>
                            </Card>
                        </div>
                    </TabsContent>
                    <TabsContent value="applications">
                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between">
                                <div>
                                    <CardTitle>Application History</CardTitle>
                                    <CardDescription>All university applications for {student.fullName}.</CardDescription>
                                </div>
                                <Button asChild>
                                    <Link href={`/applications/add?studentId=${student.id}`}>
                                        <PlusCircle className="mr-2 h-4 w-4" />
                                        Create Application
                                    </Link>
                                </Button>
                            </CardHeader>
                            <CardContent>
                                {studentApplications && studentApplications.length > 0 ? (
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
                                    countryChecklist.items.map(item => {
                                        const docState = documentStates[item.id];
                                        const latestVersion = docState?.versions[docState.versions.length - 1];
                                        const status = latestVersion?.status || "Not Uploaded";

                                        return (
                                        <Dialog key={item.id} onOpenChange={(isOpen) => {
                                            if (!isOpen) {
                                                setVerifyingDoc(null);
                                                setHistoryDoc(null);
                                                setUploadingDoc(null);
                                            }
                                        }}>
                                            <div className="flex justify-between items-center p-3 rounded-md border bg-card">
                                                <div>
                                                    <p className="font-medium">{item.name}</p>
                                                    <p className="text-sm text-muted-foreground">{item.description}</p>
                                                    {latestVersion && (
                                                        <div className="text-xs text-muted-foreground mt-1 space-y-1">
                                                            <p><span className="font-medium text-primary">{latestVersion.fileName}</span> (v{latestVersion.version})</p>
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
                                                        <DialogTrigger asChild>
                                                            <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setHistoryDoc(item)}>
                                                                <History className="h-4 w-4" />
                                                            </Button>
                                                        </DialogTrigger>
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
                                            <DialogContent className="sm:max-w-md">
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
                                                ) : historyDoc && historyDoc.id === item.id ? (
                                                    <>
                                                    <DialogHeader>
                                                        <DialogTitle>Version History: {historyDoc.name}</DialogTitle>
                                                        <DialogDescription>Review all uploaded versions of this document.</DialogDescription>
                                                    </DialogHeader>
                                                    <div className="py-4 space-y-4 max-h-[60vh] overflow-y-auto">
                                                        {[...documentStates[historyDoc.id].versions].reverse().map(version => (
                                                            <div key={version.version} className="p-3 border rounded-md">
                                                                <div className="flex justify-between items-center">
                                                                    <p className="font-semibold">Version {version.version}</p>
                                                                    {getStatusBadge(version.status)}
                                                                </div>
                                                                <p className="text-sm text-muted-foreground mt-1">Uploaded by {version.uploadedBy} on {version.uploadDate}</p>
                                                                <p className="text-sm font-mono mt-1">{version.fileName}</p>
                                                                {version.status === 'Rejected' && version.rejectionReason && (
                                                                    <p className="text-sm text-red-600 mt-1">Reason: {version.rejectionReason}</p>
                                                                )}
                                                                <div className="mt-2">
                                                                    <Button variant="outline" size="sm">Download</Button>
                                                                </div>
                                                            </div>
                                                        ))}
                                                    </div>
                                                    </>
                                                ) : (
                                                    <>
                                                    <DialogHeader>
                                                        <DialogTitle>Upload: {uploadingDoc?.name}</DialogTitle>
                                                        <DialogDescription>
                                                            {uploadingDoc?.description}
                                                            <p className="text-xs text-muted-foreground mt-2">Supported formats: PDF, JPG, PNG, DOCX (max. 50MB)</p>
                                                        </DialogDescription>
                                                    </DialogHeader>
                                                    <div className="space-y-4 py-4">
                                                        <div 
                                                            className="relative flex flex-col items-center justify-center w-full h-64 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer bg-gray-50 hover:bg-gray-100"
                                                            onDragOver={(e) => e.preventDefault()}
                                                            onDrop={(e) => { e.preventDefault(); if (e.dataTransfer.files) setSelectedFile(e.dataTransfer.files[0]); }}
                                                        >
                                                            <UploadCloud className="w-10 h-10 text-gray-500" />
                                                            <p className="mt-2 text-sm text-muted-foreground">
                                                                <span className="font-semibold">Click to upload</span> or drag and drop
                                                            </p>
                                                            <p className="text-xs text-muted-foreground">
                                                                PDF, JPG, PNG, DOCX (max. 50MB)
                                                            </p>
                                                            <Input id="file-upload" type="file" className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" onChange={handleFileSelect} accept=".pdf,.jpg,.jpeg,.png,.docx"/>
                                                        </div>
                                                        
                                                        {selectedFile && (
                                                            <div className="relative rounded-lg border p-4 flex items-center justify-between">
                                                                <div className="flex items-center gap-3">
                                                                    <FileIcon className="h-6 w-6 text-primary" />
                                                                    <div>
                                                                        <p className="text-sm font-medium">{selectedFile.name}</p>
                                                                        <p className="text-xs text-muted-foreground">{(selectedFile.size / 1024 / 1024).toFixed(2)} MB</p>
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
                    <TabsContent value="visa" className="space-y-6">
                        <Card>
                            <CardHeader>
                                <CardTitle>Pre-Visa Checklist</CardTitle>
                                <CardDescription>Status of requirements before starting the visa application.</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <PreVisaChecklist status={visaChecklistStatus} />
                                <div className="mt-6 flex justify-end">
                                    <Button disabled={Object.values(visaChecklistStatus).some(v => !v)}>Start Visa Application</Button>
                                </div>
                            </CardContent>
                        </Card>
                        <EmbassyAppointmentCard student={student} visaApplication={primaryVisaApplication} />
                        <VisaDocumentChecklist studentCountry={student.preferredCountry} />
                    </TabsContent>
                    <TabsContent value="payments">
                        <Card>
                            <CardHeader>
                                <CardTitle>Payment History</CardTitle>
                                <CardDescription>A record of all financial transactions.</CardDescription>
                            </CardHeader>
                            <CardContent>
                                {studentPayments && studentPayments.length > 0 ? (
                                    <Table>
                                        <TableHeader>
                                            <TableRow>
                                                <TableHead>Description</TableHead>
                                                <TableHead>Amount</TableHead>
                                                <TableHead>Due Date</TableHead>
                                                <TableHead>Status</TableHead>
                                                <TableHead>Method</TableHead>
                                                <TableHead>Actions</TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {studentPayments.map((p) => (
                                                <TableRow key={p.id}>
                                                    <TableCell>{p.description}</TableCell>
                                                    <TableCell>${p.amount.toFixed(2)}</TableCell>
                                                    <TableCell>{(p.dueDate as any)?.toDate().toLocaleDateString()}</TableCell>
                                                    <TableCell>
                                                        <Badge className={cn(paymentStatusStyles[p.status as keyof typeof paymentStatusStyles])}>{p.status}</Badge>
                                                    </TableCell>
                                                    <TableCell>
                                                        {p.paymentMethod && <Badge className={cn(paymentMethodStyles[p.paymentMethod as keyof typeof paymentMethodStyles])}>{p.paymentMethod}</Badge>}
                                                    </TableCell>
                                                    <TableCell>
                                                        <Button variant="outline" size="sm" disabled={p.status !== 'paid'}>Download Receipt</Button>
                                                    </TableCell>
                                                </TableRow>
                                            ))}
                                        </TableBody>
                                    </Table>
                                ) : (
                                    <p className="text-center text-muted-foreground py-4">No payment records found.</p>
                                )}
                            </CardContent>
                        </Card>
                    </TabsContent>
                    <TabsContent value="messages">
                        <Card>
                            <CardHeader>
                                <CardTitle>Messages</CardTitle>
                                <CardDescription>Communicate with your assigned consultant.</CardDescription>
                            </CardHeader>
                            <CardContent className="flex flex-col h-[600px]">
                                <div className="flex-grow space-y-4 overflow-y-auto p-4 bg-muted/50 rounded-lg">
                                    {/* Placeholder for message history */}
                                    <div className="flex items-start gap-3">
                                        <Avatar className="h-9 w-9">
                                            <AvatarImage src="https://picsum.photos/seed/consultant/40/40" />
                                            <AvatarFallback>AC</AvatarFallback>
                                        </Avatar>
                                        <div className="bg-background p-3 rounded-lg max-w-xs">
                                            <p className="text-sm">Hi {student.fullName}, just a reminder that your application deadline for the University of Toronto is approaching. Let me know if you need any help!</p>
                                            <p className="text-xs text-muted-foreground mt-1 text-right">2 days ago</p>
                                        </div>
                                    </div>
                                    <div className="flex items-start gap-3 justify-end">
                                        <div className="bg-primary text-primary-foreground p-3 rounded-lg max-w-xs">
                                            <p className="text-sm">Thanks, Alice! I've just uploaded the final version of my personal statement. Can you take a look?</p>
                                            <p className="text-xs text-primary-foreground/80 mt-1 text-left">1 day ago</p>
                                        </div>
                                        <Avatar className="h-9 w-9">
                                            <AvatarImage src={student.photoURL} />
                                            <AvatarFallback>{student.fullName.split(" ").map(n => n[0]).join("")}</AvatarFallback>
                                        </Avatar>
                                    </div>
                                </div>
                                <div className="mt-4 flex items-center gap-2 border-t pt-4">
                                    <Input placeholder="Type your message..." className="flex-grow" />
                                    <Button variant="ghost" size="icon">
                                        <Paperclip className="h-5 w-5" />
                                    </Button>
                                    <Button>
                                        <Send className="h-5 w-5 mr-2" />
                                        Send
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>
                    </TabsContent>
                    <TabsContent value="notes">
                        <Card>
                            <CardHeader>
                                <CardTitle>Internal Notes</CardTitle>
                                <CardDescription>Private notes and timeline for {student.fullName}.</CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-6">
                                {/* New Note Input */}
                                <div className="space-y-2">
                                    <Textarea placeholder="Add a new note... (e.g., @Alice please review the latest transcript)" />
                                    <div className="flex justify-between items-center">
                                        <div className="flex items-center gap-2">
                                            <Button variant="outline" size="sm"><Paperclip className="h-4 w-4 mr-2" /> Attach</Button>
                                            {/* In a real app, tags would be a multi-select dropdown */}
                                            <Input placeholder="Add tags... (e.g. urgent, follow-up)" className="h-9 w-64" />
                                        </div>
                                        <Button><PlusCircle className="h-4 w-4 mr-2" /> Add Note</Button>
                                    </div>
                                </div>

                                {/* Filters */}
                                <div className="flex items-center gap-4">
                                    <div className="relative w-full md:w-1/3">
                                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                                        <Input 
                                            placeholder="Search notes..." 
                                            className="pl-10"
                                            value={noteSearch}
                                            onChange={(e) => setNoteSearch(e.target.value)}
                                        />
                                    </div>
                                    <Select value={noteTagFilter} onValueChange={setNoteTagFilter}>
                                        <SelectTrigger className="w-full md:w-[180px]">
                                            <SelectValue placeholder="Filter by tag" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {allNoteTags.map(tag => (
                                                <SelectItem key={tag} value={tag}>
                                                    {tag === 'all' ? 'All Tags' : tag}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                    <Select value={noteCreatorFilter} onValueChange={setNoteCreatorFilter}>
                                        <SelectTrigger className="w-full md:w-[180px]">
                                            <SelectValue placeholder="Filter by creator" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {allNoteCreators.map(creator => (
                                                <SelectItem key={creator} value={creator}>
                                                    {creator === 'all' ? 'All Creators' : creator}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                                
                                {/* Notes Timeline */}
                                <div className="space-y-4">
                                    {filteredNotes.length > 0 ? filteredNotes.map((note, index) => (
                                        <div key={index} className="flex gap-3">
                                            <Avatar className="h-9 w-9">
                                                <AvatarImage src={note.createdBy === 'Alice' ? `https://picsum.photos/seed/consultant/40/40` : student.photoURL} />
                                                <AvatarFallback>{note.createdBy.charAt(0)}</AvatarFallback>
                                            </Avatar>
                                            <div className="w-full">
                                                <div className="flex justify-between items-center">
                                                    <p className="font-medium text-sm">{note.createdBy}</p>
                                                    <p className="text-xs text-muted-foreground">{new Date(note.createdAt).toLocaleDateString()}</p>
                                                </div>
                                                <div className="p-3 bg-muted/50 rounded-md mt-1">
                                                    <p className="text-sm">{note.content}</p>
                                                </div>
                                                <div className="flex gap-2 mt-2">
                                                    {note.tags?.map(tag => (
                                                        <Badge key={tag} variant="secondary">{tag}</Badge>
                                                    ))}
                                                </div>
                                            </div>
                                        </div>
                                    )) : <p className="text-center text-muted-foreground py-4">No notes found.</p>}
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
