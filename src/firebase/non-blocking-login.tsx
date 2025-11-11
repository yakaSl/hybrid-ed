'use client';
import {
  Auth, // Import Auth type for type hinting
  signInAnonymously,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  updateProfile,
  UserCredential
} from 'firebase/auth';

/** Initiate anonymous sign-in (non-blocking). */
export function initiateAnonymousSignIn(authInstance: Auth): void {
  // CRITICAL: Call signInAnonymously directly. Do NOT use 'await signInAnonymously(...)'.
  signInAnonymously(authInstance).catch((error) => {
    // Though less common, handle potential errors here if needed.
    console.error("Anonymous sign-in error:", error);
  });
  // Code continues immediately. Auth state change is handled by onAuthStateChanged listener.
}

/** Initiate email/password sign-up (non-blocking). */
export function initiateEmailSignUp(authInstance: Auth, email: string, password: string, displayName?: string): Promise<UserCredential> {
  // CRITICAL: Call createUserWithEmailAndPassword directly.
  return createUserWithEmailAndPassword(authInstance, email, password)
  .then((userCredential) => {
    // After user is created, update their profile with the display name
    if (userCredential.user && displayName) {
      return updateProfile(userCredential.user, {
        displayName: displayName,
      }).then(() => userCredential); // Pass the credential through
    }
    return userCredential;
  });
  // Code continues immediately. Auth state change is handled by onAuthStateChanged listener.
}

/** Initiate email/password sign-in (non-blocking). */
export function initiateEmailSignIn(authInstance: Auth, email: string, password: string): Promise<void> {
  // CRITICAL: Call signInWithEmailAndPassword directly. Do NOT use 'await signInWithEmailAndPassword(...)'.
  // Return the promise to allow the caller to handle success/failure.
  return signInWithEmailAndPassword(authInstance, email, password).then(() => {});
}
