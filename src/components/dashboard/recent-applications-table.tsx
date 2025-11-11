'use client';

import {
  Table,
  TableHeader,
  TableRow,
  TableHead,
  TableBody,
  TableCell,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Application } from "@/lib/placeholder-data";
import Link from "next/link";
import { useCollection, useFirestore, useMemoFirebase } from "@/firebase";
import { collection } from "firebase/firestore";
import { formatDistanceToNow } from 'date-fns';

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

interface RecentApplicationsTableProps {
    applications: Application[];
    showStudent?: boolean;
}

export function RecentApplicationsTable({ applications, showStudent = true }: RecentApplicationsTableProps) {
  const firestore = useFirestore();
  const { data: students, isLoading } = useCollection(useMemoFirebase(() => firestore ? collection(firestore, 'students') : null, [firestore]));

  const getStudentAvatar = (studentId: string) => {
    const student = students?.find((s) => s.id === studentId);
    return student?.photoURL ?? `https://picsum.photos/seed/${studentId}/40/40`;
  };

  const getStudentName = (studentId: string) => {
    return students?.find((s) => s.id === studentId)?.fullName ?? "Unknown";
  };
  
  if (isLoading) {
    return <div>Loading...</div>
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          {showStudent && <TableHead>Student</TableHead>}
          <TableHead>University</TableHead>
          <TableHead>Status</TableHead>
          <TableHead className="hidden md:table-cell">Last Updated</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {applications.map((app) => (
          <TableRow key={app.id}>
            {showStudent && 
                <TableCell>
                  <div className="flex items-center gap-3">
                    <Avatar className="h-9 w-9">
                      <AvatarImage
                        src={getStudentAvatar(app.studentId)}
                        alt={getStudentName(app.studentId)}
                      />
                      <AvatarFallback>
                        {getStudentName(app.studentId)
                          .split(" ")
                          .map((n) => n[0])
                          .join("")}
                      </AvatarFallback>
                    </Avatar>
                    <Link href={`/students/${app.studentId}`} className="font-medium hover:underline">{getStudentName(app.studentId)}</Link>
                  </div>
                </TableCell>
            }
            <TableCell className="hidden sm:table-cell">{(app as any).universityName}</TableCell>
            <TableCell>
              <Badge
                className={`font-medium ${
                  statusStyles[(app as any).status as ApplicationStatus] ?? 'bg-gray-100 text-gray-800'
                }`}
              >
                {(app as any).status.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
              </Badge>
            </TableCell>
            <TableCell className="hidden md:table-cell">
              {(app as any).metadata?.updatedAt ? formatDistanceToNow(new Date((app as any).metadata.updatedAt.seconds * 1000), { addSuffix: true }) : 'N/A'}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
