import { useEffect, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import type { FeaturedEvent } from "../data/site";
import { countdownLabel, formatEventDateShort, todayInChicago } from "../utils/featuredEvent";
import ChristmasStar from "./ChristmasStar";
import ExternalLink from "./ExternalLink";
import { Link } from "./SiteLink";
import "./FestivalRibbon.css";

// Countdown ribbon across the top of every page for a big occasion
// (`ribbon: true` on the featured event in src/data/site.ts). Rendered by
// Layout just above the header; the header and the homepage hero make room
// for it through --ctc-ribbon-h.
export default function FestivalRibbon({ event }: { event: FeaturedEvent }) {
  // Prerendered against the build date (matching the static HTML), then
  // corrected to the visitor's real date once mounted.
  const [today, setToday] = useState(__BUILD_DATE__);
  useEffect(() => setToday(todayInChicago()), []);

  const countdown = countdownLabel(event, today);

  return (
    <aside className="ctc-festival-ribbon" aria-label={`${event.title} announcement`}>
      <ChristmasStar className="ctc-festival-ribbon-star" />
      <Link className="ctc-festival-ribbon-text" to="/events#featured">
        <strong>
          {event.titleTa ? (
            <span className="ctc-festival-ribbon-ta" lang="ta">
              {event.titleTa}
              <i aria-hidden="true"> · </i>
            </span>
          ) : null}
          {event.title}
        </strong>
        <span className="ctc-festival-ribbon-when">
          <time dateTime={event.startsOn}>{formatEventDateShort(event, true)}</time>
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
