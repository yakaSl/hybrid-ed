import { AppLayout } from "@/components/layout/app-layout";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { PlusCircle, Users, FileText, CheckCircle, Clock } from "lucide-react";
import { StatCard } from "@/components/dashboard/stat-card";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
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
  applications,
  ApplicationStatus,
  students,
} from "@/lib/placeholder-data";
import { ApplicationStatusChart } from "@/components/dashboard/application-status-chart";
import { PlaceHolderImages } from "@/lib/placeholder-images";

const statusStyles: { [key in ApplicationStatus]: string } = {
  "In Progress": "bg-blue-100 text-blue-800",
  "Submitted": "bg-yellow-100 text-yellow-800",
  "Accepted": "bg-green-100 text-green-800",
  "Rejected": "bg-red-100 text-red-800",
};

export default function DashboardPage() {
  const recentApplications = applications.slice(0, 5);

  const getStudentAvatar = (studentId: string) => {
    const student = students.find((s) => s.id === studentId);
    return (
      PlaceHolderImages.find((img) => img.id === student?.avatarId)?.imageUrl ??
      `https://picsum.photos/seed/${studentId}/40/40`
    );
  };

  const getStudentName = (studentId: string) => {
    return students.find((s) => s.id === studentId)?.name ?? "Unknown";
  };

  return (
    <AppLayout>
      <PageHeader
        title="Dashboard"
        description="Welcome back! Here's a summary of your operations."
      >
        <Button>
          <PlusCircle />
          Add New Student
        </Button>
      </PageHeader>
      <main className="flex-1 space-y-4 p-4 md:p-8 pt-6">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <StatCard
            title="Total Students"
            value={students.length.toString()}
            icon={<Users className="h-4 w-4 text-muted-foreground" />}
            description="All students in the system"
          />
          <StatCard
            title="Applications in Progress"
            value={applications.filter(app => app.status === 'In Progress').length.toString()}
            icon={<FileText className="h-4 w-4 text-muted-foreground" />}
            description="Active university and visa applications"
          />
          <StatCard
            title="Completed Applications"
            value={applications.filter(app => app.status === 'Accepted').length.toString()}
            icon={<CheckCircle className="h-4 w-4 text-muted-foreground" />}
            description="Successfully accepted applications"
          />
          <StatCard
            title="Upcoming Deadlines"
            value="3"
            icon={<Clock className="h-4 w-4 text-muted-foreground" />}
            description="Tasks and deadlines due this week"
          />
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
          <Card className="lg:col-span-4">
            <CardHeader>
              <CardTitle>Recent Application Updates</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Student</TableHead>
                    <TableHead>University</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Last Updated</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {recentApplications.map((app) => (
                    <TableRow key={app.id}>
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
                          <div className="font-medium">{getStudentName(app.studentId)}</div>
                        </div>
                      </TableCell>
                      <TableCell>{app.university}</TableCell>
                      <TableCell>
                        <Badge
                          className={`font-medium ${
                            statusStyles[app.status]
                          }`}
                        >
                          {app.status}
                        </Badge>
                      </TableCell>
                      <TableCell>{app.lastUpdated}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
          <Card className="lg:col-span-3">
            <CardHeader>
              <CardTitle>Application Funnel</CardTitle>
            </CardHeader>
            <CardContent>
              <ApplicationStatusChart />
            </CardContent>
          </Card>
        </div>
      </main>
    </AppLayout>
  );
}
