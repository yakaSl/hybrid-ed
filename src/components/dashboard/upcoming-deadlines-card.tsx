'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { applications, students } from "@/lib/placeholder-data";
import { differenceInDays, parseISO } from 'date-fns';
import { AlertTriangle, Bell, CalendarClock, CalendarCheck } from "lucide-react";
import Link from "next/link";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import { PlaceHolderImages } from "@/lib/placeholder-images";

const getStudentInfo = (studentId: string) => {
    const student = students.find(s => s.id === studentId);
    if (!student) return { name: 'Unknown', avatar: '' };

    const avatarUrl = PlaceHolderImages.find((img) => img.id === student.avatarId)?.imageUrl ??
    `https://picsum.photos/seed/${studentId}/40/40`;
    
    return { name: student.fullName, avatar: avatarUrl };
}

const getDeadlineCategory = (deadline: string) => {
    const today = new Date();
    today.setHours(0,0,0,0);
    const deadlineDate = parseISO(deadline);
    const daysUntil = differenceInDays(deadlineDate, today);

    if (daysUntil < 0) return { label: 'Overdue', days: daysUntil, Icon: AlertTriangle, color: 'text-red-500' };
    if (daysUntil <= 7) return { label: 'Critical', days: daysUntil, Icon: AlertTriangle, color: 'text-red-500' };
    if (daysUntil <= 14) return { label: 'Warning', days: daysUntil, Icon: Bell, color: 'text-yellow-500' };
    if (daysUntil <= 30) return { label: 'Normal', days: daysUntil, Icon: CalendarClock, color: 'text-blue-500' };
    return { label: 'Future', days: daysUntil, Icon: CalendarCheck, color: 'text-gray-500' };
}

export function UpcomingDeadlinesCard() {
    const upcomingApplications = applications
        .map(app => ({...app, deadlineInfo: getDeadlineCategory(app.deadline)}))
        .filter(app => app.deadlineInfo.days >= 0 && app.status !== 'Offer Accepted' && app.status !== 'Rejected' && app.status !== 'Withdrawn')
        .sort((a,b) => a.deadlineInfo.days - b.deadlineInfo.days)
        .slice(0, 5);

    return (
        <Card>
            <CardHeader>
                <CardTitle>Upcoming Deadlines</CardTitle>
                <CardDescription>Application deadlines approaching soon.</CardDescription>
            </CardHeader>
            <CardContent>
                {upcomingApplications.length > 0 ? (
                    <div className="space-y-4">
                        {upcomingApplications.map(app => {
                            const student = getStudentInfo(app.studentId);
                            const { Icon, color, days } = app.deadlineInfo;
                            const daysText = days === 0 ? 'Today' : days === 1 ? '1 day' : `${days} days`;

                            return (
                                <div key={app.id} className="flex items-center gap-4">
                                    <Avatar className="h-9 w-9">
                                        <AvatarImage src={student.avatar} alt={student.name} />
                                        <AvatarFallback>{student.name.charAt(0)}</AvatarFallback>
                                    </Avatar>
                                    <div className="flex-1">
                                        <Link href={`/students/${app.studentId}`} className="font-medium hover:underline">{student.name}</Link>
                                        <p className="text-sm text-muted-foreground">{app.university}</p>
                                    </div>
                                    <div className={`flex items-center gap-2 text-sm font-medium ${color}`}>
                                        <Icon className="h-4 w-4" />
                                        <span>{daysText}</span>
                                    </div>
                                </div>
                            )
                        })}
                    </div>
                ) : (
                    <div className="text-center py-4">
                        <p className="text-muted-foreground">No upcoming deadlines.</p>
                    </div>
                )}
            </CardContent>
        </Card>
    )
}
