import { getRequestConfig } from "next-intl/server";
import messages from "../../messages/fr.json";

/**
 * Configuration i18n de la v1.
 *
 * La plateforme est uniquement en français. Aucun routing par locale n'est
 * activé : la structure permet d'ajouter d'autres locales sans changer les
 * composants, mais les URLs restent stables.
 */
export default getRequestConfig(async () => ({
  locale: "fr",
  messages,
}));
