'use client';

import { AppLayout } from "@/components/layout/app-layout";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableHeader,
  TableRow,
  TableHead,
  TableBody,
  TableCell,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { useCollection, useFirestore, useUser, useMemoFirebase } from "@/firebase";
import { useRouter } from "next/navigation";
import { useEffect, useMemo } from "react";
import { PlusCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { collection, query, where } from "firebase/firestore";
import { Task } from "@/lib/placeholder-data";

const priorityStyles = {
    'critical': 'bg-red-500 text-white',
    'high': 'bg-orange-500 text-white',
    'medium': 'bg-yellow-400 text-gray-800',
    'low': 'bg-blue-500 text-white'
}

const statusStyles = {
    'completed': 'bg-green-100 text-green-800',
    'in_progress': 'bg-yellow-100 text-yellow-800',
    'open': 'bg-blue-100 text-blue-800',
    'cancelled': 'bg-gray-100 text-gray-800'
}

const TaskTable = ({ tasks }: { tasks: Task[] }) => {
    return (
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Task</TableHead>
            <TableHead>Assigned To</TableHead>
            <TableHead>Priority</TableHead>
            <TableHead>Due Date</TableHead>
            <TableHead>Status</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {tasks.map((task) => {
            const dueDate = task.dueDate ? new Date((task.dueDate as any).seconds * 1000) : new Date();
            const isOverdue = dueDate < new Date() && task.status !== 'completed';
            return (
              <TableRow key={task.id} className={cn(isOverdue && 'bg-red-50 text-red-900')}>
                <TableCell className="font-medium">{task.title}</TableCell>
                <TableCell>{(task as any).assignedToName}</TableCell>
                <TableCell>
                  <Badge className={cn(priorityStyles[task.priority as keyof typeof priorityStyles], 'hover:bg-opacity-80')}>
                    {task.priority}
                  </Badge>
                </TableCell>
                <TableCell>{dueDate.toLocaleDateString()}</TableCell>
                <TableCell>
                  <Badge className={cn(statusStyles[task.status as keyof typeof statusStyles], 'hover:bg-opacity-80')}>
                    {task.status.replace('_', ' ')}
                  </Badge>
                </TableCell>
              </TableRow>
            )
          })}
        </TableBody>
      </Table>
    );
};


export default function TasksPage() {
    const { user, isUserLoading } = useUser();
    const router = useRouter();
    const firestore = useFirestore();

    useEffect(() => {
        if (!isUserLoading && !user) {
            router.push('/login');
        }
    }, [user, isUserLoading, router]);

    const tasksQuery = useMemoFirebase(() => firestore ? collection(firestore, 'tasks') : null, [firestore]);
    const { data: tasks, isLoading: tasksLoading } = useCollection<Task>(tasksQuery);

    const myTasks = useMemo(() => {
        if (!tasks || !user) return [];
        return tasks.filter(task => (task as any).assignedTo === user.uid);
    }, [tasks, user]);

    const overdueTasks = useMemo(() => {
        if (!tasks) return [];
        const today = new Date();
        return tasks.filter(task => {
            const dueDate = task.dueDate ? new Date((task.dueDate as any).seconds * 1000) : new Date();
            return dueDate < today && task.status !== 'completed';
        });
    }, [tasks]);
    
    if (isUserLoading || !user || tasksLoading) {
        return <div>Loading...</div>;
    }

    return (
        <AppLayout>
            <PageHeader title="Tasks" description="Manage your team's tasks and stay on schedule.">
                <Button>
                    <PlusCircle />
                    Create Task
                </Button>
            </PageHeader>
            <main className="flex-1 space-y-4 p-4 pt-6 md:p-8">
                <Tabs defaultValue="my-tasks">
                    <TabsList>
                        <TabsTrigger value="my-tasks">My Tasks</TabsTrigger>
                        <TabsTrigger value="all-tasks">All Tasks</TabsTrigger>
                        <TabsTrigger value="overdue">Overdue</TabsTrigger>
                    </TabsList>
                    <TabsContent value="my-tasks">
                        <Card>
                            <CardContent className="pt-6">
                                {myTasks.length > 0 ? <TaskTable tasks={myTasks} /> : <p>No tasks assigned to you.</p>}
                            </CardContent>
                        </Card>
                    </TabsContent>
                    <TabsContent value="all-tasks">
                        <Card>
                            <CardContent className="pt-6">
                                <TaskTable tasks={tasks || []} />
                            </CardContent>
                        </Card>
                    </TabsContent>
                    <TabsContent value="overdue">
                        <Card>
                            <CardContent className="pt-6">
                                {overdueTasks.length > 0 ? <TaskTable tasks={overdueTasks} /> : <p>No overdue tasks.</p>}
                            </CardContent>
                        </Card>
                    </TabsContent>
                </Tabs>
            </main>
        </AppLayout>
    )
}
