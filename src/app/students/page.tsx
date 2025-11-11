
'use client';

/**
 * @file Students list page.
 * @exports StudentsPage
 */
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
import { students } from "@/lib/placeholder-data";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PlusCircle, Search } from "lucide-react";
import Link from "next/link";
import { useUser } from "@/firebase";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { useRole } from "@/hooks/useRole";

const getConsultantName = (consultantId: string) => {
    // In a real app, you'd fetch this from your users data
    const consultants: {[key: string]: string} = {
        'consultant-1': 'Alice',
        'consultant-2': 'Bob'
    }
    return consultants[consultantId] || 'Unassigned';
}

/**
 * Renders the page that displays a list of all students.
 * @returns {JSX.Element} The students list page component.
 */
export default function StudentsPage() {
    const { user, isUserLoading } = useUser();
    const { role, isRoleLoading } = useRole(user?.uid);
    const router = useRouter();
    const [searchTerm, setSearchTerm] = useState("");
    const [countryFilter, setCountryFilter] = useState("all");
    const [consultantFilter, setConsultantFilter] = useState("all");
  
    useEffect(() => {
      if (!isUserLoading && !user) {
        router.push('/login');
      } else if (!isRoleLoading && role === 'Client (Student)') {
        // Redirect students away from the all-students list to their own page.
        // Assuming student ID is '1' for the logged-in student for now.
        router.push('/students/1');
      }
    }, [user, isUserLoading, role, isRoleLoading, router]);

    const uniqueCountries = useMemo(() => ["all", ...Array.from(new Set(students.map(s => s.preferredCountry)))], []);
    const uniqueConsultants = useMemo(() => {
        const consultantIds = Array.from(new Set(students.map(s => s.assignedConsultantId)));
        return ["all", ...consultantIds];
    }, []);

    const filteredStudents = useMemo(() => {
        return students
            .filter(student => {
                const countryMatch = countryFilter === "all" || student.preferredCountry === countryFilter;
                const consultantMatch = consultantFilter === "all" || student.assignedConsultantId === consultantFilter;
                return countryMatch && consultantMatch;
            })
            .filter(student => {
                if (!searchTerm) return true;
                const lowercasedTerm = searchTerm.toLowerCase();
                return (
                    student.fullName.toLowerCase().includes(lowercasedTerm) ||
                    student.email.toLowerCase().includes(lowercasedTerm) ||
                    student.passportNumber.toLowerCase().includes(lowercasedTerm) ||
                    student.id.toLowerCase().includes(lowercasedTerm) ||
                    student.phoneNumber.replace(/\D/g, '').includes(lowercasedTerm.replace(/\D/g, ''))
                );
            });
    }, [searchTerm, countryFilter, consultantFilter]);
  
    if (isUserLoading || isRoleLoading || !user || role === 'Client (Student)') {
      return <div>Loading...</div>; // Or a proper loading spinner
    }

  const getStudentAvatar = (avatarId: string) => {
    return (
      PlaceHolderImages.find((img) => img.id === avatarId)?.imageUrl ??
      `https://picsum.photos/seed/${avatarId}/40/40`
    );
  };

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
                            {uniqueConsultants.map(consultantId => (
                                <SelectItem key={consultantId} value={consultantId}>
                                    {consultantId === "all" ? "All Consultants" : getConsultantName(consultantId)}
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
                                        src={getStudentAvatar(student.avatarId)}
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
                                <TableCell>S{student.id.padStart(3,'0')}</TableCell>
                                <TableCell>
                                    <div>{student.email}</div>
                                    <div className="text-muted-foreground">{student.phoneNumber}</div>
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
