"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import {
  Users,
  MessageSquare,
  HeartHandshake,
  Compass,
  CheckCircle2,
  ArrowRight,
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

export default function CommunityPage() {
  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [interest, setInterest] = useState("Spiritual Discussions");
  const [submitted, setSubmitted] = useState(false);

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
