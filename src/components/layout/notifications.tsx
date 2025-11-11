'use client';

import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "../ui/button";
import { Bell, AlertTriangle, CalendarClock } from "lucide-react";
import { useCollection, useFirestore, useMemoFirebase } from "@/firebase";
import { differenceInDays, parseISO } from "date-fns";
import Link from "next/link";
import { Badge } from "../ui/badge";
import { collection, collectionGroup } from "firebase/firestore";

const getDeadlineCategory = (deadline: string | Date) => {
    const today = new Date();
    today.setHours(0,0,0,0);
    const deadlineDate = typeof deadline === 'string' ? parseISO(deadline) : deadline;
    const daysUntil = differenceInDays(deadlineDate, today);

    if (daysUntil < 0) return { label: 'Overdue', days: daysUntil, Icon: AlertTriangle, color: 'text-red-500' };
    if (daysUntil <= 7) return { label: 'Critical', days: daysUntil, Icon: AlertTriangle, color: 'text-red-500' };
    if (daysUntil <= 14) return { label: 'Warning', days: daysUntil, Icon: Bell, color: 'text-yellow-500' };
    if (daysUntil <= 30) return { label: 'Normal', days: daysUntil, Icon: CalendarClock, color: 'text-blue-500' };
    return null; // Not a notification yet
}

export function Notifications() {
    const firestore = useFirestore();
    const applicationsQuery = useMemoFirebase(() => firestore ? collectionGroup(firestore, 'applications') : null, [firestore]);
    const { data: applications, isLoading: appsLoading } = useCollection(applicationsQuery);
    
    const studentsQuery = useMemoFirebase(() => firestore ? collection(firestore, 'students') : null, [firestore]);
    const { data: students, isLoading: studentsLoading } = useCollection(studentsQuery);

    const upcomingDeadlines = (applications || [])
        .map(app => ({...app, deadlineInfo: getDeadlineCategory((app as any).applicationDeadline)}))
        .filter(app => app.deadlineInfo !== null && (app as any).status !== 'offer_accepted' && (app as any).status !== 'rejected' && (app as any).status !== 'withdrawn')
        .sort((a,b) => a.deadlineInfo!.days - b.deadlineInfo!.days);
    
    const getStudentName = (studentId: string) => students?.find(s => s.id === studentId)?.fullName || 'Unknown Student';

    if (appsLoading || studentsLoading) {
        return (
            <Button variant="ghost" className="relative h-8 w-8 rounded-full">
                <Bell className="h-5 w-5" />
            </Button>
        )
    }

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="relative h-8 w-8 rounded-full">
                    <Bell className="h-5 w-5" />
                    {upcomingDeadlines.length > 0 && (
                        <Badge variant="destructive" className="absolute top-0 right-0 h-4 w-4 justify-center p-1 text-xs">
                           {upcomingDeadlines.length}
                        </Badge>
                    )}
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-80 md:w-96" align="end">
                <DropdownMenuLabel>
                    <div className="flex justify-between items-center">
                        <span className="font-semibold">Notifications</span>
                        <Link href="#" className="text-xs text-primary hover:underline">View All</Link>
                    </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />

                {upcomingDeadlines.length > 0 ? (
                    <div className="space-y-1 max-h-80 overflow-y-auto">
                    {upcomingDeadlines.map(app => {
                        const { Icon, color, days, label } = app.deadlineInfo!;
                        const daysText = days < 0 ? `${Math.abs(days)}d overdue` : days === 0 ? 'Today' : `${days}d left`;
                        return (
                            <DropdownMenuItem key={app.id} asChild>
                                <Link href={`/students/${app.studentId}`} className="flex gap-3 items-start p-2 rounded-md hover:bg-muted/50 cursor-pointer">
                                    <div className={`mt-1 ${color}`}><Icon className="h-4 w-4" /></div>
                                    <div className="flex-1">
                                        <p className="text-sm font-medium">{(app as any).universityName} Deadline</p>
                                        <p className="text-xs text-muted-foreground">{getStudentName(app.studentId)} - {label}</p>
                                    </div>
                                    <div className={`text-xs font-semibold ${color}`}>{daysText}</div>
                                </Link>
                            </DropdownMenuItem>
                        )
                    })}
                    </div>
                ) : (
                    <div className="text-center text-sm text-muted-foreground py-4">
                        No new notifications
                    </div>
                )}
            </DropdownMenuContent>
        </DropdownMenu>
    )
}
