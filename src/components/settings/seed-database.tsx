'use client';

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useFirestore } from "@/firebase";
import { seedDatabase } from "@/lib/seed-data";
import { useToast } from "@/hooks/use-toast";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertTriangle, Database } from "lucide-react";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";

export function SeedDatabase() {
    const db = useFirestore();
    const { toast } = useToast();
    const [isSeeding, setIsSeeding] = useState(false);

    const handleSeed = async () => {
        setIsSeeding(true);
        try {
            const result = await seedDatabase(db);
            if (result.success) {
                toast({
                    title: "Database Seeded",
                    description: "Your Firestore database has been populated with sample data.",
                });
            } else {
                throw new Error(result.error || "An unknown error occurred.");
            }
        } catch (error) {
            console.error("Failed to seed database:", error);
            toast({
                variant: "destructive",
                title: "Seeding Failed",
                description: (error as Error).message,
            });
        } finally {
            setIsSeeding(false);
        }
    };

    return (
        <div className="space-y-4">
            <Alert variant="destructive">
                <AlertTriangle className="h-4 w-4" />
                <AlertTitle>Warning</AlertTitle>
                <AlertDescription>
                    Seeding the database will overwrite existing collections with sample data. This action is irreversible.
                </AlertDescription>
            </Alert>

             <div className="flex items-center justify-between rounded-lg border p-4">
                <div className="space-y-0.5">
                    <h3 className="text-base font-medium">Seed Database</h3>
                    <p className="text-sm text-muted-foreground">
                        Populate your Firestore collections with the initial placeholder data.
                    </p>
                </div>
                 <AlertDialog>
                    <AlertDialogTrigger asChild>
                        <Button variant="destructive" disabled={isSeeding}>
                            <Database className="mr-2 h-4 w-4" />
                            {isSeeding ? 'Seeding...' : 'Seed Database'}
                        </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                        <AlertDialogHeader>
                        <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                        <AlertDialogDescription>
                            This action will overwrite data in your existing Firestore collections. This cannot be undone.
                        </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={handleSeed}>Yes, seed the database</AlertDialogAction>
                        </AlertDialogFooter>
                    </AlertDialogContent>
                </AlertDialog>
            </div>
        </div>
    );
}
