'use client';

import { AppLayout } from "@/components/layout/app-layout";
import { PageHeader } from "@/components/page-header";
import { Card, CardContent } from "@/components/ui/card";
import {
  Table,
  TableHeader,
  TableRow,
  TableHead,
  TableBody,
  TableCell,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { useCollection, useFirestore, useUser, useMemoFirebase } from "@/firebase";
import { useRouter } from "next/navigation";
import { useEffect, useState, useMemo } from "react";
import { Application } from "@/lib/placeholder-data";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search } from "lucide-react";
import Link from "next/link";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { collection, query, where, collectionGroup } from "firebase/firestore";

type ApplicationStatus = "draft" | "document_collection" | "ready_to_submit" | "submitted" | "under_review" | "additional_docs_requested" | "interview_scheduled" | "offer_received" | "offer_accepted" | "offer_declined" | "rejected" | "withdrawn";

const statusStyles: { [key in ApplicationStatus]?: string } = {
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

export default function ApplicationsPage() {
    const { user, isUserLoading } = useUser();
    const router = useRouter();
    const firestore = useFirestore();
    const [searchTerm, setSearchTerm] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");

    useEffect(() => {
        if (!isUserLoading && !user) {
            router.push('/login');
        }
    }, [user, isUserLoading, router]);

    const applicationsQuery = useMemoFirebase(() => {
        if (!firestore) return null;
        
        let q = query(collectionGroup(firestore, 'applications'));

        if (statusFilter !== 'all') {
            q = query(q, where('status', '==', statusFilter));
        }
        
        // Note: Firestore doesn't support text search on partial strings efficiently.
        // The filtering by student name/university will be done client-side for this example.
        // For production, a search service like Algolia or Elasticsearch would be better.

        return q;
    }, [firestore, statusFilter]);

    const { data: applications, isLoading } = useCollection<Application>(applicationsQuery);
    const { data: students } = useCollection(useMemoFirebase(() => firestore ? collection(firestore, 'students') : null, [firestore]));

    const getStudentInfo = (studentId: string) => {
        const student = students?.find(s => s.id === studentId);
        if (!student) return { name: 'Unknown', avatar: '' };
    
        const avatarUrl = (student as any).photoURL ?? `https://picsum.photos/seed/${studentId}/40/40`;
        
        return { name: student.fullName, avatar: avatarUrl };
    }

    const filteredApplications = useMemo(() => {
        if (!applications) return [];
        return applications.filter(app => {
            const student = students?.find(s => s.id === app.studentId);
            const searchMatch = searchTerm.toLowerCase() === '' ||
                student?.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                (app as any).universityName?.toLowerCase().includes(searchTerm.toLowerCase());
            
            return searchMatch;
        });
    }, [applications, students, searchTerm]);

    const allStatuses = useMemo(() => ["all", ...Object.keys(statusStyles)], []);
    
    if (isUserLoading || !user || isLoading) {
        return <div>Loading...</div>; // Or a proper loading spinner
    }

    return (
        <AppLayout>
            <PageHeader title="Applications" description="Track and manage all student applications." />
            <main className="flex-1 space-y-4 p-4 pt-6 md:p-8">
                <Card>
                    <CardContent className="pt-6">
                        <div className="flex items-center gap-4 mb-4">
                            <div className="relative w-full md:w-1/3">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                                <Input 
                                    placeholder="Search by student or university..." 
                                    className="pl-10"
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                />
                            </div>
                            <Select value={statusFilter} onValueChange={setStatusFilter}>
                                <SelectTrigger className="w-full md:w-[180px]">
                                    <SelectValue placeholder="Filter by status" />
                                </SelectTrigger>
                                <SelectContent>
                                    {allStatuses.map(status => (
                                        <SelectItem key={status} value={status}>
                                            {status === 'all' ? 'All Statuses' : status.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Student</TableHead>
                                    <TableHead>University</TableHead>
                                    <TableHead>Program</TableHead>
                                    <TableHead>Deadline</TableHead>
                                    <TableHead>Status</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {filteredApplications.map((app) => {
                                    const studentInfo = getStudentInfo(app.studentId);
                                    return (
                                        <TableRow key={app.id}>
                                            <TableCell>
                                                <div className="flex items-center gap-3">
                                                    <Avatar className="h-9 w-9">
                                                        <AvatarImage src={studentInfo.avatar} alt={studentInfo.name} />
                                                        <AvatarFallback>{studentInfo.name.charAt(0)}</AvatarFallback>
                                                    </Avatar>
                                                    <Link href={`/students/${app.studentId}`} className="font-medium hover:underline">
                                                        {studentInfo.name}
                                                    </Link>
                                                </div>
                                            </TableCell>
                                            <TableCell>{(app as any).universityName}</TableCell>
                                            <TableCell>{(app as any).courseName}</TableCell>
                                            <TableCell>{(app as any).applicationDeadline}</TableCell>
                                            <TableCell>
                                                <Badge className={cn(statusStyles[(app as any).status as ApplicationStatus], 'hover:bg-opacity-80')}>
                                                    {(app as any).status.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                                                </Badge>
                                            </TableCell>
                                        </TableRow>
                                    )
                                })}
                            </TableBody>
                        </Table>
                         {filteredApplications.length === 0 && (
                            <div className="text-center py-10">
                                <p>No applications found.</p>
                            </div>
                        )}
                    </CardContent>
                </Card>
            </main>
        </AppLayout>
    )
}
