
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
            <PageHeader title="Reports & Analytics" description="Analyze operational and financial performance.">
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
            <main className="flex-1 space-y-8 p-4 pt-6 md:p-8">
                {/* Student Reports */}
                <div>
                    <h3 className="text-2xl font-semibold tracking-tight mb-4">Student Reports</h3>
                    <div className="grid gap-6 md:grid-cols-1 lg:grid-cols-2 xl:grid-cols-3">
                        <Card>
                            <CardHeader>
                                <CardTitle>Active Students</CardTitle>
                                <CardDescription>All active students by status, consultant, and country.</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <p className="text-muted-foreground">Active student report components will be displayed here.</p>
                            </CardContent>
                        </Card>
                        <Card>
                            <CardHeader>
                                <CardTitle>Student Pipeline</CardTitle>
                                <CardDescription>From inquiry to enrollment, including drop-off analysis.</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <p className="text-muted-foreground">Student pipeline funnel chart will be displayed here.</p>
                            </CardContent>
                        </Card>
                        <Card>
                            <CardHeader>
                                <CardTitle>Document Status</CardTitle>
                                <CardDescription>Pending, verified, and expired document metrics.</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <p className="text-muted-foreground">Document status report will be displayed here.</p>
                            </CardContent>
                        </Card>
                    </div>
                </div>

                {/* Application Reports */}
                <div>
                    <h3 className="text-2xl font-semibold tracking-tight mb-4">Application Reports</h3>
                    <div className="grid gap-6 md:grid-cols-1 lg:grid-cols-2 xl:grid-cols-3">
                        <Card>
                            <CardHeader>
                                <CardTitle>Application Status</CardTitle>
                                <CardDescription>Breakdown by status, university, and intake period.</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <p className="text-muted-foreground">Application status charts will be displayed here.</p>
                            </CardContent>
                        </Card>
                        <Card>
                            <CardHeader>
                                <CardTitle>Application Success Rate</CardTitle>
                                <CardDescription>Acceptance rates, rejection analysis, and processing times.</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <p className="text-muted-foreground">Success rate analytics will be displayed here.</p>
                            </CardContent>
                        </Card>
                        <Card>
                            <CardHeader>
                                <CardTitle>Deadline Compliance</CardTitle>
                                <CardDescription>Analysis of on-time, late, and missed application deadlines.</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <p className="text-muted-foreground">Deadline compliance data will be displayed here.</p>
                            </CardContent>
                        </Card>
                    </div>
                </div>

                {/* Visa Reports */}
                <div>
                    <h3 className="text-2xl font-semibold tracking-tight mb-4">Visa Reports</h3>
                    <div className="grid gap-6 md:grid-cols-1 lg:grid-cols-2 xl:grid-cols-3">
                        <Card>
                            <CardHeader>
                                <CardTitle>Visa Status Report</CardTitle>
                                <CardDescription>Visa applications by stage, approval rates, and rejection reasons.</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <p className="text-muted-foreground">Visa status analytics will be displayed here.</p>
                            </CardContent>
                        </Card>
                        <Card>
                            <CardHeader>
                                <CardTitle>Embassy Performance</CardTitle>
                                <CardDescription>Processing times, approval rates, and wait times by embassy.</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <p className="text-muted-foreground">Embassy performance data will be displayed here.</p>
                            </CardContent>
                        </Card>
                    </div>
                </div>

                {/* Performance Reports */}
                <div>
                    <h3 className="text-2xl font-semibold tracking-tight mb-4">Performance Reports</h3>
                    <div className="grid gap-6 md:grid-cols-1 lg:grid-cols-2 xl:grid-cols-3">
                        <Card>
                            <CardHeader>
                                <CardTitle>Consultant Performance</CardTitle>
                                <CardDescription>Metrics on students, conversions, tasks, and revenue.</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <p className="text-muted-foreground">Consultant performance dashboard will be displayed here.</p>
                            </CardContent>
                        </Card>
                        <Card>
                            <CardHeader>
                                <CardTitle>Team Performance</CardTitle>
                                <CardDescription>Overall team metrics, workload, and efficiency.</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <p className="text-muted-foreground">Team performance overview will be displayed here.</p>
                            </CardContent>
                        </Card>
                    </div>
                </div>

                {/* Financial Reports */}
                <div>
                    <h3 className="text-2xl font-semibold tracking-tight mb-4">Financial Reports</h3>
                    <div className="grid gap-6 md:grid-cols-1 lg:grid-cols-2 xl:grid-cols-3">
                        <Card>
                            <CardHeader>
                                <CardTitle>Revenue Report</CardTitle>
                                <CardDescription>Breakdown of revenue streams by period, consultant, and country.</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <p className="text-muted-foreground">Revenue reporting components will be displayed here.</p>
                            </CardContent>
                        </Card>
                        <Card>
                            <CardHeader>
                                <CardTitle>Outstanding Payments</CardTitle>
                                <CardDescription>Pending, overdue, and aging analysis of payments.</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <p className="text-muted-foreground">Outstanding payments report will be displayed here.</p>
                            </CardContent>
                        </Card>
                         <Card>
                            <CardHeader>
                                <CardTitle>Payment Collection</CardTitle>
                                <CardDescription>Summary of collected payments by method and consultant.</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <p className="text-muted-foreground">Payment collection data will be displayed here.</p>
                            </CardContent>
                        </Card>
                    </div>
                </div>

                {/* Trend Analysis */}
                <div>
                    <h3 className="text-2xl font-semibold tracking-tight mb-4">Trend Analysis</h3>
                    <div className="grid gap-6 md:grid-cols-1 lg:grid-cols-2 xl:grid-cols-3">
                        <Card>
                            <CardHeader>
                                <CardTitle>Month-over-Month Growth</CardTitle>
                                <CardDescription>Track growth of students, applications, and revenue over time.</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <p className="text-muted-foreground">MoM growth charts will be displayed here.</p>
                            </CardContent>
                        </Card>
                        <Card>
                            <CardHeader>
                                <CardTitle>Success Rate Trends</CardTitle>
                                <CardDescription>Analyze how application success rates change by season or year.</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <p className="text-muted-foreground">Success rate trend lines will be displayed here.</p>
                            </CardContent>
                        </Card>
                        <Card>
                            <CardHeader>
                                <CardTitle>Seasonal Patterns</CardTitle>
                                <CardDescription>Identify peak seasons for inquiries, applications, and enrollments.</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <p className="text-muted-foreground">Seasonal pattern analysis will be displayed here.</p>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </main>
        </AppLayout>
    )
}
