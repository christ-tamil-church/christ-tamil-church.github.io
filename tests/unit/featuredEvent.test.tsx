import { render, renderHook, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import FeaturedEventSection from "../../src/components/FeaturedEventSection";
import { featuredEventLeadLabel, featuredEventTitleText } from "../../src/components/FeaturedEventTitle";
import { siteImages } from "../../src/data/images";
import { churchInfo, featuredEvent, type FeaturedEvent } from "../../src/data/site";
import { useFeaturedEvent } from "../../src/hooks/useFeaturedEvent";
import {
  countdownLabel,
  formatEventDateLong,
  formatEventDateMedium,
  formatEventDateShort,
  isFeaturedEventActive,
  todayInChicago
} from "../../src/utils/featuredEvent";
import { renderApp } from "./renderApp";

const sample: FeaturedEvent = {
  title: "Harvest Festival",
  startsOn: "2026-11-14",
  endsOn: "2026-11-14",
  time: "11:00 AM",
  location: churchInfo.address.short,
  directionsUrl: churchInfo.address.directionsUrl,
  summary: "A day of thanksgiving together.",
  flyer: siteImages.featuredEventFlyer,
  flyerAlt: "Harvest Festival flyer"
};

// Pins "today" without freezing timers, so React effects still run.
function setToday(iso: string) {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date(`${iso}T17:00:00Z`));
}

afterEach(() => {
  vi.useRealTimers();
});

describe("featured event dates", () => {
  it("stays active through its last day, then expires", () => {
    expect(isFeaturedEventActive(sample, "2026-11-01")).toBe(true);
    expect(isFeaturedEventActive(sample, "2026-11-14")).toBe(true);
    expect(isFeaturedEventActive(sample, "2026-11-15")).toBe(false);
    expect(isFeaturedEventActive({ ...sample, endsOn: "2026-11-16" }, "2026-11-15")).toBe(true);
  });

  it("treats no featured event as inactive", () => {
    expect(isFeaturedEventActive(null, "2026-11-01")).toBe(false);
  });

  it("reads today in Chicago time, not UTC", () => {
    // 11:30 PM on Oct 11 in Chicago is already Oct 12 in UTC.
    expect(todayInChicago(new Date("2026-10-12T04:30:00Z"))).toBe("2026-10-11");
  });

  it("formats one-day and multi-day dates", () => {
    expect(formatEventDateShort(sample)).toBe("Sat, Nov 14");
    expect(formatEventDateLong(sample)).toBe("Saturday, November 14");
    expect(formatEventDateMedium(sample)).toBe("Saturday, Nov 14");
    expect(formatEventDateMedium({ ...sample, endsOn: "2026-11-15" })).toBe("Nov 14 – 15");
    expect(formatEventDateShort({ ...sample, endsOn: "2026-11-15" })).toBe("Nov 14 – 15");
    expect(formatEventDateShort({ ...sample, startsOn: "2026-10-31", endsOn: "2026-11-02" })).toBe("Oct 31 – Nov 2");
  });

  it("counts down to the event", () => {
    expect(countdownLabel(sample, "2026-11-09")).toBe("5 days to go");
    expect(countdownLabel(sample, "2026-11-13")).toBe("Tomorrow");
    expect(countdownLabel(sample, "2026-11-14")).toBe("Today");
    expect(countdownLabel({ ...sample, endsOn: "2026-11-15" }, "2026-11-15")).toBe("Happening now");
    expect(countdownLabel(sample, "2026-11-15")).toBeNull();
  });

  it("drops an event after mount once the visitor's date has passed it", () => {
    setToday("2026-11-15");
    const { result } = renderHook(() => useFeaturedEvent(sample));
    expect(result.current).toBeNull();
  });

  it("keeps an upcoming event", () => {
    setToday("2026-11-10");
    const { result } = renderHook(() => useFeaturedEvent(sample));
    expect(result.current).toBe(sample);
  });
});

