"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";

export function UserMenu() {
  return (
    <Button asChild variant="outline" size="sm">
      <Link href="/connexion">Se connecter</Link>
    </Button>
  );
}
