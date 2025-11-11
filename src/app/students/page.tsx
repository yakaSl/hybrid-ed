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
import { PlusCircle } from "lucide-react";
import Link from "next/link";
import { useUser } from "@/firebase";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

/**
 * Renders the page that displays a list of all students.
 * @returns {JSX.Element} The students list page component.
 */
export default function StudentsPage() {
    const { user, isUserLoading } = useUser();
    const router = useRouter();
  
    useEffect(() => {
      if (!isUserLoading && !user) {
        router.push('/login');
      }
    }, [user, isUserLoading, router]);
  
    if (isUserLoading || !user) {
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
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Preferred Country</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {students.map((student) => (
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
                    <TableCell>{student.email}</TableCell>
                    <TableCell>{student.preferredCountry}</TableCell>
                    <TableCell>
                      <Button variant="outline" size="sm" asChild>
                        <Link href={`/students/${student.id}`}>View</Link>
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </main>
    </AppLayout>
  );
}
