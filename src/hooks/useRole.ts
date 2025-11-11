
'use client';

import { useState, useEffect } from 'react';
import { doc } from 'firebase/firestore';
import { useDoc, useFirestore, useUser, useMemoFirebase } from '@/firebase';
import type { UserRole } from '@/lib/placeholder-data';

export function useRole(userId: string | undefined) {
    const firestore = useFirestore();

    const roleRef = useMemoFirebase(() => {
        if (!firestore || !userId) return null;
        return doc(firestore, 'roles', userId);
    }, [firestore, userId]);
    
    const { data: roleDoc, isLoading: isDocLoading, error: docError } = useDoc(roleRef);

    const [role, setRole] = useState<UserRole | null>(null);
    const [isRoleLoading, setRoleLoading] = useState(true);
    const [error, setError] = useState<Error | null>(null);

    useEffect(() => {
        // Pass Firestore errors upstream
        if (docError) {
            setError(docError);
        }
    }, [docError]);

    useEffect(() => {
        setRoleLoading(isDocLoading);

        if (!isDocLoading) {
            if (roleDoc) {
                // If a role document exists, use that role.
                setRole(roleDoc.role);
            } else if (userId) {
                // If there's a user but no role document, default them to a client/student.
                // In a real application, this might happen for newly registered users.
                setRole('Client (Student)');
            } else {
                // If there's no user, there's no role.
                setRole(null);
            }
        }
    }, [roleDoc, isDocLoading, userId]);

    return { role, isRoleLoading, error };
}
