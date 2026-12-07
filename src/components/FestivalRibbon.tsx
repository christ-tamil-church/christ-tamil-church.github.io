import { useEffect, useState } from "react";
import { ArrowUpRight, Sparkles } from "lucide-react";
import type { FeaturedEvent } from "../data/site";
import { countdownLabel, formatEventDateShort, todayInChicago } from "../utils/featuredEvent";
import ExternalLink from "./ExternalLink";
import { Link } from "./SiteLink";
import "./FestivalRibbon.css";

// Countdown ribbon pinned across the top of the homepage for a big occasion
// (`homeRibbon: true` on the featured event in src/data/site.ts). The header
// sits just below it; Home.css makes room via --ctc-ribbon-h.
export default function FestivalRibbon({ event }: { event: FeaturedEvent }) {
  // Prerendered against the build date (matching the static HTML), then
  // corrected to the visitor's real date once mounted.
  const [today, setToday] = useState(__BUILD_DATE__);
  useEffect(() => setToday(todayInChicago()), []);

  const countdown = countdownLabel(event, today);

  return (
    <aside className="ctc-festival-ribbon" aria-label={`${event.title} announcement`}>
      <Sparkles className="ctc-festival-ribbon-star" size={18} aria-hidden="true" />
      <Link className="ctc-festival-ribbon-text" to="/events#featured">
        <strong>{event.title}</strong>
        <span className="ctc-festival-ribbon-when">
          <time dateTime={event.startsOn}>{formatEventDateShort(event)}</time>
          <i aria-hidden="true">·</i>
          {event.time}
          {countdown ? (
            <>
              <i aria-hidden="true">·</i>
              <em>{countdown}</em>
            </>
          ) : null}
        </span>
        <span className="sr-only"> (event details)</span>
      </Link>
      {event.rsvpUrl ? (
        <ExternalLink className="ctc-festival-ribbon-rsvp" href={event.rsvpUrl} newTabNote>
          RSVP
          <ArrowUpRight size={15} aria-hidden="true" />
        </ExternalLink>
      ) : null}
    </aside>
  );
}
