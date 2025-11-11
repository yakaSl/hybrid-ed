'use client';

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth, useUser } from "@/firebase";
import { initiateEmailSignUp } from "@/firebase/non-blocking-login";
import { useToast } from "@/hooks/use-toast";
import { GraduationCap, Database } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { doc, setDoc } from 'firebase/firestore';
import { useFirestore } from '@/firebase';
import { seedDatabase } from "@/lib/seed-data";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

export default function RegisterPage() {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [isSeeding, setIsSeeding] = useState(false);
  const auth = useAuth();
  const firestore = useFirestore();
  const router = useRouter();
  const { user, isUserLoading } = useUser();
  const { toast } = useToast();

  useEffect(() => {
    // If user is loaded and logged in, redirect to dashboard
    if (!isUserLoading && user) {
      router.push('/');
    }
  }, [user, isUserLoading, router]);

  const handleRegister = async () => {
    try {
      const userCredential = await initiateEmailSignUp(auth, email, password);
      // Because onAuthStateChanged is listening, we just need to create the user docs.
      // The user object will be available globally after the listener fires.
      if (userCredential?.user) {
        const newUser = userCredential.user;
        
        // Create the user document in /users collection
        const userDocRef = doc(firestore, 'users', newUser.uid);
        await setDoc(userDocRef, {
          id: newUser.uid,
          fullName: fullName,
          email: email,
          role: 'student', // Default role for new signups
          contactNumber: phone,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        });
        
        // Create the role document in /roles collection
        const roleDocRef = doc(firestore, 'roles', newUser.uid);
        await setDoc(roleDocRef, {
          role: 'student'
        });

        toast({
          title: "Registration Successful",
          description: "Your account has been created.",
        });
      }

    } catch (error: any) {
      console.error("Sign up error:", error.message);
      let description = "An unexpected error occurred. Please try again.";
      if (error.code) {
        switch (error.code) {
          case 'auth/email-already-in-use':
            description = 'This email is already registered.';
            break;
          case 'auth/weak-password':
            description = 'The password is too weak. Please use at least 6 characters.';
            break;
          case 'auth/invalid-email':
            description = 'The email address is not valid.';
            break;
        }
      }
      toast({
          variant: "destructive",
          title: "Registration Failed",
          description: description,
      });
    }
  };

  const handleSeed = async () => {
    setIsSeeding(true);
    try {
        const result = await seedDatabase(firestore);
        if (result.success) {
            toast({
                title: "Database Seeded Successfully",
                description: "You can now log in with the sample users (e.g., super.admin@studyflow.com).",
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

  if (isUserLoading) {
    return <div>Loading...</div>;
  }

  if (user) {
    return null;
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-background p-4">
      <div className="w-full max-w-md space-y-6">
        <Card>
          <CardHeader className="space-y-1">
            <div className="flex items-center justify-center mb-4">
              <div className="bg-primary text-primary-foreground p-3 rounded-full">
                <GraduationCap className="w-8 h-8" />
              </div>
            </div>
            <CardTitle className="text-2xl text-center">Create your StudyFlow Account</CardTitle>
            <CardDescription className="text-center">Enter your information to create an account</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4">
            <div className="grid gap-2">
              <Label htmlFor="fullName">Full Name</Label>
              <Input id="fullName" placeholder="John Doe" value={fullName} onChange={(e) => setFullName(e.target.value)} required />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" placeholder="m@example.com" value={email} onChange={(e) => setEmail(e.target.value)} required />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="phone">Phone Number</Label>
              <Input id="phone" type="tel" placeholder="+1 (555) 123-4567" value={phone} onChange={(e) => setPhone(e.target.value)} required />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="password">Password</Label>
              <Input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
            </div>
          </CardContent>
          <CardFooter className="flex flex-col gap-4">
            <Button className="w-full" onClick={handleRegister}>Create Account</Button>
            <div className="text-center text-sm">
              Already have an account?{" "}
              <Link href="/login" className="underline">
                Login
              </Link>
            </div>
          </CardFooter>
        </Card>

        <Alert variant="destructive">
            <Database className="h-4 w-4" />
            <AlertTitle>First-Time Setup</AlertTitle>
            <AlertDescription>
                If you cannot log in, your database is likely empty. Click the button below to populate it with sample data.
                <Button onClick={handleSeed} disabled={isSeeding} className="w-full mt-4">
                    {isSeeding ? 'Seeding...' : 'Seed Database'}
                </Button>
            </AlertDescription>
        </Alert>
      </div>
    </div>
  );
}
