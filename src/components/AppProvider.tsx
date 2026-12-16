"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

import { useRouter } from "next/navigation";

import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInAnonymously,
  onAuthStateChanged,
  signOut,
  GoogleAuthProvider,
  signInWithPopup,
  sendPasswordResetEmail,
} from "firebase/auth";

import { collection, doc, onSnapshot, setDoc } from "firebase/firestore";

import {
  auth,
  db,
  firebaseEnabled,
  firebaseIncomplete,
  MONTHLY_PRICE_ID,
  YEARLY_PRICE_ID,
} from "@/lib/firebase";

import type { Book, LibraryEntry, Plan, Profile } from "@/lib/types";

import AuthModal from "./AuthModal";

type AuthMode = "login" | "register" | "reset";

type AppState = {
  profile: Profile | null;
  loading: boolean;
  plan: Plan;
  planLoading: boolean;
  planError: string;
  library: LibraryEntry[];
  libraryLoading: boolean;
  libraryError: string;
  demo: boolean;
  configError: boolean;

  openAuth: (mode?: AuthMode, returnTo?: string) => void;

  closeAuth: () => void;

  logIn: (email: string, password: string) => Promise<void>;

  register: (email: string, password: string) => Promise<void>;

  guestLogin: () => Promise<void>;
  googleLogin: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  logOut: () => Promise<void>;
  saveBook: (book: Book, saved: boolean) => Promise<void>;
  finishBook: (book: Book) => Promise<void>;
};

const AppContext = createContext<AppState | null>(null);

const DEMO_PROFILE = "summarist:guest";
const DEMO_LIBRARY = "summarist:library";

function getDemoLibrary(): LibraryEntry[] {
  try {
    const entries = JSON.parse(localStorage.getItem(DEMO_LIBRARY) || "[]");

    return Array.isArray(entries) ? entries : [];
  } catch {
    return [];
  }
}

function requireAuth() {
  if (!auth) {
    throw new Error("Firebase has not been configured.");
  }

  return auth;
}

