'use client';

import { AppLayout } from "@/components/layout/app-layout";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useFirestore, useUser, addDocumentNonBlocking } from "@/firebase";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect } from "react";
import { useForm, SubmitHandler } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { collection, serverTimestamp } from "firebase/firestore";

// Schema for form validation using Zod
const applicationFormSchema = z.object({
    universityName: z.string().min(3, { message: "University name must be at least 3 characters." }),
    courseName: z.string().min(2, { message: "Program name is required." }),
    applicationType: z.enum(["Direct", "Uni-Assist", "Other"], { required_error: "Please select an application type."}),
    intakePeriod: z.string().min(4, { message: "Intake period is required (e.g., 'Fall 2024')." }),
    applicationDeadline: z.string().refine((val) => !isNaN(Date.parse(val)), { message: "Please enter a valid date." }),
});

type ApplicationFormValues = z.infer<typeof applicationFormSchema>;

export default function AddApplicationPage() {
    const { user, isUserLoading } = useUser();
    const router = useRouter();
    const searchParams = useSearchParams();
    const { toast } = useToast();
    const firestore = useFirestore();

    // Get studentId from query params
    const studentId = searchParams.get('studentId');

    const form = useForm<ApplicationFormValues>({
        resolver: zodResolver(applicationFormSchema),
        defaultValues: {
            universityName: "",
            courseName: "",
            intakePeriod: "",
            applicationDeadline: "",
        },
    });

    useEffect(() => {
        if (!isUserLoading && !user) {
            router.push('/login');
        }
        if (!studentId) {
            toast({
                variant: "destructive",
                title: "No Student Selected",
                description: "You must select a student before creating an application. Redirecting to students page.",
            });
            router.push('/students');
        }
    }, [user, isUserLoading, router, studentId, toast]);

    if (isUserLoading || !user || !studentId) {
        return <div>Loading...</div>;
    }

    const onSubmit: SubmitHandler<ApplicationFormValues> = (data) => {
        if (!firestore) return;
        
        const applicationsRef = collection(firestore, 'students', studentId, 'applications');
        
        addDocumentNonBlocking(applicationsRef, {
            ...data,
            studentId: studentId,
            status: "draft",
            metadata: {
                createdAt: serverTimestamp(),
                updatedAt: serverTimestamp(),
                createdBy: user.uid,
            }
        });

        toast({
            title: "Application Created Successfully",
            description: `Application for ${data.universityName} has been created for student ID ${studentId}.`,
        });

        setTimeout(() => {
            router.push(`/students/${studentId}`);
        }, 1000);
    }

    return (
        <AppLayout>
            <PageHeader title="Create New Application" description={`For Student ID: ${studentId}`} />
            <main className="flex-1 space-y-4 p-4 pt-6 md:p-8">
                <Card className="max-w-4xl mx-auto">
                    <CardHeader>
                        <CardTitle>Application Details</CardTitle>
                        <CardDescription>Fill in the details for the new university application.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Form {...form}>
                            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <FormField
                                        control={form.control}
                                        name="universityName"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>University</FormLabel>
                                                <FormControl>
                                                    <Input placeholder="e.g., University of Toronto" {...field} />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                    <FormField
                                        control={form.control}
                                        name="courseName"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Program / Course</FormLabel>
                                                <FormControl>
                                                    <Input placeholder="e.g., Computer Science" {...field} />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                    <FormField
                                        control={form.control}
                                        name="applicationType"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Application Type</FormLabel>
                                                <Select onValueChange={field.onChange} defaultValue={field.value}>
                                                    <FormControl>
                                                        <SelectTrigger>
                                                            <SelectValue placeholder="Select an application type" />
                                                        </SelectTrigger>
                                                    </FormControl>
                                                    <SelectContent>
                                                        <SelectItem value="Direct">Direct</SelectItem>
                                                        <SelectItem value="Uni-Assist">Uni-Assist</SelectItem>
                                                        <SelectItem value="Other">Other</SelectItem>
                                                    </SelectContent>
                                                </Select>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                     <FormField
                                        control={form.control}
                                        name="intakePeriod"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Intake Period</FormLabel>
                                                <FormControl>
                                                    <Input placeholder="e.g., Fall 2025" {...field} />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                    <FormField
                                        control={form.control}
                                        name="applicationDeadline"
                                        render={({ field }) => (
                                            <FormItem className="md:col-span-2">
                                                <FormLabel>Application Deadline</FormLabel>
                                                <FormControl>
                                                    <Input type="date" {...field} />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                </div>
                                <div className="flex justify-end gap-2 pt-4">
                                    <Button type="button" variant="outline" onClick={() => router.back()}>Cancel</Button>
                                    <Button type="submit" disabled={form.formState.isSubmitting}>
                                        {form.formState.isSubmitting ? "Saving..." : "Create Application"}
                                    </Button>
                                </div>
                            </form>
                        </Form>
                    </CardContent>
                </Card>
            </main>
        </AppLayout>
    )
}
