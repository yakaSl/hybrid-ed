'use client';

import { AppLayout } from "@/components/layout/app-layout";
import { PageHeader } from "@/components/page-header";
import { useUser } from "@/firebase";
import { useRole } from "@/hooks/useRole";
import { useRouter } from "next/navigation";
import { SeedDatabase } from "@/components/settings/seed-database";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";


export default function SettingsPage() {
    const { user, isUserLoading } = useUser();
    const { role, isRoleLoading } = useRole(user?.uid);
    const router = useRouter();

    if (isUserLoading || isRoleLoading) {
        return <div>Loading...</div>;
    }

    if (!user) {
        router.push('/login');
        return null;
    }

    // Protect the route for admins only
    if (role !== "Admin" && role !== "Super Admin") {
        router.push('/'); // Redirect non-admins to the dashboard
        return null;
    }

    return (
        <AppLayout>
            <PageHeader title="Settings" description="Manage application-wide settings and data." />
            <main className="flex-1 space-y-4 p-4 pt-6 md:p-8">
                <div className="grid gap-6">
                    <Card>
                        <CardHeader>
                            <CardTitle>General</CardTitle>
                            <CardDescription>General application settings.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <p>General settings will be displayed here.</p>
                        </CardContent>
                    </Card>
                     <Card className="border-destructive">
                        <CardHeader>
                            <CardTitle>Danger Zone</CardTitle>
                            <CardDescription>These actions are destructive and cannot be undone.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <SeedDatabase />
                        </CardContent>
                    </Card>
                </div>
            </main>
        </AppLayout>
    )
}