export function AppProvider({ children }: { children: ReactNode }) {
  const router = useRouter();

  const [profile, setProfile] = useState<Profile | null>(null);

  const [loading, setLoading] = useState(true);

  const [modal, setModal] = useState<{
    mode: AuthMode;
    returnTo: string;
  } | null>(null);

  const [planState, setPlanState] = useState<{
    uid: string;
    plan: Plan;
    error?: string;
  } | null>(null);

  const [libraryState, setLibraryState] = useState<{
    uid: string;
    entries: LibraryEntry[];
    error?: string;
  } | null>(null);

  const plan =
    planState?.uid === profile?.uid ? (planState?.plan ?? "basic") : "basic";

  const planLoading =
    loading ||
    Boolean(profile && firebaseEnabled && planState?.uid !== profile.uid);

  const planError =
    planState?.uid === profile?.uid ? planState?.error || "" : "";

  const library =
    libraryState?.uid === profile?.uid ? (libraryState?.entries ?? []) : [];

  const libraryLoading =
    loading || Boolean(profile && libraryState?.uid !== profile.uid);

  const libraryError =
    libraryState?.uid === profile?.uid ? libraryState?.error || "" : "";

  useEffect(() => {
    if (auth) {
      return onAuthStateChanged(
        auth,
        (user) => {
          setProfile(
            user
              ? {
                  uid: user.uid,
                  email: user.email,
                  guest: user.isAnonymous,
                }
              : null,
          );

          setLoading(false);
        },
        () => setLoading(false),
      );
    }

    const timer = window.setTimeout(() => {
      try {
        if (localStorage.getItem(DEMO_PROFILE) === "true") {
          setProfile({
            uid: "local-guest",
            email: null,
            guest: true,
          });
        }
      } finally {
        setLoading(false);
      }
    }, 0);

    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!profile) return;

    const uid = profile.uid;

    if (!db) {
      const timer = window.setTimeout(() => {
        setLibraryState({
          uid,
          entries: getDemoLibrary(),
        });
      }, 0);

      return () => clearTimeout(timer);
    }

    const unsubscribeLibrary = onSnapshot(
      collection(db, "users", uid, "library"),
      (snapshot) => {
        setLibraryState({
          uid,
          entries: snapshot.docs.map(
            (document) => document.data() as LibraryEntry,
          ),
        });
      },
      () => {
        setLibraryState({
          uid,
          entries: [],
          error: "Unable to load your library.",
        });
      },
    );

    const unsubscribePlan = onSnapshot(
      collection(db, "customers", uid, "subscriptions"),
      (snapshot) => {
        let activePlan: Plan = "basic";

        for (const document of snapshot.docs) {
          const subscription = document.data();

          if (!["active", "trialing"].includes(subscription.status)) {
            continue;
          }

          const prices = [
            subscription.price,
            ...(Array.isArray(subscription.prices)
              ? subscription.prices.map((item: { price: string }) => item.price)
              : []),
          ];

          if (
            (YEARLY_PRICE_ID && prices.includes(YEARLY_PRICE_ID)) ||
            subscription.role === "premium-plus"
          ) {
            activePlan = "premium-plus";
            break;
          }

          if (
            (MONTHLY_PRICE_ID && prices.includes(MONTHLY_PRICE_ID)) ||
            subscription.role === "premium"
          ) {
            activePlan = "premium";
          }
        }

        setPlanState({
          uid,
          plan: activePlan,
        });
      },
      () => {
        setPlanState({
          uid,
          plan: "basic",
          error: "Unable to retrieve subscription status.",
        });
      },
    );

    return () => {
      unsubscribeLibrary();
      unsubscribePlan();
    };
  }, [profile]);

  function openAuth(mode: AuthMode = "login", returnTo = "/for-you") {
    setModal({ mode, returnTo });
  }

  function closeAuth() {
    setModal(null);
  }

  function completeAuth() {
    router.push(modal?.returnTo || "/for-you");
    setModal(null);
  }

  async function logIn(email: string, password: string) {
    await signInWithEmailAndPassword(requireAuth(), email, password);

    completeAuth();
  }

  async function register(email: string, password: string) {
    await createUserWithEmailAndPassword(requireAuth(), email, password);

    completeAuth();
  }

  async function googleLogin() {
    await signInWithPopup(requireAuth(), new GoogleAuthProvider());

    completeAuth();
  }

  async function guestLogin() {
    if (firebaseIncomplete) {
      throw new Error("Your Firebase configuration is incomplete.");
    }

    if (auth) {
      await signInAnonymously(auth);
    } else {
      localStorage.setItem(DEMO_PROFILE, "true");

      setProfile({
        uid: "local-guest",
        email: null,
        guest: true,
      });
    }

    completeAuth();
  }

  async function resetPassword(email: string) {
    await sendPasswordResetEmail(requireAuth(), email);
  }

  async function logOut() {
    if (auth) {
      await signOut(auth);
    } else {
      localStorage.removeItem(DEMO_PROFILE);
      setProfile(null);
    }

    setLibraryState(null);
    setPlanState(null);

    router.push("/for-you");
  }

  async function writeLibraryEntry(
    book: Book,
    changes: Partial<Pick<LibraryEntry, "saved" | "finished">>,
  ) {
    if (!profile) {
      throw new Error("Please log in first.");
    }

    const metadata = {
      id: book.id,
      title: book.title,
      author: book.author,
      imageLink: book.imageLink,
      subTitle: book.subTitle || "",
      subscriptionRequired: book.subscriptionRequired,
    };

    if (db) {
      await setDoc(
        doc(db, "users", profile.uid, "library", book.id),
        {
          ...metadata,
          ...changes,
        },
        { merge: true },
      );
    } else {
      const entries = getDemoLibrary();

      const previous = entries.find((entry) => entry.id === book.id);

      const updated: LibraryEntry = {
        ...metadata,
        saved: previous?.saved ?? false,
        finished: previous?.finished ?? false,
        ...changes,
      };

      const next = [
        ...entries.filter((entry) => entry.id !== book.id),
        updated,
      ];

      localStorage.setItem(DEMO_LIBRARY, JSON.stringify(next));

      setLibraryState({
        uid: profile.uid,
        entries: next,
      });
    }
  }

  return (
    <AppContext.Provider
      value={{
        profile,
        loading,
        plan,
        planLoading,
        planError,
        library,
        libraryLoading,
        libraryError,
        demo: !firebaseEnabled,
        configError: firebaseIncomplete,
        openAuth,
        closeAuth,
        logIn,
        register,
        guestLogin,
        googleLogin,
        resetPassword,
        logOut,
        saveBook: (book, saved) => writeLibraryEntry(book, { saved }),
        finishBook: (book) => writeLibraryEntry(book, { finished: true }),
      }}
    >
      {children}

      {modal && (
        <AuthModal
          key={modal.mode}
          mode={modal.mode}
          changeMode={(mode) => setModal({ ...modal, mode })}
        />
      )}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);

  if (!context) {
    throw new Error("useApp must be used within AppProvider.");
  }

  return context;
}
