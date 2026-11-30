"use client";

import { Calendar as CalendarIcon, Clock, LogOut, User, Users, Video } from "lucide-react";
import { useState, useEffect } from "react";
import Link from "next/link";
import { useCart } from "../../context/CartContext";

type Booking = {
  id: string;
  booking_reference?: string;
  consultation_type?: string;
  status?: string;
  amount?: string | number;
  duration_minutes?: number;
  notes?: string;
  created_at?: string;
  user_details?: {
    id?: number;
    first_name?: string;
    last_name?: string;
    email?: string;
  } | null;
  astrologer_details?: {
    id?: number;
    name?: string;
  } | null;
  topic_details?: {
    id?: number;
    name?: string;
  } | null;
  time_slot_details?: { date?: string; time?: string; start_time?: string } | null;
};

type CallWindow = { start: number; opens: number; end: number };
type FilterTab = "all" | "upcoming" | "completed";
type PortalTab = "client" | "astrologer";

// The Join button appears this long before a scheduled call starts - the same
// grace period the backend allows.
const JOIN_OPENS_EARLY_MS = 5 * 60 * 1000;

// Bookings in any of these states are over and belong in Completed.
const CLOSED_STATUSES = new Set(["completed", "ended", "cancelled", "canceled", "missed", "expired"]);

const timeFormat = new Intl.DateTimeFormat("en-IN", { hour: "numeric", minute: "2-digit", hour12: true, timeZone: "Asia/Kolkata" });
const dateFormat = new Intl.DateTimeFormat("en-IN", { weekday: "short", day: "numeric", month: "short", timeZone: "Asia/Kolkata" });

/**
 * When a scheduled booking can be joined: from 5 minutes before the slot until
 * it ends. Slot times come without a timezone, so they are read as Indian time
 * rather than whatever timezone the customer's browser is in.
 */
function getCallWindow(booking: Booking): CallWindow | null {
  if (booking.consultation_type && booking.consultation_type !== "book_call") return null;
  const slot = booking.time_slot_details;
  const time = slot?.time || slot?.start_time;
  if (!slot?.date || !time) return null;
  const start = Date.parse(`${slot.date}T${time}+05:30`);
  if (Number.isNaN(start)) return null;
  const lengthMs = (Number(booking.duration_minutes) || 20) * 60 * 1000;
  return { start, opens: start - JOIN_OPENS_EARLY_MS, end: start + lengthMs };
}

function formatCountdown(ms: number): string {
  const total = Math.max(0, Math.ceil(ms / 1000));
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const seconds = total % 60;
  if (hours > 0) return `${hours}h ${minutes}m`;
  if (minutes > 0) return `${minutes}m ${String(seconds).padStart(2, "0")}s`;
  return `${seconds}s`;
}

function formatAmount(amount: string | number | undefined): string {
  const num = Number(amount);
  if (!Number.isFinite(num)) return "0.00";
  return num.toFixed(2);
}

