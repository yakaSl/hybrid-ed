
'use client';

import { AppLayout } from "@/components/layout/app-layout";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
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
import { useUser } from "@/firebase";
import { useRouter } from "next/navigation";
import { useEffect, useState, useMemo } from "react";
import { applications, Application, ApplicationStatus, students } from "@/lib/placeholder-data";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search } from "lucide-react";
import Link from "next/link";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { PlaceHolderImages } from "@/lib/placeholder-images";

const statusStyles: { [key in ApplicationStatus]?: string } = {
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

const getStudentInfo = (studentId: string) => {
    const student = students.find(s => s.id === studentId);
    if (!student) return { name: 'Unknown', avatar: '' };

    const avatarUrl = PlaceHolderImages.find((img) => img.id === student.avatarId)?.imageUrl ??
    `https://picsum.photos/seed/${studentId}/40/40`;
    
    return { name: student.fullName, avatar: avatarUrl };
}

export default function ApplicationsPage() {
    const { user, isUserLoading } = useUser();
    const router = useRouter();
    const [searchTerm, setSearchTerm] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");

    useEffect(() => {
        if (!isUserLoading && !user) {
            router.push('/login');
        }
    }, [user, isUserLoading, router]);

    const filteredApplications = useMemo(() => {
        return applications
            .filter(app => {
                const student = students.find(s => s.id === app.studentId);
                const searchMatch = searchTerm.toLowerCase() === '' ||
                    student?.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                    app.university.toLowerCase().includes(searchTerm.toLowerCase());
                
                const statusMatch = statusFilter === 'all' || app.status === statusFilter;

                return searchMatch && statusMatch;
            });
    }, [searchTerm, statusFilter]);

    const allStatuses = useMemo(() => ["all", ...Object.keys(statusStyles)], []);
    
    if (isUserLoading || !user) {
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
                                            {status === 'all' ? 'All Statuses' : status}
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
                                            <TableCell>{app.university}</TableCell>
                                            <TableCell>{app.program}</TableCell>
                                            <TableCell>{app.deadline}</TableCell>
                                            <TableCell>
                                                <Badge className={cn(statusStyles[app.status], 'hover:bg-opacity-80')}>
                                                    {app.status}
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