describe("FeaturedEventSection", () => {
  const renderSection = (event: FeaturedEvent) =>
    render(
      <MemoryRouter>
        <FeaturedEventSection event={event} />
      </MemoryRouter>
    );

  it("shows the whole flyer, a full-size link, and the facts as text", () => {
    renderSection(sample);
    const section = screen.getByRole("region", { name: sample.title });
    expect(section).toHaveAttribute("id", "featured");
    const flyer = within(section).getByRole("img", { name: sample.flyerAlt });
    expect(flyer).toHaveAttribute("srcset", siteImages.featuredEventFlyer.srcSet);
    expect(within(section).getByRole("link", { name: /View full-size flyer/ })).toHaveAttribute(
      "href",
      siteImages.featuredEventFlyer.src
    );
    expect(section).toHaveTextContent("Saturday, November 14");
    expect(section).toHaveTextContent(sample.time);
    expect(section).toHaveTextContent(sample.location);
    expect(within(section).getByRole("link", { name: /Get directions/ })).toHaveAttribute("href", sample.directionsUrl);
  });

  it("letters a poster that carries the heading when no flyer was supplied", () => {
    const { container } = renderSection({ ...sample, flyer: null });
    expect(screen.queryByRole("img")).not.toBeInTheDocument();
    const poster = container.querySelector(".ctc-featured-poster") as HTMLElement;
    const date = poster.querySelector(".ctc-featured-poster-date");
    expect(date).toHaveAttribute("aria-hidden", "true");
    expect(date).toHaveTextContent("Nov");
    expect(date).toHaveTextContent("14");
    // The title is set once, on the poster.
    const headings = screen.getAllByRole("heading", { level: 2 });
    expect(headings).toHaveLength(1);
    expect(poster).toContainElement(headings[0]);
    expect(headings[0]).toHaveAccessibleName(sample.title);
    // Without a program, the summary carries the details.
    expect(screen.getByText(sample.summary)).toBeInTheDocument();
  });

  it("leads with the Tamil title and lists the program on a star poster", () => {
    const { container } = renderSection({
      ...sample,
      flyer: null,
      titleTa: "அறுவடைத் திருநாள்",
      posterMotif: "star",
      program: ["Songs", "Food", "Games", "Prayer"],
      programNote: "Bring a friend."
    });
    const heading = screen.getByRole("heading", { level: 2 });
    expect(heading.firstElementChild).toHaveAttribute("lang", "ta");
    expect(heading).toHaveAccessibleName(`அறுவடைத் திருநாள் ${sample.title}`);
    expect(container.querySelector(".ctc-featured-poster-star")).toHaveAttribute("aria-hidden", "true");
    expect(container.querySelector(".ctc-featured-poster-date")).toBeNull();
    const program = screen.getByRole("list", { name: /program/ });
    expect(within(program).getAllByRole("listitem")).toHaveLength(4);
    expect(screen.getByText("Bring a friend.")).toBeInTheDocument();
    // The program replaces the summary paragraph.
    expect(screen.queryByText(sample.summary)).not.toBeInTheDocument();
  });

  it("offers an RSVP button only when the event has an RSVP page", () => {
    const rsvpUrl = "https://www.evite.com/event/example";
    renderSection({ ...sample, rsvpUrl });
    const rsvp = screen.getByRole("link", { name: /Let us know you’re coming/ });
    expect(rsvp).toHaveAttribute("href", rsvpUrl);
    expect(rsvp).toHaveAttribute("target", "_blank");
    expect(rsvp).toHaveTextContent("(opens in a new tab)");
  });

  it("leaves the RSVP button out without an RSVP page", () => {
    renderSection(sample);
    expect(screen.queryByRole("link", { name: /coming/ })).not.toBeInTheDocument();
  });
});

