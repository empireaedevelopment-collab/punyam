"use client";

import { useState, useEffect, type FormEvent } from "react";
import Link from "next/link";
import {
  Users,
  MessageSquare,
  HeartHandshake,
  Compass,
  CheckCircle2,
  ArrowRight,
  Calendar,
  MapPin,
} from "lucide-react";
import {
  FaInstagram,
  FaYoutube,
  FaFacebook,
  FaWhatsapp,
  FaTelegram,
} from "react-icons/fa";
import styles from "./community.module.css";

const COMMUNITY_PILLARS = [
  {
    icon: MessageSquare,
    title: "Spiritual Discussions",
    desc: "Share reflections on Vedic traditions, daily prayers, and temple practices with a respectful circle of seekers.",
  },
  {
    icon: HeartHandshake,
    title: "Volunteer & Seva",
    desc: "Contribute your time to temple initiatives, cultural gatherings, and charitable outreach programs.",
  },
  {
    icon: Compass,
    title: "Sacred Yatras & Study",
    desc: "Join guided pilgrimages and explore curated Vedic literature alongside fellow devotees.",
  },
];

const OFFICIAL_CHANNELS = [
  { icon: FaInstagram, name: "Instagram", handle: "@punyam.store" },
  { icon: FaYoutube, name: "YouTube", handle: "Punyam Official" },
  { icon: FaFacebook, name: "Facebook", handle: "@punyam.store" },
  { icon: FaWhatsapp, name: "WhatsApp", handle: "Official Channel" },
  { icon: FaTelegram, name: "Telegram", handle: "Punyam Community" },
];

interface CommunityEvent {
  id: number | string;
  title: string;
  description?: string;
  event_date?: string;
  date?: string;
  event_time?: string;
  time?: string;
  location?: string;
  category?: string;
}

