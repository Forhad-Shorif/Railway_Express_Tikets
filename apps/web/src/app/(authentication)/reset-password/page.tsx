import ResetPassword from "@/components/Authentication/Reset-Password";
import React, { Suspense } from "react";

// useSearchParams use korar jonno Next.js Suspense boundary MUST —
// na hole static build e "missing suspense boundary" error ase.
const ResetPasswordPage = () => {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen w-full items-center justify-center bg-slate-50 dark:bg-slate-950">
          <span className="size-7 animate-spin rounded-full border-2 border-cyan-500 border-t-transparent dark:border-cyan-400" />
        </div>
      }
    >
      <ResetPassword />
    </Suspense>
  );
};

export default ResetPasswordPage;
