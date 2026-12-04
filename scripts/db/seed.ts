/**
 * Seed de démonstration.
 *
 * Le schéma métier et les contenus seront ajoutés en M0/M1. Ce point d'entrée
 * existe pour que la commande `pnpm db:seed` soit documentée et testable dès
 * le socle.
 */
async function main(): Promise<void> {
  console.log("Seed non implémenté : les contenus de démonstration arrivent avec M1.");
}

main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