export default function CommunityPage() {
  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [interest, setInterest] = useState("Spiritual Discussions");
  const [submitted, setSubmitted] = useState(false);
  const [events, setEvents] = useState<CommunityEvent[]>([]);
  const [eventsLoading, setEventsLoading] = useState(true);

  useEffect(() => {
    let active = true;
    fetch("/api/backend/events/?upcoming=true", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => {
        if (!active) return;
        const list = Array.isArray(data)
          ? data
          : Array.isArray(data?.results)
            ? data.results
            : [];
        setEvents(list);
      })
      .catch(() => {
        if (active) setEvents([]);
      })
      .finally(() => {
        if (active) setEventsLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!name.trim() || !contact.trim()) return;
    setSubmitted(true);
  };

  return (
    <div className={`container section-padding ${styles.pageWrap}`}>
      <div className={styles.heroBlock}>
        <div className="sectionSubtitle">
          <span className="line" style={{ display: "inline-block" }}></span> COMMUNITY{" "}
          <span className="line" style={{ display: "inline-block" }}></span>
        </div>
        <h1 className="sectionTitle" style={{ marginBottom: "18px" }}>
          Join The Movement
        </h1>
        <p className={styles.heroDesc}>
          Become a member of the Punyam Community. Participate in spiritual discussions,
          volunteer for seva, or stay informed about upcoming yatras and sacred initiatives.
        </p>
        <div className={styles.heroActions}>
          <Link href="/consultation" className="btn btn-primary">
            <span>BOOK CONSULTATION</span>
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
          <Link href="/services" className="btn btn-outline">
            EXPLORE SERVICES
          </Link>
        </div>
      </div>

      <div className={styles.pillarsGrid}>
        {COMMUNITY_PILLARS.map((pillar) => {
          const Icon = pillar.icon;
          return (
            <div key={pillar.title} className={styles.pillarCard}>
              <div className={styles.pillarIcon}>
                <Icon size={22} aria-hidden="true" />
              </div>
              <h2>{pillar.title}</h2>
              <p>{pillar.desc}</p>
            </div>
          );
        })}
      </div>

      <section className={styles.eventsSection} aria-label="Upcoming Community Events">
        <div className={styles.eventsHeader}>
          <div>
            <div className="sectionSubtitle">COMMUNITY EVENTS</div>
            <h2>Upcoming Events</h2>
          </div>
          <span className={styles.eventsStatusPill}>Upcoming</span>
        </div>

        {eventsLoading ? (
          <div className={styles.eventsEmptyCard}>
            <p>Loading upcoming events...</p>
          </div>
        ) : events.length > 0 ? (
          <div className={styles.eventsGrid}>
            {events.map((ev) => {
              const dateLabel = ev.event_date || ev.date || "Upcoming";
              const timeLabel = ev.event_time || ev.time;
              return (
                <article key={ev.id} className={styles.eventCard}>
                  <div className={styles.eventCardTop}>
                    <span className={styles.eventBadge}>{ev.category || "Upcoming"}</span>
                    <span className={styles.eventDate}>
                      <Calendar size={14} aria-hidden="true" />
                      <span>
                        {dateLabel}
                        {timeLabel ? ` • ${timeLabel}` : ""}
                      </span>
                    </span>
                  </div>
                  <h3>{ev.title}</h3>
                  {ev.description && <p className={styles.eventDesc}>{ev.description}</p>}
                  {ev.location && (
                    <div className={styles.eventLocation}>
                      <MapPin size={14} aria-hidden="true" />
                      <span>{ev.location}</span>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        ) : (
          <div className={styles.eventsEmptyCard}>
            <div className={styles.eventsEmptyIcon}>
              <Calendar size={24} aria-hidden="true" />
            </div>
            <h3>Upcoming Events — Coming Soon</h3>
            <p>
              Spiritual gatherings, satsangs, and temple yatra events published from the backend
              will appear here automatically.
            </p>
          </div>
        )}
      </section>

      <section className={styles.joinSection} aria-label="Join Punyam Community">
        <div className={styles.joinInfo}>
          <div className="sectionSubtitle">
            <Users size={15} aria-hidden="true" />
            <span>BECOME A MEMBER</span>
          </div>
          <h2>Connect &amp; Contribute</h2>
          <p>
            Leave your details to receive community announcements, yatra schedules, and
            volunteer opportunities directly from the Punyam team.
          </p>
          <ul className={styles.joinHighlights}>
            <li>
              <CheckCircle2 size={16} aria-hidden="true" />
              <span>Daily panchang and festival reminders</span>
            </li>
            <li>
              <CheckCircle2 size={16} aria-hidden="true" />
              <span>Early updates on temple yatras and cultural programs</span>
            </li>
            <li>
              <CheckCircle2 size={16} aria-hidden="true" />
              <span>Volunteer and seva coordination across India</span>
            </li>
          </ul>
        </div>

        {submitted ? (
          <div className={styles.successBox} role="status">
            <CheckCircle2 size={36} className={styles.successIcon} aria-hidden="true" />
            <h3>Welcome to Punyam Community</h3>
            <p>
              Thank you, {name}. Your interest in <strong>{interest}</strong> has been noted.
            </p>
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => {
                setName("");
                setContact("");
                setSubmitted(false);
              }}
            >
              REGISTER ANOTHER MEMBER
            </button>
          </div>
        ) : (
          <form className={styles.joinForm} onSubmit={handleSubmit}>
            <div className={styles.formGroup}>
              <label htmlFor="community-name">Full Name</label>
              <input
                id="community-name"
                type="text"
                required
                placeholder="Enter your full name"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
            <div className={styles.formGroup}>
              <label htmlFor="community-contact">Email or WhatsApp Number</label>
              <input
                id="community-contact"
                type="text"
                required
                placeholder="you@example.com or +91 98765 43210"
                value={contact}
                onChange={(e) => setContact(e.target.value)}
              />
            </div>
            <div className={styles.formGroup}>
              <label htmlFor="community-interest">Area of Interest</label>
              <select
                id="community-interest"
                value={interest}
                onChange={(e) => setInterest(e.target.value)}
              >
                <option value="Spiritual Discussions">Spiritual Discussions</option>
                <option value="Volunteer & Seva">Volunteer &amp; Seva</option>
                <option value="Sacred Yatras">Sacred Yatras</option>
                <option value="Support & Donations">Support &amp; Donations</option>
              </select>
            </div>
            <button type="submit" className={`btn btn-primary ${styles.submitBtn}`}>
              <span>JOIN COMMUNITY</span>
              <ArrowRight size={16} aria-hidden="true" />
            </button>
          </form>
        )}
      </section>

      <section aria-label="Official Community Channels">
        <div className={styles.channelsHeader}>
          <div className="sectionSubtitle" style={{ justifyContent: "center" }}>
            <span className="line" style={{ display: "inline-block" }}></span> OFFICIAL CHANNELS{" "}
            <span className="line" style={{ display: "inline-block" }}></span>
          </div>
          <h2>Follow Punyam Everywhere</h2>
          <p>Stay connected with our daily spiritual updates across your preferred platform.</p>
        </div>

        <div className={styles.channelsGrid}>
          {OFFICIAL_CHANNELS.map((channel) => {
            const Icon = channel.icon;
            return (
              <div key={channel.name} className={styles.channelCard}>
                <div className={styles.channelIconWrap}>
                  <Icon size={22} aria-hidden="true" />
                </div>
                <h3>{channel.name}</h3>
                <p>{channel.handle}</p>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