// These follow whatever event is in src/data/site.ts this week, so they run
// only while one is set.
describe.runIf(featuredEvent)("featured event on the site", () => {
  const event = featuredEvent!;

  it.runIf(event.ribbon)("lets the ribbon announce it alone on the homepage", () => {
    setToday(event.startsOn);
    const { container } = renderApp("/");
    expect(container.querySelector(".ctc-hero-notice")).toBeNull();
    expect(container.querySelector(".ctc-hero-card-event")).toBeNull();
  });

  it.runIf(!event.ribbon)("links from the homepage hero to the Events page section", () => {
    setToday(event.startsOn);
    const { container } = renderApp("/");
    // Wider screens show the notice card; phones show their own event card
    // under the Sunday card instead (CSS picks one). Both go to the same place.
    const hero = container.querySelector(".ctc-hero") as HTMLElement;
    const links = within(hero).getAllByRole("link", { name: new RegExp(event.title) });
    expect(links).toHaveLength(2);
    for (const link of links) expect(link).toHaveAttribute("href", "/events/#featured");
    // Label: "Sunday, Oct 11 · 10:30 AM", no "Featured Event".
    const notice = container.querySelector(".ctc-hero-notice") as HTMLElement;
    expect(notice).not.toHaveTextContent(/featured/i);
    // An event with a lead-in ("Worship Theme") shows it there in place of the time.
    expect(notice).toHaveTextContent(
      `${formatEventDateMedium(event)} · ${featuredEventLeadLabel(event) ?? event.time}`
    );
    // The phone event card is its own card (not inside the Sunday card), shows
    // the date as a calendar leaf and says it in full to screen readers.
    const cardRow = container.querySelector(".ctc-hero-visual > .ctc-hero-card-event") as HTMLElement;
    expect(cardRow.closest(".ctc-hero-card")).toBeNull();
    expect(cardRow).toHaveAccessibleName(new RegExp(formatEventDateLong(event)));
    expect(cardRow).not.toHaveTextContent(/featured/i);
  });

  it.runIf(event.ribbon)("announces the event in a countdown ribbon on the homepage", () => {
    setToday(event.startsOn);
    const { container } = renderApp("/");
    const ribbon = screen.getByRole("complementary", { name: `${event.title} announcement` });
    expect(within(ribbon).getByRole("link", { name: new RegExp(event.title) })).toHaveAttribute(
      "href",
      "/events/#featured"
    );
    expect(ribbon).toHaveTextContent("Today");
    if (event.rsvpUrl) {
      expect(within(ribbon).getByRole("link", { name: /RSVP/ })).toHaveAttribute("href", event.rsvpUrl);
    }
    expect(container.querySelector(".ctc-festival-ribbon")).not.toBeNull();
  });

  it.runIf(event.ribbon)("shows the ribbon on inner pages too, above the header", () => {
    setToday(event.startsOn);
    const { container } = renderApp("/visit");
    const ribbon = container.querySelector(".ctc-festival-ribbon");
    expect(ribbon).not.toBeNull();
    expect(ribbon?.nextElementSibling).toHaveClass("site-header");
  });

  it("features the event at the top of the Events page", () => {
    setToday(event.startsOn);
    renderApp("/events");
    expect(
      screen.getByRole("region", { name: new RegExp(featuredEventTitleText(event)) })
    ).toHaveAttribute("id", "featured");
    // The hero's "See what's coming up" leads to it while it is featured.
    expect(screen.getByRole("link", { name: /See what’s coming up/ })).toHaveAttribute("href", "#featured");
  });

  it("disappears from both pages the day after it ends", () => {
    const after = new Date(`${event.endsOn}T12:00:00Z`);
    after.setUTCDate(after.getUTCDate() + 1);
    setToday(after.toISOString().slice(0, 10));
    const home = renderApp("/");
    expect(home.container.querySelector(".ctc-hero-notice")).toBeNull();
    expect(home.container.querySelector(".ctc-hero-card-event")).toBeNull();
    expect(home.container.querySelector(".ctc-festival-ribbon")).toBeNull();
    home.unmount();
    renderApp("/events");
    expect(document.getElementById("featured")).toBeNull();
  });
});
