'use client';

import { AppLayout } from "@/components/layout/app-layout";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { PlusCircle, Users, FileText, CheckCircle, Clock, AlertTriangle } from "lucide-react";
import { StatCard } from "@/components/dashboard/stat-card";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { ApplicationStatusChart } from "@/components/dashboard/application-status-chart";
import { RecentApplicationsTable } from "@/components/dashboard/recent-applications-table";
import { useCollection, useFirestore, useUser, useMemoFirebase } from "@/firebase";
import { useRouter } from "next/navigation";
import { useLayoutEffect, useRef } from "react";
import { UpcomingDeadlinesCard } from "@/components/dashboard/upcoming-deadlines-card";
import Link from "next/link";
import { collection, query, where, collectionGroup } from "firebase/firestore";
import { useRole } from "@/hooks/useRole";

export default function DashboardPage() {
  const { user, isUserLoading } = useUser();
  const { role, isRoleLoading } = useRole(user?.uid);
  const router = useRouter();
  const firestore = useFirestore();
  const hasNavigated = useRef(false);

  const studentsQuery = useMemoFirebase(() => firestore ? collection(firestore, 'students') : null, [firestore]);
  
  // Scope tasks query to the current user
  const tasksQuery = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return query(collection(firestore, 'tasks'), where('assignedTo', '==', user.uid));
  }, [firestore, user]);
  
  const applicationsQuery = useMemoFirebase(() => firestore ? collectionGroup(firestore, 'applications') : null, [firestore]);

  const { data: students, isLoading: studentsLoading } = useCollection(studentsQuery);
  const { data: tasks, isLoading: tasksLoading } = useCollection(tasksQuery);
  const { data: applications, isLoading: applicationsLoading } = useCollection(applicationsQuery);

  useLayoutEffect(() => {
    if (isUserLoading || isRoleLoading) {
      return;
    }

    if (hasNavigated.current) {
        return;
    }

    if (!user) {
      hasNavigated.current = true;
      router.push('/login');
    } else if (role === 'student') {
      hasNavigated.current = true;
      router.push(`/students/${user.uid}`);
    }
  }, [user, isUserLoading, role, isRoleLoading, router]);

  const isLoading = isUserLoading || isRoleLoading || studentsLoading || tasksLoading || applicationsLoading;

  if (isLoading || !user || role === 'student') {
    return <div>Loading...</div>;
  }

  const pendingTasksCount = tasks?.filter(t => (t as any).status === 'open' || (t as any).status === 'in_progress').length ?? 0;
  const overdueTasksCount = tasks?.filter(t => new Date((t as any).dueDate.seconds * 1000) < new Date() && (t as any).status !== 'completed').length ?? 0;
  const applicationsInProgressCount = applications?.filter(app => ["draft", "document_collection", "ready_to_submit", "submitted", "under_review", "additional_docs_requested", "interview_scheduled"].includes((app as any).status)).length ?? 0;
  const offersAcceptedCount = applications?.filter(app => (app as any).status === 'offer_accepted').length ?? 0;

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
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5">
          <StatCard
            title="Total Students"
            value={students?.length.toString() ?? '0'}
            icon={<Users className="h-4 w-4 text-muted-foreground" />}
            description="All active students"
          />
          <StatCard
            title="Applications in Progress"
            value={applicationsInProgressCount.toString()}
            icon={<FileText className="h-4 w-4 text-muted-foreground" />}
            description="Active university applications"
          />
          <StatCard
            title="Offers Accepted"
            value={offersAcceptedCount.toString()}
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

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <Card className="lg:col-span-7">
            <CardHeader>
              <CardTitle>Recent Application Updates</CardTitle>
            </CardHeader>
            <CardContent>
              <RecentApplicationsTable applications={applications?.slice(0, 5) ?? []} />
            </CardContent>
          </Card>
          <div className="lg:col-span-5 grid grid-cols-1 gap-4">
            <Card>
              <CardHeader>
                <CardTitle>Application Funnel</CardTitle>
              </CardHeader>
              <CardContent>
                <ApplicationStatusChart applications={applications ?? []} />
              </CardContent>
            </Card>
            <UpcomingDeadlinesCard applications={applications ?? []} />
          </div>
        </div>
      </main>
    </AppLayout>
  );
}
