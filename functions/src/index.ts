
import { randomBytes } from "node:crypto";

import { initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { FieldValue, getFirestore } from "firebase-admin/firestore";

import { setGlobalOptions } from "firebase-functions";
import { HttpsError, onCall } from "firebase-functions/v2/https";

initializeApp();

const auth = getAuth();
const db = getFirestore();

setGlobalOptions({
  maxInstances: 10,
  region: "us-central1",
});

type StaffRole = "seller" | "employee" | "delivery";

export const createStaffAccount = onCall(async (request) => {
  // 1. Verify that the caller is authenticated.
  if (!request.auth) {
    throw new HttpsError(
      "unauthenticated",
      "You must sign in before creating an account."
    );
  }

  const callerUid = request.auth.uid;

  // 2. Verify the caller's Firestore profile.
  const callerRef = db.collection("users").doc(callerUid);
  const callerSnapshot = await callerRef.get();

  if (!callerSnapshot.exists) {
    throw new HttpsError(
      "permission-denied",
      "Your user profile was not found."
    );
  }

  const callerProfile = callerSnapshot.data();

  if (
    callerProfile?.role !== "superAdmin" ||
    callerProfile?.status !== "active"
  ) {
    throw new HttpsError(
      "permission-denied",
      "Only an active Super Admin can create staff accounts."
    );
  }

  // 3. Validate the submitted information.
  const data = request.data as Record<string, unknown>;

  const fullName =
    typeof data.fullName === "string" ? data.fullName.trim() : "";

  const email =
    typeof data.email === "string"
      ? data.email.trim().toLowerCase()
      : "";

  const phone =
    typeof data.phone === "string" ? data.phone.trim() : "";

  const role = data.role;

  if (!fullName || fullName.length < 2 || fullName.length > 100) {
    throw new HttpsError(
      "invalid-argument",
      "Enter a valid full name."
    );
  }

  if (
    !email ||
    email.length > 254 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
  ) {
    throw new HttpsError(
      "invalid-argument",
      "Enter a valid email address."
    );
  }

  if (phone.length > 30) {
    throw new HttpsError(
      "invalid-argument",
      "The phone number is too long."
    );
  }

  const allowedRoles: StaffRole[] = [
    "seller",
    "employee",
    "delivery",
  ];

  if (!allowedRoles.includes(role as StaffRole)) {
    throw new HttpsError(
      "invalid-argument",
      "Only Seller, Employee, and Delivery accounts can be created here."
    );
  }

  // 4. Create the Authentication account.
  const temporaryPassword = randomBytes(32).toString("base64url");

  let newUser;

  try {
    newUser = await auth.createUser({
      email,
      password: temporaryPassword,
      displayName: fullName,
      ...(phone ? { phoneNumber: phone } : {}),
    });
  } catch (error: unknown) {
    const code = (error as { code?: string }).code;

    if (code === "auth/email-already-exists") {
      throw new HttpsError(
        "already-exists",
        "An account with this email address already exists."
      );
    }

    throw new HttpsError(
      "internal",
      "Firebase could not create the authentication account."
    );
  }

  // 5. Create the matching Firestore profile.
  try {
    await db.collection("users").doc(newUser.uid).create({
      uid: newUser.uid,
      fullName,
      email,
      ...(phone ? { phone } : {}),
      role,
      status: "active",
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
    });
  } catch (error) {
    // Remove the Auth account if profile creation fails.
    await auth.deleteUser(newUser.uid);

    throw new HttpsError(
      "internal",
      "The user profile could not be created. The new authentication account was rolled back."
    );
  }

  // 6. Return only the information needed by the frontend.
  return {
    success: true,
    uid: newUser.uid,
    email,
  };
});
