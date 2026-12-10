import { permanentRedirect } from "next/navigation";

/** Redirect /r to /guides (the old resources page is now /guides). */
export default function ResourcesPageRedirect() {
  permanentRedirect("/guides");
}
