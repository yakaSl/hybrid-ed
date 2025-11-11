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
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PlusCircle, Search } from "lucide-react";
import Link from "next/link";
import { useCollection, useFirestore, useUser, useMemoFirebase } from "@/firebase";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { useRole } from "@/hooks/useRole";
import { collection, query, where } from "firebase/firestore";

export default function StudentsPage() {
    const { user, isUserLoading } = useUser();
    const { role, isRoleLoading } = useRole(user?.uid);
    const router = useRouter();
    const firestore = useFirestore();
    const [searchTerm, setSearchTerm] = useState("");
    const [countryFilter, setCountryFilter] = useState("all");
    const [consultantFilter, setConsultantFilter] = useState("all");

    useEffect(() => {
      if (!isUserLoading && !user) {
        router.push('/login');
      } else if (!isRoleLoading && role === 'student') {
        router.push(`/students/${user?.uid}`);
      }
    }, [user, isUserLoading, role, isRoleLoading, router]);

    const studentsQuery = useMemoFirebase(() => {
        if (!firestore) return null;
        let q = query(collection(firestore, 'students'));
        if (countryFilter !== "all") {
            q = query(q, where('preferredCountry', '==', countryFilter));
        }
        if (consultantFilter !== "all") {
            q = query(q, where('assignedConsultantId', '==', consultantFilter));
        }
        return q;
    }, [firestore, countryFilter, consultantFilter]);

    const { data: students, isLoading: studentsLoading } = useCollection(studentsQuery);
    const { data: users, isLoading: usersLoading } = useCollection(useMemoFirebase(() => firestore ? collection(firestore, 'users') : null, [firestore]));

    const uniqueCountries = useMemo(() => {
        if (!students) return ["all"];
        return ["all", ...Array.from(new Set(students.map(s => s.preferredCountry)))]
    }, [students]);

    const uniqueConsultants = useMemo(() => {
        if (!users) return ["all"];
        const consultantUsers = users.filter(u => u.role === 'consultant');
        return ["all", ...consultantUsers.map(c => ({ id: c.id, name: c.fullName }))];
    }, [users]);

    const filteredStudents = useMemo(() => {
        if (!students) return [];
        return students.filter(student => {
                if (!searchTerm) return true;
                const lowercasedTerm = searchTerm.toLowerCase();
                return (
                    student.fullName.toLowerCase().includes(lowercasedTerm) ||
                    student.email.toLowerCase().includes(lowercasedTerm) ||
                    (student.passportNumber && student.passportNumber.toLowerCase().includes(lowercasedTerm)) ||
                    student.studentId.toLowerCase().includes(lowercasedTerm) ||
                    (student.phone && student.phone.replace(/\D/g, '').includes(lowercasedTerm.replace(/\D/g, '')))
                );
            });
    }, [students, searchTerm]);
  
    const isLoading = isUserLoading || isRoleLoading || studentsLoading || usersLoading;

    if (isLoading || !user || role === 'student') {
      return <div>Loading...</div>;
    }

  const getStudentAvatar = (student: any) => {
    return student.photoURL || `https://picsum.photos/seed/${student.id}/40/40`;
  };

  const getConsultantName = (consultantId: string) => {
    return users?.find(u => u.id === consultantId)?.fullName || 'Unassigned';
  }

  return (
    <AppLayout>
      <PageHeader
        title="Students"
        description="Manage all student profiles in the system."
      >
        <Button asChild>
            <Link href="/students/add">
                <PlusCircle />
                Add New Student
            </Link>
        </Button>
      </PageHeader>
      <main className="flex-1 space-y-4 p-4 pt-6 md:p-8">
        <Card>
            <CardContent className="pt-6">
                 <div className="flex flex-wrap items-center gap-4 mb-4">
                    <div className="relative w-full sm:w-auto sm:flex-grow md:w-1/3">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                        <Input 
                            placeholder="Search by ID, name, email..." 
                            className="pl-10"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                    <Select value={countryFilter} onValueChange={setCountryFilter}>
                        <SelectTrigger className="w-full sm:w-[180px]">
                            <SelectValue placeholder="Filter by country" />
                        </SelectTrigger>
                        <SelectContent>
                            {uniqueCountries.map(country => (
                                <SelectItem key={country} value={country}>
                                    {country === "all" ? "All Countries" : country}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                    <Select value={consultantFilter} onValueChange={setConsultantFilter}>
                        <SelectTrigger className="w-full sm:w-[180px]">
                            <SelectValue placeholder="Filter by consultant" />
                        </SelectTrigger>
                        <SelectContent>
                            {uniqueConsultants.map(consultant => (
                                <SelectItem key={(consultant as any).id || consultant} value={(consultant as any).id || consultant}>
                                    {consultant === "all" ? "All Consultants" : (consultant as any).name}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                    <div className="text-sm text-muted-foreground ml-auto">
                        {filteredStudents.length} student(s) found
                    </div>
                </div>
                <div className="border rounded-md">
                    <Table>
                        <TableHeader>
                            <TableRow>
                            <TableHead>Name</TableHead>
                            <TableHead>Student ID</TableHead>
                            <TableHead>Contact</TableHead>
                            <TableHead>Country</TableHead>
                            <TableHead>Consultant</TableHead>
                            <TableHead>Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {filteredStudents.map((student) => (
                            <TableRow key={student.id}>
                                <TableCell>
                                <div className="flex items-center gap-3">
                                    <Avatar className="h-9 w-9">
                                    <AvatarImage
                                        src={getStudentAvatar(student)}
                                        alt={student.fullName}
                                    />
                                    <AvatarFallback>
                                        {student.fullName
                                        .split(" ")
                                        .map((n) => n[0])
                                        .join("")}
                                    </AvatarFallback>
                                    </Avatar>
                                    <Link href={`/students/${student.id}`} className="font-medium hover:underline">
                                    {student.fullName}
                                    </Link>
                                </div>
                                </TableCell>
                                <TableCell>{student.studentId}</TableCell>
                                <TableCell>
                                    <div>{student.email}</div>
                                    <div className="text-muted-foreground">{student.phone}</div>
                                </TableCell>
                                <TableCell>{student.preferredCountry}</TableCell>
                                <TableCell>{getConsultantName(student.assignedConsultantId)}</TableCell>
                                <TableCell>
                                <Button variant="outline" size="sm" asChild>
                                    <Link href={`/students/${student.id}`}>View</Link>
                                </Button>
                                </TableCell>
                            </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </div>
                {filteredStudents.length === 0 && (
                    <div className="text-center py-10">
                        <p>No students found matching your criteria.</p>
                    </div>
                )}
          </CardContent>
        </Card>
      </main>
    </AppLayout>
  );
}
