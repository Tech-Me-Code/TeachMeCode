import Link from "next/link";
import { LockKeyhole } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function ExerciseLoginGate({
  redirectTo,
  title,
  description,
  cta,
}: {
  redirectTo: string;
  title: string;
  description: string;
  cta: string;
}) {
  return (
    <Card className="border-border/70 my-8">
      <CardHeader>
        <LockKeyhole className="text-muted-foreground size-5" aria-hidden="true" />
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col items-start gap-4">
        <p className="text-muted-foreground text-sm leading-relaxed">{description}</p>
        <Button asChild>
          <Link href={`/connexion?redirect=${encodeURIComponent(redirectTo)}`}>{cta}</Link>
        </Button>
      </CardContent>
    </Card>
  );
}
