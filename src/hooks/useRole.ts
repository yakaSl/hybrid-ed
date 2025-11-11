
'use client';

import { useState, useEffect } from 'react';
import { doc } from 'firebase/firestore';
import { useDoc, useFirestore } from '@/firebase';
import { UserRole } from '@/lib/placeholder-data';

export function useRole(userId: string | undefined) {
    const firestore = useFirestore();
    const [role, setRole] = useState<UserRole | null>(null);
    const [isRoleLoading, setRoleLoading] = useState(true);
    const [error, setError] = useState<Error | null>(null);

    const roleRef = userId ? doc(firestore, 'roles', userId) : null;
    const { data: roleDoc, isLoading: isDocLoading, error: docError } = useDoc(roleRef);

    useEffect(() => {
        setRoleLoading(isDocLoading);
        if (docError) {
            setError(docError);
        }

        if (roleDoc) {
            setRole(roleDoc.role);
        } else if (!isDocLoading && userId) {
            // If the document doesn't exist after loading and we have a user ID,
            // it's possible the role document hasn't been created yet.
            // We can default to 'Client (Student)' or handle as an error.
            // For now, we assume new users without a role doc are students.
            setRole('Client (Student)');
        }

    }, [roleDoc, isDocLoading, docError, userId]);

    return { role, isRoleLoading, error };
}
