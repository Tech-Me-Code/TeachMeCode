"use client";

import { useState } from "react";
import { Code2, Globe, Loader2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { authClient } from "@/lib/auth-client";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";

type Provider = "github" | "google";

export function SignInButtons({
  github,
  google,
  redirectTo,
}: {
  github: boolean;
  google: boolean;
  redirectTo: string;
}) {
  const t = useTranslations("auth");
  const [pending, setPending] = useState<Provider | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function signIn(provider: Provider) {
    setPending(provider);
    setError(null);

    try {
      await authClient.signIn.social({
        provider,
        callbackURL: redirectTo,
        errorCallbackURL: "/connexion",
      });
    } catch {
      setError(t("signInError"));
      setPending(null);
    }
  }

  return (
    <div className="flex flex-col gap-3">
      {error ? (
        <Alert variant="destructive" role="alert">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      ) : null}

      {github ? (
        <Button
          type="button"
          size="lg"
          className="w-full justify-center gap-2"
          disabled={pending !== null}
          aria-busy={pending === "github"}
          onClick={() => void signIn("github")}
        >
          {pending === "github" ? (
            <Loader2 className="animate-spin" aria-hidden="true" />
          ) : (
            <Code2 aria-hidden="true" />
          )}
          {t("github")}
        </Button>
      ) : null}

      {google ? (
        <Button
          type="button"
          variant="outline"
          size="lg"
          className="w-full justify-center gap-2"
          disabled={pending !== null}
          aria-busy={pending === "google"}
          onClick={() => void signIn("google")}
        >
          {pending === "google" ? (
            <Loader2 className="animate-spin" aria-hidden="true" />
          ) : (
            <Globe aria-hidden="true" />
          )}
          {t("google")}
        </Button>
      ) : null}
    </div>
  );
}