export default function DashboardPage() {
  const { clearActiveCartOnLogout } = useCart();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [astrologerBookings, setAstrologerBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [userName, setUserName] = useState<string>("");
  const [activePortal, setActivePortal] = useState<PortalTab>("client");
  const [activeFilter, setActiveFilter] = useState<FilterTab>("all");

  // Ticks every second, so Live Call badges and Join buttons update automatically.
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const userId = localStorage.getItem("user_id");
    const storedName = localStorage.getItem("user_name");
    const token = localStorage.getItem("token");

    if (!userId || userId === "undefined" || userId === "null") {
      window.location.href = "/login";
      return;
    }

    const authHeaders: Record<string, string> = {};
    if (token && token !== "undefined" && token !== "null") {
      authHeaders["Authorization"] = `Bearer ${token}`;
    }

    if (storedName) {
      queueMicrotask(() => setUserName(storedName));
    } else {
      fetch(`/api/backend/users/${encodeURIComponent(userId)}/`, { headers: authHeaders })
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (data && data.first_name) {
            setUserName(data.first_name);
            localStorage.setItem("user_name", data.first_name);
          }
        })
        .catch(() => {});
    }

    const numericUserId = Number(userId);

    Promise.all([
      fetch(`/api/backend/bookings/?user=${encodeURIComponent(userId)}`, { headers: authHeaders })
        .then((res) => (res.ok ? res.json() : { results: [] }))
        .catch(() => ({ results: [] })),
      fetch("/api/backend/astrologers/", { headers: authHeaders })
        .then((res) => (res.ok ? res.json() : { results: [] }))
        .catch(() => ({ results: [] })),
    ])
      .then(async ([clientData, astrologersData]) => {
        const clientList: Booking[] = clientData?.results || (Array.isArray(clientData) ? clientData : []);
        setBookings(clientList);

        const astroList: Array<{ id: number; user_details?: { id?: number } }> =
          astrologersData?.results || (Array.isArray(astrologersData) ? astrologersData : []);
        const matchedAstro = astroList.find(
          (a) => Number(a?.user_details?.id) === numericUserId
        );

        if (matchedAstro?.id) {
          try {
            const astroRes = await fetch(
              `/api/backend/bookings/?astrologer=${encodeURIComponent(String(matchedAstro.id))}`,
              { headers: authHeaders }
            );
            if (astroRes.ok) {
              const astroBookingsData = await astroRes.json();
              const list: Booking[] =
                astroBookingsData?.results || (Array.isArray(astroBookingsData) ? astroBookingsData : []);
              setAstrologerBookings(list);
            }
          } catch {
            setAstrologerBookings([]);
          }
        }
      })
      .finally(() => setLoading(false));
  }, []);

  const handleLogout = () => {
    clearActiveCartOnLogout();
    localStorage.removeItem("token");
    localStorage.removeItem("user_id");
    localStorage.removeItem("user_name");
    localStorage.removeItem("user_email");
    window.dispatchEvent(new Event("auth-change"));
    window.location.href = "/";
  };

  const sourceList = activePortal === "client" ? bookings : astrologerBookings;

  const enriched = sourceList.map((booking) => {
    const win = getCallWindow(booking);
    const statusLower = String(booking.status ?? "").toLowerCase();
    const isClosed = CLOSED_STATUSES.has(statusLower);
    const isLive = !isClosed && win !== null && now >= win.opens && now < win.end;
    const isUpcoming = !isClosed && win !== null && now < win.opens;
    const isUpcomingOrLive = isLive || isUpcoming;
    return { booking, win, statusLower, isClosed, isLive, isUpcoming, isUpcomingOrLive };
  });

  // Sort Live calls first, then upcoming (soonest first), then completed (newest first)
  const sorted = [...enriched].sort((a, b) => {
    if (a.isLive !== b.isLive) return a.isLive ? -1 : 1;
    if (a.isUpcoming !== b.isUpcoming) return a.isUpcoming ? -1 : 1;
    if (a.isUpcoming && b.isUpcoming && a.win && b.win) {
      return a.win.start - b.win.start;
    }
    const aParsed = a.win?.start ?? Date.parse(a.booking.created_at || "");
    const bParsed = b.win?.start ?? Date.parse(b.booking.created_at || "");
    const aTime = Number.isFinite(aParsed) ? aParsed : 0;
    const bTime = Number.isFinite(bParsed) ? bParsed : 0;
    return bTime - aTime;
  });

  const upcomingAndLiveItems = sorted.filter((item) => item.isUpcomingOrLive);
  const completedItems = sorted.filter((item) => !item.isUpcomingOrLive);

  const displayedItems =
    activeFilter === "upcoming"
      ? upcomingAndLiveItems
      : activeFilter === "completed"
        ? completedItems
        : sorted;

  return (
    <div className="container section-padding" style={{ paddingTop: "130px", paddingBottom: "80px" }}>
      {/* Top Heading & Logout Row */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          flexWrap: "wrap",
          gap: "16px",
          marginBottom: "28px",
        }}
      >
        <div>
          <h1
            style={{
              fontSize: "clamp(28px, 6vw, 38px)",
              fontFamily: "var(--font-playfair)",
              color: "#222",
              marginBottom: "6px",
              lineHeight: 1.2,
            }}
          >
            {userName ? `${userName}'s Dashboard` : "My Dashboard"}
          </h1>
          <p style={{ color: "#666", fontSize: "14.5px", margin: 0 }}>
            Welcome back! View your scheduled consultations and spiritual services.
          </p>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="btn btn-outline"
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "8px",
            padding: "10px 20px",
            fontSize: "13px",
            letterSpacing: "0.8px",
            textTransform: "uppercase",
          }}
        >
          <LogOut size={15} /> LOGOUT
        </button>
      </div>

      {/* Portal Tabs Row */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "24px",
          borderBottom: "1px solid #e5e7eb",
          marginBottom: "28px",
          flexWrap: "wrap",
        }}
      >
        <button
          type="button"
          onClick={() => {
            setActivePortal("astrologer");
            setActiveFilter("all");
          }}
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "8px",
            padding: "12px 4px",
            background: "none",
            border: "none",
            borderBottom:
              activePortal === "astrologer" ? "2.5px solid #8ba145" : "2.5px solid transparent",
            color: activePortal === "astrologer" ? "#6d832e" : "#666",
            fontWeight: activePortal === "astrologer" ? 700 : 500,
            fontSize: "14px",
            cursor: "pointer",
            marginBottom: "-1px",
          }}
        >
          <Users size={16} />
          <span>Astrologer Portal</span>
          <span
            style={{
              backgroundColor: activePortal === "astrologer" ? "#8ba145" : "#e5e7eb",
              color: activePortal === "astrologer" ? "#fff" : "#555",
              borderRadius: "999px",
              padding: "1px 8px",
              fontSize: "11px",
              fontWeight: 700,
              minWidth: "22px",
              textAlign: "center",
            }}
          >
            {astrologerBookings.length}
          </span>
        </button>

        <button
          type="button"
          onClick={() => {
            setActivePortal("client");
            setActiveFilter("all");
          }}
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "8px",
            padding: "12px 4px",
            background: "none",
            border: "none",
            borderBottom:
              activePortal === "client" ? "2.5px solid #8ba145" : "2.5px solid transparent",
            color: activePortal === "client" ? "#6d832e" : "#666",
            fontWeight: activePortal === "client" ? 700 : 500,
            fontSize: "14px",
            cursor: "pointer",
            marginBottom: "-1px",
          }}
        >
          <User size={16} />
          <span>My Bookings (Client)</span>
          <span
            style={{
              backgroundColor: activePortal === "client" ? "#8ba145" : "#e5e7eb",
              color: activePortal === "client" ? "#fff" : "#555",
              borderRadius: "999px",
              padding: "1px 8px",
              fontSize: "11px",
              fontWeight: 700,
              minWidth: "22px",
              textAlign: "center",
            }}
          >
            {bookings.length}
          </span>
        </button>
      </div>

      {/* Main Consultations Card */}
      <div
        style={{
          background: "#fff",
          border: "1px solid #eaeaea",
          borderRadius: "16px",
          padding: "clamp(18px, 3vw, 28px)",
          boxShadow: "0 2px 14px rgba(0, 0, 0, 0.04)",
        }}
      >
        {/* Card Header: Title + Filters + Book New Button */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "16px",
            marginBottom: "24px",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
            <div
              style={{
                background: "#eef3dc",
                color: "#7b9137",
                width: "44px",
                height: "44px",
                borderRadius: "10px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
              }}
            >
              <CalendarIcon size={20} />
            </div>
            <div>
              <h2
                style={{
                  fontSize: "20px",
                  fontFamily: "var(--font-playfair)",
                  color: "#222",
                  margin: "0 0 2px 0",
                }}
              >
                Your Consultations
              </h2>
              <p style={{ color: "#777", fontSize: "13px", margin: 0 }}>
                {loading
                  ? "Loading consultations..."
                  : `Showing ${displayedItems.length} of ${sorted.length} consultations`}
              </p>
            </div>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              flexWrap: "wrap",
              gap: "12px",
            }}
          >
            {/* Filter Pills */}
            <div
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "4px",
                backgroundColor: "#f3f4f6",
                padding: "4px",
                borderRadius: "999px",
                flexWrap: "wrap",
              }}
            >
              {(
                [
                  { id: "all", label: `All (${sorted.length})` },
                  { id: "upcoming", label: `Upcoming & Live (${upcomingAndLiveItems.length})` },
                  { id: "completed", label: `Completed (${completedItems.length})` },
                ] as const
              ).map((pill) => {
                const isActive = activeFilter === pill.id;
                return (
                  <button
                    key={pill.id}
                    type="button"
                    onClick={() => setActiveFilter(pill.id)}
                    style={{
                      padding: "6px 14px",
                      borderRadius: "999px",
                      border: "none",
                      backgroundColor: isActive ? "#8ba145" : "transparent",
                      color: isActive ? "#fff" : "#555",
                      fontSize: "12.5px",
                      fontWeight: isActive ? 600 : 500,
                      cursor: "pointer",
                      whiteSpace: "nowrap",
                      transition: "all 0.15s ease",
                    }}
                  >
                    {pill.label}
                  </button>
                );
              })}
            </div>

            {/* Book New Consultation Button */}
            <Link
              href="/consultation"
              style={{
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                padding: "10px 18px",
                borderRadius: "6px",
                backgroundColor: "var(--primary-color)",
                color: "#fff",
                fontSize: "12px",
                fontWeight: 700,
                letterSpacing: "0.7px",
                textTransform: "uppercase",
                textDecoration: "none",
                whiteSpace: "nowrap",
              }}
            >
              + BOOK NEW CONSULTATION
            </Link>
          </div>
        </div>

        {/* Consultations List */}
        {loading ? (
          <p style={{ color: "#888", fontSize: "14px", textAlign: "center", padding: "36px 0" }}>
            Loading your consultations...
          </p>
        ) : displayedItems.length === 0 ? (
          <div
            style={{
              textAlign: "center",
              padding: "44px 16px",
              backgroundColor: "#fafafa",
              borderRadius: "12px",
              border: "1px dashed #e5e7eb",
            }}
          >
            <p style={{ color: "#666", fontSize: "15px", marginBottom: "14px" }}>
              {activePortal === "astrologer"
                ? "No client consultations assigned in your Astrologer Portal yet."
                : "No consultations found in this view."}
            </p>
            {activePortal === "client" && (
              <Link
                href="/consultation"
                style={{
                  color: "#c19b63",
                  fontWeight: 600,
                  fontSize: "14px",
                  textDecoration: "none",
                }}
              >
                Book a New Consultation →
              </Link>
            )}
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
            {displayedItems.map(({ booking, win, statusLower, isLive, isUpcoming }) => {
              const astrologerLabel = booking.astrologer_details?.name || "Astrologer";
              const clientFullName = [
                booking.user_details?.first_name || "",
                booking.user_details?.last_name || "",
              ]
                .join(" ")
                .trim();
              const cardTitle =
                activePortal === "astrologer"
                  ? `Client: ${clientFullName || "Customer"}`
                  : `Astrologer: ${astrologerLabel}`;
              const topicName = booking.topic_details?.name || "";
              const dateTimeLabel = win
                ? `${dateFormat.format(win.start)} at ${timeFormat.format(win.start).toLowerCase()}`
                : booking.time_slot_details?.date || "";

              return (
                <div
                  key={booking.id}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    flexWrap: "wrap",
                    gap: "16px",
                    padding: "20px 24px",
                    backgroundColor: isLive ? "#f6faea" : "#fafafa",
                    borderRadius: "12px",
                    border: isLive ? "1px solid #8ba145" : "1px solid #e5e7eb",
                  }}
                >
                  <div style={{ flex: "1 1 320px", minWidth: 0 }}>
                    {/* Row 1: Title + Status Pill + Reference */}
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        flexWrap: "wrap",
                        gap: "10px",
                        marginBottom: "8px",
                      }}
                    >
                      <span style={{ fontWeight: 700, color: "#222", fontSize: "16px" }}>
                        {cardTitle}
                      </span>

                      {isLive ? (
                        <span
                          style={{
                            display: "inline-flex",
                            alignItems: "center",
                            gap: "5px",
                            backgroundColor: "#dcfce7",
                            color: "#15803d",
                            padding: "2px 10px",
                            borderRadius: "999px",
                            fontSize: "12px",
                            fontWeight: 600,
                          }}
                        >
                          <span
                            style={{
                              width: "7px",
                              height: "7px",
                              borderRadius: "50%",
                              backgroundColor: "#16a34a",
                              display: "inline-block",
                            }}
                          />
                          Live Call Now
                        </span>
                      ) : isUpcoming ? (
                        <span
                          style={{
                            backgroundColor: "#fef3c7",
                            color: "#b45309",
                            padding: "2px 10px",
                            borderRadius: "999px",
                            fontSize: "12px",
                            fontWeight: 600,
                          }}
                        >
                          Upcoming
                        </span>
                      ) : (
                        <span
                          style={{
                            backgroundColor: "#e5e7eb",
                            color: "#555",
                            padding: "2px 10px",
                            borderRadius: "999px",
                            fontSize: "12px",
                            fontWeight: 600,
                            textTransform: "capitalize",
                          }}
                        >
                          {statusLower === "cancelled" || statusLower === "canceled"
                            ? "Cancelled"
                            : "Completed"}
                        </span>
                      )}

                      {booking.booking_reference && (
                        <span style={{ fontSize: "12px", color: "#888" }}>
                          Ref: {booking.booking_reference}
                        </span>
                      )}
                    </div>

                    {/* Row 2: Date/Time • Duration • Amount • Topic */}
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        flexWrap: "wrap",
                        gap: "8px",
                        color: "#555",
                        fontSize: "13.5px",
                      }}
                    >
                      {dateTimeLabel && (
                        <span style={{ display: "inline-flex", alignItems: "center", gap: "5px" }}>
                          <Clock size={13} color="#777" />
                          {dateTimeLabel}
                        </span>
                      )}
                      <span style={{ color: "#bbb" }}>•</span>
                      <span>{booking.duration_minutes || 20} Mins</span>
                      <span style={{ color: "#bbb" }}>•</span>
                      <span style={{ fontWeight: 700, color: "#222" }}>
                        ₹{formatAmount(booking.amount)}
                      </span>
                      {topicName && (
                        <>
                          <span style={{ color: "#bbb" }}>•</span>
                          <span style={{ color: "#9a7b4f", fontWeight: 500 }}>{topicName}</span>
                        </>
                      )}
                    </div>

                    {/* Row 3: Notes */}
                    {booking.notes && (
                      <p
                        style={{
                          color: "#777",
                          fontSize: "12.5px",
                          fontStyle: "italic",
                          margin: "8px 0 0 0",
                        }}
                      >
                        Notes: {booking.notes}
                      </p>
                    )}

                    {/* Countdown note for upcoming calls */}
                    {isUpcoming && win && (
                      <p style={{ color: "#9a7b4f", fontSize: "12px", margin: "6px 0 0 0" }}>
                        Join opens at {timeFormat.format(win.opens).toLowerCase()}
                        {win.opens - now < 60 * 60 * 1000 && ` · in ${formatCountdown(win.opens - now)}`}
                      </p>
                    )}
                  </div>

                  {/* Right Side: Join Call CTA */}
                  {isLive && (
                    <Link href={`/call/${booking.id}`} style={{ textDecoration: "none" }}>
                      <button
                        type="button"
                        style={{
                          background: "#8ba145",
                          color: "#fff",
                          border: "none",
                          padding: "12px 22px",
                          borderRadius: "8px",
                          fontSize: "14px",
                          fontWeight: 600,
                          cursor: "pointer",
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "8px",
                          whiteSpace: "nowrap",
                        }}
                      >
                        <Video size={16} />
                        {activePortal === "astrologer"
                          ? "Join Call with Client"
                          : "Join Call with Astrologer"}
                      </button>
                    </Link>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
