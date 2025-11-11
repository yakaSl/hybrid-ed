'use client';

import { AppLayout } from "@/components/layout/app-layout";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { useUser } from "@/firebase";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { Download } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";

export default function ReportsPage() {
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
            <PageHeader title="Financial Reports" description="Generate and view financial reports.">
                <div className="flex items-center gap-4">
                    <div>
                        <Label htmlFor="date-range" className="text-sm font-normal">Date Range</Label>
                        <Select defaultValue="last-30">
                            <SelectTrigger id="date-range" className="w-[180px]">
                                <SelectValue placeholder="Select date range" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="last-7">Last 7 Days</SelectItem>
                                <SelectItem value="last-30">Last 30 Days</SelectItem>
                                <SelectItem value="last-90">Last 90 Days</SelectItem>
                                <SelectItem value="all-time">All Time</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                    <Button>
                        <Download className="mr-2 h-4 w-4" />
                        Export All
                    </Button>
                </div>
            </PageHeader>
            <main className="flex-1 space-y-6 p-4 pt-6 md:p-8">
                <div className="grid gap-6 md:grid-cols-1 lg:grid-cols-2">
                    <Card>
                        <CardHeader>
                            <CardTitle>Revenue Report</CardTitle>
                            <CardDescription>Breakdown of revenue streams.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <p className="text-muted-foreground">Revenue reporting components will be displayed here.</p>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader>
                            <CardTitle>Outstanding Payments</CardTitle>
                            <CardDescription>Analysis of pending and overdue payments.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <p className="text-muted-foreground">Outstanding payments and aging analysis will be displayed here.</p>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader>
                            <CardTitle>Payment Collection Report</CardTitle>
                            <CardDescription>Summary of collected payments.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <p className="text-muted-foreground">Payment collection data will be displayed here.</p>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader>
                            <CardTitle>Commission Report</CardTitle>
                            <CardDescription>Consultant commission earnings.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <p className="text-muted-foreground">Commission reports will be displayed here.</p>
                        </CardContent>
                    </Card>
                </div>
            </main>
        </AppLayout>
    )
}
