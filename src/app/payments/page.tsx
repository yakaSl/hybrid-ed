'use client';

import { AppLayout } from "@/components/layout/app-layout";
import { PageHeader } from "@/components/page-header";
import { Card, CardContent } from "@/components/ui/card";
import {
  Table,
  TableHeader,
  TableRow,
  TableHead,
  TableBody,
  TableCell,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { useUser } from "@/firebase";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { payments, Payment } from "@/lib/placeholder-data";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search } from "lucide-react";

const statusStyles: { [key: string]: string } = {
    "Paid": "bg-green-100 text-green-800",
    "Pending": "bg-yellow-100 text-yellow-800",
    "Overdue": "bg-red-100 text-red-800",
    "Cancelled": "bg-gray-100 text-gray-800",
};

const methodStyles: { [key: string]: string } = {
    "Bank Transfer": "bg-blue-100 text-blue-800",
    "Card": "bg-purple-100 text-purple-800",
    "Cash": "bg-gray-200 text-gray-800",
    "Online": "bg-indigo-100 text-indigo-800",
}

const getStudentName = (studentId: string) => "Student " + studentId; // Placeholder

export default function PaymentsPage() {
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
            <PageHeader title="Payments" description="Track and manage all financial transactions." />
            <main className="flex-1 space-y-4 p-4 pt-6 md:p-8">
                <Card>
                    <CardContent className="pt-6">
                        <div className="flex items-center gap-4 mb-4">
                            <div className="relative w-full md:w-1/3">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                                <Input placeholder="Search by student, amount..." className="pl-10" />
                            </div>
                            <Select>
                                <SelectTrigger className="w-full md:w-[180px]">
                                    <SelectValue placeholder="Filter by status" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">All Statuses</SelectItem>
                                    <SelectItem value="Paid">Paid</SelectItem>
                                    <SelectItem value="Pending">Pending</SelectItem>
                                    <SelectItem value="Overdue">Overdue</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Student</TableHead>
                                    <TableHead>Amount</TableHead>
                                    <TableHead>Due Date</TableHead>
                                    <TableHead>Payment Date</TableHead>
                                    <TableHead>Method</TableHead>
                                    <TableHead>Status</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {payments.map((payment) => (
                                    <TableRow key={payment.id}>
                                        <TableCell>{getStudentName(payment.studentId)}</TableCell>
                                        <TableCell>${payment.amount.toFixed(2)}</TableCell>
                                        <TableCell>{payment.dueDate}</TableCell>
                                        <TableCell>{payment.paymentDate || 'N/A'}</TableCell>
                                        <TableCell>
                                            {payment.paymentMethod && 
                                                <Badge className={cn(methodStyles[payment.paymentMethod as keyof typeof methodStyles], 'hover:bg-opacity-80')}>
                                                    {payment.paymentMethod}
                                                </Badge>
                                            }
                                        </TableCell>
                                        <TableCell>
                                            <Badge className={cn(statusStyles[payment.status], 'hover:bg-opacity-80')}>
                                                {payment.status}
                                            </Badge>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>
            </main>
        </AppLayout>
    )
}
