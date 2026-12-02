import "server-only";

import HOME from "@/content/home.json";
import { SUCCESS_STORIES_PAGE } from "@/content/company/success-stories";
import { getClientLogos } from "@/lib/content/client-logos";

/** Success Stories (`/success-stories`) — local content
 * (`content/company/success-stories.js`); the CMS has no page for it. The
 * client strip shows the home page's logos (`home.json` `clients.logos`), so
 * the two strips always carry the same brands. */
const PAGE = {
  ...SUCCESS_STORIES_PAGE,
  clients: { ...SUCCESS_STORIES_PAGE.clients, logos: getClientLogos(HOME.clients.logos) },
};

export function getSuccessStoriesPage() {
  return PAGE;
}
