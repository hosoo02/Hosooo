import {
  getAuth,
  signInWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  signOut as firebaseSignOut,
  onAuthStateChanged,
  User,
  Auth,
} from "firebase/auth";

import getFirebaseApp from "./firebase";

// Firebase Auth instance (singleton)
let _auth: Auth;

function getAuthInstance(): Auth {
  if (!_auth) {
    _auth = getAuth(getFirebaseApp());
  }
  return _auth;
}

// 👉 Auth object (чи import хийх гэж байсан зүйл)
export const auth: Auth = getAuthInstance();

// Google provider
export const googleProvider = new GoogleAuthProvider();

// Email login
export async function signInWithEmail(
  email: string,
  password: string
): Promise<User> {
  const result = await signInWithEmailAndPassword(
    getAuthInstance(),
    email,
    password
  );
  return result.user;
}

// Google login
export async function signInWithGoogle(): Promise<User> {
  const result = await signInWithPopup(
    getAuthInstance(),
    googleProvider
  );
  return result.user;
}

// Sign out
export async function signOut(): Promise<void> {
  await firebaseSignOut(getAuthInstance());
}

// Auth listener
export function onAuthChange(
  callback: (user: User | null) => void
) {
  return onAuthStateChanged(getAuthInstance(), callback);
}