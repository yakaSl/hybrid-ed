'use client';

import { AppLayout } from "@/components/layout/app-layout";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useUser } from "@/firebase";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useForm, SubmitHandler } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { students, addStudent } from "@/lib/placeholder-data";

// Schema for form validation using Zod
const studentFormSchema = z.object({
    fullName: z.string().min(2, { message: "Full name must be at least 2 characters." }),
    email: z.string().email({ message: "Please enter a valid email address." }),
    phoneNumber: z.string().min(10, { message: "Phone number seems too short." }),
    passportNumber: z.string().min(6, { message: "Passport number must be at least 6 characters." }),
    dateOfBirth: z.string().refine((val) => !isNaN(Date.parse(val)), { message: "Please enter a valid date." }),
    nationality: z.string().min(2, { message: "Nationality is required." }),
    preferredCountry: z.string().min(2, { message: "Preferred country is required." }),
});

type StudentFormValues = z.infer<typeof studentFormSchema>;

export default function AddStudentPage() {
    const { user, isUserLoading } = useUser();
    const router = useRouter();
    const { toast } = useToast();

    const form = useForm<StudentFormValues>({
        resolver: zodResolver(studentFormSchema),
        defaultValues: {
            fullName: "",
            email: "",
            phoneNumber: "",
            passportNumber: "",
            dateOfBirth: "",
            nationality: "",
            preferredCountry: "",
        },
    });

    useEffect(() => {
        if (!isUserLoading && !user) {
        router.push('/login');
        }
    }, [user, isUserLoading, router]);

    if (isUserLoading || !user) {
        return <div>Loading...</div>; // Or a proper loading spinner
    }

    const onSubmit: SubmitHandler<StudentFormValues> = (data) => {
        // Simulate checking for duplicate passport number
        if (students.some(s => s.passportNumber.toLowerCase() === data.passportNumber.toLowerCase())) {
            toast({
                variant: "destructive",
                title: "Duplicate Passport Number",
                description: "A student with this passport number already exists.",
            });
            form.setError("passportNumber", {
                type: "manual",
                message: "This passport number is already in use.",
            });
            return;
        }

        // Simulate adding the student and getting a new ID
        const newStudent = addStudent(data);

        toast({
            title: "Student Created Successfully",
            description: `${newStudent.fullName} has been added with ID: ${newStudent.id}`,
        });

        // Redirect to the students list page after a short delay
        setTimeout(() => {
            router.push('/students');
        }, 1000);
    }

    return (
        <AppLayout>
            <PageHeader title="Add New Student" description="Create a new student profile." />
            <main className="flex-1 space-y-4 p-4 pt-6 md:p-8">
                <Card className="max-w-4xl mx-auto">
                    <CardHeader>
                        <CardTitle>Student Information</CardTitle>
                        <CardDescription>Please fill in the details of the new student. All fields are mandatory.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Form {...form}>
                            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <FormField
                                        control={form.control}
                                        name="fullName"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Full Name</FormLabel>
                                                <FormControl>
                                                    <Input placeholder="John Doe" {...field} />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                    <FormField
                                        control={form.control}
                                        name="email"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Email</FormLabel>
                                                <FormControl>
                                                    <Input type="email" placeholder="john.doe@example.com" {...field} />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                    <FormField
                                        control={form.control}
                                        name="phoneNumber"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Phone Number</FormLabel>
                                                <FormControl>
                                                    <Input placeholder="+1 (555) 123-4567" {...field} />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                    <FormField
                                        control={form.control}
                                        name="passportNumber"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Passport Number</FormLabel>
                                                <FormControl>
                                                    <Input placeholder="AB123456" {...field} />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                     <FormField
                                        control={form.control}
                                        name="dateOfBirth"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Date of Birth</FormLabel>
                                                <FormControl>
                                                    <Input type="date" {...field} />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                    <FormField
                                        control={form.control}
                                        name="nationality"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Nationality</FormLabel>
                                                <FormControl>
                                                    <Input placeholder="American" {...field} />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                    <FormField
                                        control={form.control}
                                        name="preferredCountry"
                                        render={({ field }) => (
                                            <FormItem className="md:col-span-2">
                                                <FormLabel>Preferred Country for Studies</FormLabel>
                                                <FormControl>
                                                    <Input placeholder="Canada" {...field} />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                </div>
                                <div className="flex justify-end gap-2 pt-4">
                                    <Button type="button" variant="outline" onClick={() => router.back()}>Cancel</Button>
                                    <Button type="submit" disabled={form.formState.isSubmitting}>
                                        {form.formState.isSubmitting ? "Saving..." : "Save Student"}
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
