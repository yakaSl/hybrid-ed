/**
 * @file Renders a table of recent student applications.
 * @exports RecentApplicationsTable
 */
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
import {
  applications as allApplications,
  Application,
  ApplicationStatus,
  students,
} from "@/lib/placeholder-data";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import Link from "next/link";

// Styles for different application statuses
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

interface RecentApplicationsTableProps {
    applications?: Application[];
    showStudent?: boolean;
}

/**
 * Renders the table displaying recent applications.
 * @returns {JSX.Element} The recent applications table component.
 */
export function RecentApplicationsTable({ applications = allApplications.slice(0,5), showStudent = true }: RecentApplicationsTableProps) {

  /**
   * Retrieves the avatar URL for a given student.
   * @param {string} studentId - The ID of the student.
   * @returns {string} The URL of the student's avatar.
   */
  const getStudentAvatar = (studentId: string) => {
    const student = students.find((s) => s.id === studentId);
    return (
      PlaceHolderImages.find((img) => img.id === student?.avatarId)?.imageUrl ??
      `https://picsum.photos/seed/${studentId}/40/40`
    );
  };

  /**
   * Retrieves the name of a student.
   * @param {string} studentId - The ID of the student.
   * @returns {string} The name of the student.
   */
  const getStudentName = (studentId: string) => {
    return students.find((s) => s.id === studentId)?.fullName ?? "Unknown";
  };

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
            <TableCell className="hidden sm:table-cell">{app.university}</TableCell>
            <TableCell>
              <Badge
                className={`font-medium ${
                  statusStyles[app.status] ?? 'bg-gray-100 text-gray-800'
                }`}
              >
                {app.status}
              </Badge>
            </TableCell>
            <TableCell className="hidden md:table-cell">{app.lastUpdated}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
