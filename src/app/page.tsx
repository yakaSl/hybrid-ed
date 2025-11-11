'use client';

/**
 * @file The main dashboard page for the application.
 * @exports DashboardPage
 */
import { AppLayout } from "@/components/layout/app-layout";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { PlusCircle, Users, FileText, CheckCircle, Clock } from "lucide-react";
import { StatCard } from "@/components/dashboard/stat-card";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { applications, students } from "@/lib/placeholder-data";
import { ApplicationStatusChart } from "@/components/dashboard/application-status-chart";
import { RecentApplicationsTable } from "@/components/dashboard/recent-applications-table";
import { useUser } from "@/firebase";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

/**
 * Renders the main dashboard page.
 * @returns {JSX.Element} The dashboard page component.
 */
export default function DashboardPage() {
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
      <main className="flex-1 space-y-4 p-4 pt-6 md:p-8">
        {/* Statistics Cards */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <StatCard
            title="Total Students"
            value={students.length.toString()}
            icon={<Users className="h-4 w-4 text-muted-foreground" />}
            description="All students in the system"
          />
          <StatCard
            title="Applications in Progress"
            value={applications.filter(app => ["Draft", "Document Collection", "Ready to Submit", "Under Review", "Additional Documents Requested", "Interview Scheduled", "In Progress"].includes(app.status)).length.toString()}
            icon={<FileText className="h-4 w-4 text-muted-foreground" />}
            description="Active university and visa applications"
          />
          <StatCard
            title="Offers Accepted"
            value={applications.filter(app => app.status === 'Offer Accepted').length.toString()}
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

        {/* Main Dashboard Content */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
          <Card className="lg:col-span-4">
            <CardHeader>
              <CardTitle>Recent Application Updates</CardTitle>
            </CardHeader>
            <CardContent>
              <RecentApplicationsTable />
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
