
'use client';

/**
 * @file The main dashboard page for the application.
 * @exports DashboardPage
 */
import { AppLayout } from "@/components/layout/app-layout";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { PlusCircle, Users, FileText, CheckCircle, Clock, AlertTriangle } from "lucide-react";
import { StatCard } from "@/components/dashboard/stat-card";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { applications, students, tasks } from "@/lib/placeholder-data";
import { ApplicationStatusChart } from "@/components/dashboard/application-status-chart";
import { RecentApplicationsTable } from "@/components/dashboard/recent-applications-table";
import { useUser } from "@/firebase";
import { useRouter } from "next/navigation";
import { useEffect, useLayoutEffect, useRef } from "react";
import { UpcomingDeadlinesCard } from "@/components/dashboard/upcoming-deadlines-card";
import Link from "next/link";
import { isAfter, parseISO } from "date-fns";
import { useRole } from "@/hooks/useRole";

/**
 * Renders the main dashboard page.
 * @returns {JSX.Element} The dashboard page component.
 */
export default function DashboardPage() {
  const { user, isUserLoading } = useUser();
  const { role, isRoleLoading } = useRole(user?.uid);
  const router = useRouter();
  const hasNavigated = useRef(false);

  // This effect handles redirection based on user and role states.
  // It's crucial that this only runs *after* the initial loading is complete.
  useLayoutEffect(() => {
    if (isUserLoading || isRoleLoading) {
      return; // Wait until loading is done
    }

    if (hasNavigated.current) {
        return;
    }

    if (!user) {
      hasNavigated.current = true;
      router.push('/login');
    } else if (role === 'Client (Student)') {
      // In a real app, you would look up the student record associated with the userId.
      // For now, we'll redirect to a hardcoded student ID.
      const studentId = '1';
      hasNavigated.current = true;
      router.push(`/students/${studentId}`);
    }
  }, [user, isUserLoading, role, isRoleLoading, router]);

  if (isUserLoading || isRoleLoading || !user || role === 'Client (Student)') {
    // While loading or if the user is a student who will be redirected, show a loading indicator.
    return <div>Loading...</div>; // Or a proper loading spinner
  }

  const pendingTasksCount = tasks.filter(t => t.status === 'Open' || t.status === 'In Progress').length;
  const overdueTasksCount = tasks.filter(t => isAfter(new Date(), parseISO(t.dueDate)) && t.status !== 'Completed').length;


  return (
    <AppLayout>
      <PageHeader
        title="Dashboard"
        description="Welcome back! Here's a summary of your operations."
      >
        <Button asChild>
          <Link href="/students/add">
            <PlusCircle />
            Add New Student
          </Link>
        </Button>
      </PageHeader>
      <main className="flex-1 space-y-4 p-4 pt-6 md:p-8">
        {/* Statistics Cards */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5">
          <StatCard
            title="Total Students"
            value={students.length.toString()}
            icon={<Users className="h-4 w-4 text-muted-foreground" />}
            description="All active students"
          />
          <StatCard
            title="Applications in Progress"
            value={applications.filter(app => ["Draft", "Document Collection", "Ready to Submit", "Under Review", "Additional Documents Requested", "Interview Scheduled"].includes(app.status)).length.toString()}
            icon={<FileText className="h-4 w-4 text-muted-foreground" />}
            description="Active university applications"
          />
          <StatCard
            title="Offers Accepted"
            value={applications.filter(app => app.status === 'Offer Accepted').length.toString()}
            icon={<CheckCircle className="h-4 w-4 text-muted-foreground" />}
            description="Successfully accepted offers"
          />
           <StatCard
            title="Pending Tasks"
            value={pendingTasksCount.toString()}
            icon={<Clock className="h-4 w-4 text-muted-foreground" />}
            description="Tasks that are open or in progress"
          />
           <StatCard
            title="Overdue Tasks"
            value={overdueTasksCount.toString()}
            icon={<AlertTriangle className="h-4 w-4 text-muted-foreground" />}
            description="Tasks that have passed their due date"
          />
        </div>

        {/* Main Dashboard Content */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <Card className="lg:col-span-7">
            <CardHeader>
              <CardTitle>Recent Application Updates</CardTitle>
            </CardHeader>
            <CardContent>
              <RecentApplicationsTable />
            </CardContent>
          </Card>
          <div className="lg:col-span-5 grid grid-cols-1 gap-4">
            <Card>
              <CardHeader>
                <CardTitle>Application Funnel</CardTitle>
              </CardHeader>
              <CardContent>
                <ApplicationStatusChart />
              </CardContent>
            </Card>
            <UpcomingDeadlinesCard />
          </div>
        </div>
      </main>
    </AppLayout>
  );
}
