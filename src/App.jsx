import { useState, useEffect, useMemo, useRef } from "react";

const GENRE_TREE = {
  "hip-hop": { label: "Hip-Hop", subs: ["conscious", "experimental", "underground", "abstract", "boom-bap", "jazz-rap", "political", "art-rap"] },
  "rock": { label: "Rock", subs: ["indie", "garage", "noise", "post-punk", "shoegaze", "lo-fi", "math-rock", "psych", "alt", "punk", "emo"] },
  "country-folk": { label: "Country / Folk", subs: ["americana", "outlaw", "folk", "singer-songwriter", "alt-country", "bluegrass", "traditional", "neo-folk"] },
  "blues-soul": { label: "Blues / Soul / Jazz", subs: ["blues", "soul", "jazz", "r-and-b", "funk", "free-jazz", "gospel"] },
  "electronic": { label: "Electronic / Other", subs: ["electronic", "ambient", "drone", "world", "classical"] },
};

const VENUES = [
  { name: "Cat's Cradle", city: "Carrboro", region: "triangle" },
  { name: "The Ritz", city: "Raleigh", region: "triangle" },
  { name: "Motorco Music Hall", city: "Durham", region: "triangle" },
  { name: "The Pour House", city: "Raleigh", region: "triangle" },
  { name: "Local 506", city: "Chapel Hill", region: "triangle" },
  { name: "Haw River Ballroom", city: "Saxapahaw", region: "triangle" },
  { name: "Carolina Theatre", city: "Durham", region: "triangle" },
  { name: "The Fillmore", city: "Charlotte", region: "charlotte" },
  { name: "Neighborhood Theatre", city: "Charlotte", region: "charlotte" },
  { name: "The Evening Muse", city: "Charlotte", region: "charlotte" },
  { name: "Amos' Southend", city: "Charlotte", region: "charlotte" },
  { name: "Cone Denim Center", city: "Greensboro", region: "greensboro" },
  { name: "The Blind Tiger", city: "Greensboro", region: "greensboro" },
  { name: "Hangar 1819", city: "Greensboro", region: "greensboro" },
  { name: "The Orange Peel", city: "Asheville", region: "asheville" },
  { name: "Salvage Station", city: "Asheville", region: "asheville" },
  { name: "The Grey Eagle", city: "Asheville", region: "asheville" },
  { name: "Rabbit Rabbit", city: "Asheville", region: "asheville" },
  { name: "Asheville Music Hall", city: "Asheville", region: "asheville" },
];

const DEFAULT_ARTISTS = [
  { name: "Billy Woods", genres: ["conscious", "experimental", "abstract", "underground", "art-rap"], weight: 95 },
  { name: "MJ Lenderman", genres: ["indie", "alt-country", "lo-fi", "garage"], weight: 92 },
  { name: "Townes Van Zandt", genres: ["folk", "singer-songwriter", "outlaw", "traditional"], weight: 90 },
  { name: "Wednesday", genres: ["indie", "noise", "shoegaze", "alt-country"], weight: 85 },
  { name: "Armand Hammer", genres: ["experimental", "underground", "conscious", "abstract", "art-rap"], weight: 88 },
  { name: "Jason Isbell", genres: ["americana", "singer-songwriter", "alt-country", "folk"], weight: 80 },
  { name: "Tyler Childers", genres: ["outlaw", "americana", "folk", "bluegrass", "traditional"], weight: 82 },
  { name: "Black Midi", genres: ["noise", "math-rock", "experimental", "post-punk"], weight: 75 },
  { name: "Adrianne Lenker", genres: ["folk", "indie", "singer-songwriter", "neo-folk"], weight: 84 },
  { name: "Ka", genres: ["conscious", "underground", "abstract", "boom-bap"], weight: 78 },
  { name: "Waxahatchee", genres: ["indie", "americana", "singer-songwriter", "alt-country"], weight: 80 },
  { name: "Sturgill Simpson", genres: ["outlaw", "americana", "psych", "folk"], weight: 76 },
  { name: "Nick Drake", genres: ["folk", "singer-songwriter", "ambient"], weight: 74 },
  { name: "Mdou Moctar", genres: ["blues", "world", "psych", "noise"], weight: 72 },
];

const ACTS_DB = [
  { name: "Quelle Chris", genres: ["conscious", "experimental", "jazz-rap", "abstract"], similar: ["Billy Woods", "Armand Hammer"], openers: ["Pink Siifu", "AKAI SOLO"] },
  { name: "JPEGMAFIA", genres: ["experimental", "noise", "art-rap", "punk"], similar: ["Billy Woods", "Black Midi"], openers: ["Danny Brown"] },
  { name: "Moor Mother", genres: ["experimental", "free-jazz", "conscious", "noise"], similar: ["Billy Woods", "Armand Hammer"], openers: ["Irreversible Entanglements"] },
  { name: "Horsegirl", genres: ["indie", "noise", "post-punk", "lo-fi"], similar: ["Wednesday", "Black Midi"], openers: ["Dummy", "Lifeguard"] },
  { name: "Ratboys", genres: ["indie", "alt-country", "emo"], similar: ["MJ Lenderman", "Wednesday"], openers: ["Slow Pulp"] },
  { name: "Hurray for the Riff Raff", genres: ["folk", "americana", "singer-songwriter"], similar: ["Waxahatchee", "Adrianne Lenker"], openers: ["Twain"] },
  { name: "Colter Wall", genres: ["outlaw", "folk", "traditional", "americana"], similar: ["Tyler Childers", "Townes Van Zandt"], openers: ["Vincent Neil Emerson"] },
  { name: "Sierra Ferrell", genres: ["americana", "folk", "outlaw", "bluegrass"], similar: ["Tyler Childers", "Sturgill Simpson"], openers: ["Willi Carlisle"] },
  { name: "Hiss Golden Messenger", genres: ["folk", "americana", "singer-songwriter", "soul"], similar: ["Jason Isbell", "Nick Drake"], openers: ["Tift Merritt"] },
  { name: "S.G. Goodman", genres: ["indie", "americana", "singer-songwriter", "alt-country"], similar: ["Waxahatchee", "Jason Isbell"], openers: ["Erin Rae"] },
  { name: "Mannequin Pussy", genres: ["noise", "post-punk", "indie", "punk"], similar: ["Wednesday", "Black Midi"], openers: ["Pinkshift"] },
  { name: "Chat Pile", genres: ["noise", "post-punk", "punk"], similar: ["Black Midi"], openers: ["Portrayal of Guilt"] },
  { name: "Dehd", genres: ["indie", "garage", "post-punk"], similar: ["Wednesday"], openers: ["Nourished by Time"] },
  { name: "Yasmin Williams", genres: ["folk", "ambient", "world"], similar: ["Nick Drake", "Adrianne Lenker"], openers: [] },
  { name: "Conway the Machine", genres: ["underground", "boom-bap", "conscious"], similar: ["Billy Woods", "Ka"], openers: ["Jae Skeese"] },
  { name: "The War on Drugs", genres: ["indie", "americana", "psych"], similar: ["Jason Isbell", "MJ Lenderman"], openers: ["Circuit des Yeux"] },
  { name: "Big Thief", genres: ["indie", "folk", "singer-songwriter", "alt"], similar: ["Adrianne Lenker", "Wednesday"], openers: ["Buck Meek", "Palehound"] },
  { name: "Charley Crockett", genres: ["outlaw", "blues", "americana", "soul"], similar: ["Tyler Childers", "Sturgill Simpson"], openers: ["Whitey Morgan"] },
  { name: "Open Mike Eagle", genres: ["conscious", "experimental", "art-rap", "abstract"], similar: ["Billy Woods", "Quelle Chris"], openers: ["Video Dave"] },
  { name: "Geese", genres: ["indie", "post-punk", "noise", "math-rock"], similar: ["Black Midi", "Wednesday"], openers: ["MODEL/ACTRIZ"] },
  { name: "Bartees Strange", genres: ["indie", "post-punk", "shoegaze", "emo"], similar: ["Wednesday", "Big Thief"], openers: ["Illuminati Hotties"] },
  { name: "Bonny Light Horseman", genres: ["folk", "americana", "singer-songwriter", "neo-folk"], similar: ["Adrianne Lenker", "Nick Drake"], openers: ["Fruit Bats"] },
  { name: "Fontaines D.C.", genres: ["post-punk", "indie", "punk"], similar: ["Black Midi", "Mannequin Pussy"], openers: ["Shame"] },
  { name: "redveil", genres: ["conscious", "experimental", "underground", "jazz-rap"], similar: ["Billy Woods", "Ka"], openers: ["Amindi"] },
  { name: "Indigo De Souza", genres: ["indie", "lo-fi", "singer-songwriter", "emo"], similar: ["Wednesday", "Waxahatchee"], openers: ["Babehoven"] },
  { name: "Turnpike Troubadours", genres: ["americana", "outlaw", "traditional", "folk"], similar: ["Jason Isbell", "Tyler Childers"], openers: ["American Aquarium"] },
  { name: "Japanese Breakfast", genres: ["indie", "shoegaze", "electronic", "psych"], similar: ["Big Thief", "Dehd"], openers: ["Luna Li"] },
  { name: "Marcus King", genres: ["blues", "americana", "soul", "funk"], similar: ["Jason Isbell", "Charley Crockett"], openers: ["Christone Kingfish Ingram"] },
  { name: "Noname", genres: ["conscious", "jazz-rap", "political"], similar: ["Billy Woods", "Open Mike Eagle"], openers: ["Saba"] },
  { name: "Jeff Tweedy", genres: ["indie", "alt-country", "folk", "singer-songwriter"], similar: ["Jason Isbell", "MJ Lenderman"], openers: ["Spencer Tweedy"] },
  { name: "Earl Sweatshirt", genres: ["abstract", "experimental", "underground", "art-rap"], similar: ["Billy Woods", "Ka"], openers: ["Navy Blue"] },
  { name: "Pinegrove", genres: ["indie", "alt-country", "emo", "singer-songwriter"], similar: ["MJ Lenderman", "Waxahatchee"], openers: ["Ohmme"] },
  { name: "Snail Mail", genres: ["indie", "lo-fi", "shoegaze", "emo"], similar: ["Wednesday", "Indigo De Souza"], openers: ["Hovvdy"] },
  { name: "Zach Bryan", genres: ["americana", "folk", "singer-songwriter", "outlaw"], similar: ["Tyler Childers", "Jason Isbell"], openers: ["Charles Wesley Godwin"] },
];

const SAMPLE_SETLISTS = {
  "Billy Woods": ["Houdini", "Asylum", "FaceTime", "Remorseless", "Crawl Space", "Heavy Water", "Smith + Cross", "Hangman", "Rapper Weed"],
  "MJ Lenderman": ["Rudolph", "She's Leaving You", "Wristwatch", "Manning Fireworks", "Knockin", "On My Knees", "Bark at the Moon"],
  "Colter Wall": ["Sleeping on the Blacktop", "Kate McCannon", "The Devil Wears a Suit and Tie", "Thirteen Silver Dollars", "Big Iron"],
  "Wednesday": ["Bull Believer", "Quarry", "Bath County", "Turkey Buzzards", "Hot Rotten Grass Smell", "Chosen to Deserve"],
};

function generateConcerts(artists) {
  const allActs = [
    ...artists.map(a => ({ ...a, similar: [], openers: [], isLibrary: true })),
    ...ACTS_DB.map(a => ({ ...a, isLibrary: false })),
  ];
  const concerts = [];
  const today = new Date();
  for (let i = 0; i < 65; i++) {
    const act = allActs[Math.floor(Math.random() * allActs.length)];
    const venue = VENUES[Math.floor(Math.random() * VENUES.length)];
    const daysOut = i < 12 ? -(Math.floor(Math.random() * 60) + 1) : Math.floor(Math.random() * 90) + 1;
    const date = new Date(today); date.setDate(date.getDate() + daysOut);
    const price = Math.floor(Math.random() * 55) + 15;
    const oso = Math.floor(Math.random() * 60) - 40;
    const onSaleDate = new Date(today); onSaleDate.setDate(onSaleDate.getDate() + oso);
    const isOnSale = onSaleDate <= today;
    const isSoldOut = isOnSale && Math.random() < 0.1;
    const openers = act.openers && act.openers.length > 0
      ? act.openers.slice(0, Math.floor(Math.random() * act.openers.length) + 1)
      : Math.random() > 0.65 ? ["Local Opener TBA"] : [];
    const isPast = daysOut < 0;
    concerts.push({
      id: `c-${i}`, artist: act.name, genres: act.genres || [], similar: act.similar || [],
      isLibrary: act.isLibrary || false, openers, venue: venue.name, city: venue.city,
      region: venue.region, date: date.toISOString(), price,
      onSaleDate: onSaleDate.toISOString(), isOnSale: isPast ? true : isOnSale,
      isSoldOut: isPast ? false : isSoldOut, isPast,
    });
  }
  return concerts.sort((a, b) => new Date(a.date) - new Date(b.date));
}

function calcScore(concert, artists, venueRatings = {}) {
  const gw = {};
  artists.forEach(a => { a.genres.forEach(g => { gw[g] = Math.max(gw[g] || 0, a.weight); }); });
  const direct = artists.find(a => a.name.toLowerCase() === concert.artist.toLowerCase());
  let base = 0;
  if (direct) {
    base = Math.min(100, direct.weight + 5);
  } else {
    const simBonus = (concert.similar || []).filter(s => artists.some(a => a.name.toLowerCase() === s.toLowerCase())).length * 14;
    const gs = concert.genres.map(g => gw[g] || 0).filter(v => v > 0);
    if (gs.length === 0 && simBonus === 0) return 5;
    const avg = gs.length > 0 ? gs.reduce((a, b) => a + b, 0) / gs.length : 0;
    const mx = Math.max(...gs, 0);
    const breadth = gs.length / Math.max(concert.genres.length, 1);
    base = Math.round(avg * 0.3 + mx * 0.25 + simBonus + breadth * 15);
  }
  // Venue boost: loved venues (8+) get a small bump, max +5
  const vr = venueRatings[concert.venue];
  const venueBoost = vr && vr >= 8 ? Math.round((vr - 7) * 1.7) : 0;
  return Math.min(100, Math.max(5, base + venueBoost));
}

function tier(score) {
  if (score >= 85) return { label: "MUST SEE", color: "#ff2d55", bg: "rgba(255,45,85,0.10)" };
  if (score >= 70) return { label: "STRONG MATCH", color: "#ff9500", bg: "rgba(255,149,0,0.08)" };
  if (score >= 50) return { label: "WORTH IT", color: "#30d158", bg: "rgba(48,209,88,0.07)" };
  return { label: "ON YOUR RADAR", color: "#64748b", bg: "rgba(100,116,139,0.05)" };
}

function ratingLabel(r) {
  if (r >= 10) return "All-timer";
  if (r >= 9) return "Life-changing";
  if (r >= 8) return "Incredible";
  if (r >= 7) return "Great show";
  if (r >= 6) return "Really good";
  if (r >= 5) return "Solid";
  if (r >= 4) return "Decent";
  if (r >= 3) return "Meh";
  if (r >= 2) return "Disappointing";
  return "Bad";
}

function ratingColor(r) {
  if (r >= 8) return "#fbbf24";
  if (r >= 6) return "#30d158";
  if (r >= 4) return "#94a3b8";
  return "#64748b";
}

const F = "'JetBrains Mono', monospace";
const D = "'Outfit', sans-serif";
const B = "'IBM Plex Sans', sans-serif";
const GREEN = "#22c55e";
const GREEN_BG = "rgba(34,197,94,0.10)";
const GREEN_BORDER = "rgba(34,197,94,0.35)";

// ─── SLIDER RATING 1-10 ───
function SliderRating({ value, onChange, label }) {
  const rc = ratingColor(value);
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 10, width: "100%" }}>
      {label && <span style={{ fontSize: 11, color: "#64748b", fontFamily: F, whiteSpace: "nowrap", minWidth: 60 }}>{label}</span>}
      <input type="range" min={1} max={10} step={1} value={value || 5}
        onChange={e => onChange(Number(e.target.value))}
        style={{ flex: 1, accentColor: rc, height: 6 }} />
      <div style={{ display: "flex", alignItems: "center", gap: 6, minWidth: 90 }}>
        <span style={{ fontSize: 18, fontWeight: 800, color: rc, fontFamily: D, minWidth: 24, textAlign: "right" }}>{value || "-"}</span>
        <span style={{ fontSize: 10, color: rc, fontFamily: F, whiteSpace: "nowrap" }}>{value ? ratingLabel(value) : ""}</span>
      </div>
    </div>
  );
}

// ─── PHOTO GALLERY ───
function PhotoGallery({ photos, onAddPhoto, onRemovePhoto }) {
  const fileRef = useRef(null);

  const handleFiles = (e) => {
    const files = Array.from(e.target.files || []);
    files.forEach(file => {
      if (file.type.startsWith("image/")) {
        const reader = new FileReader();
        reader.onload = (ev) => {
          onAddPhoto({ id: Date.now() + Math.random(), src: ev.target.result, name: file.name });
        };
        reader.readAsDataURL(file);
      }
    });
    e.target.value = "";
  };

  return (
    <div>
      <div style={{ fontSize: 10, color: "#475569", fontFamily: F, marginBottom: 6 }}>PHOTOS:</div>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "flex-start" }}>
        {photos.map(p => (
          <div key={p.id} style={{ position: "relative", width: 80, height: 80, borderRadius: 8, overflow: "hidden", border: "1px solid #1e293b" }}>
            <img src={p.src} alt={p.name} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            <button onClick={() => onRemovePhoto(p.id)} style={{
              position: "absolute", top: 2, right: 2, width: 18, height: 18,
              background: "rgba(0,0,0,0.7)", border: "none", borderRadius: "50%",
              color: "#fff", fontSize: 11, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center",
              lineHeight: 1, padding: 0,
            }}>&times;</button>
          </div>
        ))}
        <button onClick={() => fileRef.current?.click()} style={{
          width: 80, height: 80, borderRadius: 8, border: "1px dashed #334155",
          background: "rgba(255,255,255,0.02)", color: "#64748b", fontSize: 24,
          cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center",
          transition: "all 0.15s",
        }}
        onMouseEnter={e => { e.currentTarget.style.borderColor = "#ff2d55"; e.currentTarget.style.color = "#ff2d55"; }}
        onMouseLeave={e => { e.currentTarget.style.borderColor = "#334155"; e.currentTarget.style.color = "#64748b"; }}>
          +
        </button>
        <input ref={fileRef} type="file" accept="image/*" multiple onChange={handleFiles} style={{ display: "none" }} />
      </div>
    </div>
  );
}

// ─── INTEREST METER ───
function Meter({ score }) {
  const { label, color } = tier(score);
  const [w, setW] = useState(0);
  useEffect(() => { const t = setTimeout(() => setW(score), 80); return () => clearTimeout(t); }, [score]);
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
      <div style={{ flex: 1, height: 7, background: "rgba(255,255,255,0.05)", borderRadius: 4, overflow: "hidden" }}>
        <div style={{ height: "100%", width: `${w}%`, background: `linear-gradient(90deg, ${color}88, ${color})`, borderRadius: 4, transition: "width 0.7s cubic-bezier(0.16,1,0.3,1)", boxShadow: `0 0 10px ${color}44` }} />
      </div>
      <span style={{ fontSize: 10, fontWeight: 700, color, whiteSpace: "nowrap", fontFamily: F, letterSpacing: "0.06em" }}>{score} - {label}</span>
    </div>
  );
}

// ─── CONCERT CARD ───
function ConcertCard({ c, score, onSave, saved, purchased, onPurchase, venueRating }) {
  const { color, bg } = tier(score);
  const d = new Date(c.date);
  const mo = d.toLocaleDateString("en-US", { month: "short" }).toUpperCase();
  const day = d.getDate();
  const dow = d.toLocaleDateString("en-US", { weekday: "short" });
  const isPurch = purchased.has(c.id);
  const cardBg = isPurch ? GREEN_BG : bg;
  const cardBorder = isPurch ? GREEN_BORDER : `${color}18`;
  const cardLeftBorder = isPurch ? `3px solid ${GREEN}` : `1px solid ${color}18`;
  const hoverShadow = isPurch ? "rgba(34,197,94,0.2)" : `${color}22`;
  const [shared, setShared] = useState(false);

  const handleShare = () => {
    const dateStr = d.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });
    const text = isPurch
      ? `I'm going to see ${c.artist} at ${c.venue} in ${c.city} on ${dateStr}!${c.openers.length ? ` w/ ${c.openers.join(", ")}` : ""} Who's coming?\n\n#setlist #livemusic`
      : `${c.artist} at ${c.venue} — ${score}% match on SETLIST. ${dateStr}.\n\n#setlist #livemusic`;
    if (navigator.share) {
      navigator.share({ title: `${c.artist} at ${c.venue}`, text }).catch(() => {});
    } else {
      navigator.clipboard.writeText(text).then(() => { setShared(true); setTimeout(() => setShared(false), 2000); });
    }
  };

  return (
    <div style={{
      background: cardBg, border: `1px solid ${cardBorder}`,
      borderRadius: 12, padding: "14px 18px", display: "flex", gap: 14, alignItems: "flex-start",
      transition: "all 0.2s ease", borderLeft: cardLeftBorder,
    }}
    onMouseEnter={e => { e.currentTarget.style.boxShadow = `0 4px 20px ${hoverShadow}`; e.currentTarget.style.transform = "translateY(-1px)"; }}
    onMouseLeave={e => { e.currentTarget.style.boxShadow = "none"; e.currentTarget.style.transform = "none"; }}>
      <div style={{ minWidth: 48, textAlign: "center", paddingTop: 2 }}>
        <div style={{ fontSize: 10, fontWeight: 600, color: "#94a3b8", letterSpacing: "0.08em", fontFamily: F }}>{mo}</div>
        <div style={{ fontSize: 24, fontWeight: 800, color: isPurch ? GREEN : "#e2e8f0", lineHeight: 1, fontFamily: D }}>{day}</div>
        <div style={{ fontSize: 10, color: "#64748b", fontFamily: F }}>{dow}</div>
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 3, flexWrap: "wrap" }}>
          <span style={{ fontSize: 16, fontWeight: 700, color: isPurch ? "#dcfce7" : "#f1f5f9", fontFamily: D }}>{c.artist}</span>
          {c.isLibrary && <span style={{ fontSize: 9, fontWeight: 700, color: isPurch ? GREEN : color, background: isPurch ? "rgba(34,197,94,0.15)" : `${color}18`, padding: "1px 6px", borderRadius: 3, fontFamily: F, letterSpacing: "0.05em" }}>IN LIBRARY</span>}
          {isPurch && <span style={{ fontSize: 9, fontWeight: 700, color: GREEN, background: "rgba(34,197,94,0.18)", padding: "1px 6px", borderRadius: 3, fontFamily: F, letterSpacing: "0.05em" }}>HAVE TICKETS</span>}
        </div>
        {c.openers.length > 0 && <div style={{ fontSize: 12, color: "#94a3b8", marginBottom: 4, fontFamily: B }}>w/ {c.openers.join(", ")}</div>}
        <div style={{ fontSize: 12, color: "#94a3b8", marginBottom: 5, fontFamily: B }}>
          {c.venue}
          {venueRating > 0 && <span style={{ fontSize: 9, fontWeight: 700, color: ratingColor(venueRating), background: `${ratingColor(venueRating)}15`, padding: "1px 5px", borderRadius: 3, fontFamily: F, marginLeft: 4 }}>{venueRating}/10</span>}
          {" "}&middot; {c.city} <span style={{ color: "#475569" }}>&middot; ${c.price}</span>
        </div>
        <div style={{ marginBottom: 6, display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
          {isPurch ? (
            <><span style={{ fontSize: 10, fontWeight: 700, color: GREEN, background: "rgba(34,197,94,0.15)", padding: "3px 8px", borderRadius: 4, fontFamily: F }}>TICKET PURCHASED</span>
            <button onClick={() => onPurchase(c.id)} style={{ fontSize: 10, color: "#64748b", background: "none", border: "none", cursor: "pointer", fontFamily: F, textDecoration: "underline" }}>undo</button></>
          ) : c.isSoldOut ? (
            <span style={{ fontSize: 10, fontWeight: 700, color: "#ef4444", background: "rgba(239,68,68,0.12)", padding: "3px 8px", borderRadius: 4, fontFamily: F }}>SOLD OUT</span>
          ) : c.isOnSale ? (
            <><a href={`https://www.ticketmaster.com/search?q=${encodeURIComponent(c.artist + " " + c.city)}`} target="_blank" rel="noopener noreferrer"
              style={{ fontSize: 10, fontWeight: 700, color: "#30d158", background: "rgba(48,209,88,0.10)", padding: "3px 9px", borderRadius: 4, fontFamily: F, textDecoration: "none", border: "1px solid rgba(48,209,88,0.2)", cursor: "pointer" }}>GET TICKETS</a>
            <button onClick={() => onPurchase(c.id)} style={{ fontSize: 10, fontWeight: 600, color: "#818cf8", background: "rgba(99,102,241,0.08)", padding: "3px 9px", borderRadius: 4, border: "1px solid rgba(99,102,241,0.2)", cursor: "pointer", fontFamily: F }}>Mark Purchased</button></>
          ) : (
            <span style={{ fontSize: 10, fontWeight: 600, color: "#f59e0b", background: "rgba(245,158,11,0.10)", padding: "3px 8px", borderRadius: 4, fontFamily: F }}>ON SALE {new Date(c.onSaleDate).toLocaleDateString("en-US", { month: "short", day: "numeric" }).toUpperCase()}</span>
          )}
        </div>
        <div style={{ display: "flex", gap: 3, flexWrap: "wrap", marginBottom: 7 }}>
          {c.genres.slice(0, 4).map(g => <span key={g} style={{ fontSize: 9, color: "#64748b", background: "rgba(255,255,255,0.04)", padding: "1px 6px", borderRadius: 3, fontFamily: F }}>{g}</span>)}
        </div>
        <Meter score={score} />
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 4, marginTop: 2 }}>
        <button onClick={() => onSave(c.id)} style={{
          background: saved ? `${color}18` : "transparent", border: `1px solid ${saved ? color : "#334155"}`,
          borderRadius: 8, padding: "6px 8px", cursor: "pointer", color: saved ? color : "#64748b", fontSize: 15, transition: "all 0.15s ease",
        }}>{saved ? "\u2605" : "\u2606"}</button>
        <button onClick={handleShare} style={{
          background: shared ? "rgba(129,140,248,0.12)" : "transparent", border: `1px solid ${shared ? "#818cf8" : "#334155"}`,
          borderRadius: 8, padding: "6px 8px", cursor: "pointer", color: shared ? "#818cf8" : "#64748b", fontSize: 11, transition: "all 0.15s ease",
          fontFamily: F,
        }}>{shared ? "\u2713" : "\u2191"}</button>
      </div>
    </div>
  );
}

// ─── WENT CARD ───
function WentCard({ c, review, onUpdateReview, venueRatings, onUpdateVenueRating }) {
  const d = new Date(c.date);
  const dateStr = d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  const rating = review?.rating || 0;
  const openerRatings = review?.openerRatings || {};
  const setlistText = review?.setlist || "";
  const notes = review?.notes || "";
  const photos = review?.photos || [];
  const [expanded, setExpanded] = useState(false);
  const [editingSetlist, setEditingSetlist] = useState(false);
  const sampleSetlist = SAMPLE_SETLISTS[c.artist];
  const hasSetlist = setlistText.trim().length > 0;

  const update = (patch) => onUpdateReview(c.id, { ...review, ...patch });

  return (
    <div style={{
      background: rating >= 8 ? "rgba(251,191,36,0.06)" : "rgba(255,255,255,0.02)",
      border: `1px solid ${rating >= 8 ? "rgba(251,191,36,0.2)" : "#1e293b"}`,
      borderRadius: 12, padding: "16px 18px", transition: "all 0.2s ease",
    }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 3, flexWrap: "wrap" }}>
        <span style={{ fontSize: 16, fontWeight: 700, color: "#f1f5f9", fontFamily: D }}>{c.artist}</span>
        {rating > 0 && <span style={{ fontSize: 11, fontWeight: 800, color: ratingColor(rating), background: `${ratingColor(rating)}18`, padding: "2px 8px", borderRadius: 4, fontFamily: D }}>{rating}/10</span>}
      </div>
      {c.openers.length > 0 && <div style={{ fontSize: 12, color: "#94a3b8", marginBottom: 3, fontFamily: B }}>w/ {c.openers.join(", ")}</div>}
      <div style={{ fontSize: 12, color: "#64748b", marginBottom: 10, fontFamily: B }}>{c.venue} &middot; {c.city} &middot; {dateStr}</div>

      {/* Headliner rating */}
      <div style={{ marginBottom: 8 }}>
        <div style={{ fontSize: 10, color: "#475569", fontFamily: F, marginBottom: 6 }}>HEADLINER:</div>
        <SliderRating value={rating} onChange={r => update({ rating: r })} />
      </div>

      {/* Opener ratings */}
      {c.openers.length > 0 && c.openers[0] !== "Local Opener TBA" && (
        <div style={{ marginBottom: 10 }}>
          <div style={{ fontSize: 10, color: "#475569", fontFamily: F, marginBottom: 6 }}>OPENERS:</div>
          {c.openers.map(op => (
            <div key={op} style={{ marginBottom: 4 }}>
              <SliderRating
                value={openerRatings[op] || 0}
                onChange={r => update({ openerRatings: { ...openerRatings, [op]: r } })}
                label={op.length > 12 ? op.slice(0, 12) + ".." : op}
              />
            </div>
          ))}
        </div>
      )}

      {/* Venue rating */}
      <div style={{ marginBottom: 10 }}>
        <div style={{ fontSize: 10, color: "#475569", fontFamily: F, marginBottom: 6 }}>VENUE — {c.venue}:</div>
        <SliderRating value={venueRatings[c.venue] || 0} onChange={r => onUpdateVenueRating(c.venue, r)} />
      </div>

      {rating > 0 && <div style={{ fontSize: 10, color: "#64748b", fontFamily: F, marginBottom: 10, fontStyle: "italic" }}>Taste profile updated based on your ratings</div>}

      <button onClick={() => setExpanded(!expanded)} style={{
        background: "rgba(255,255,255,0.03)", border: "1px solid #1e293b", borderRadius: 6,
        padding: "6px 12px", color: "#94a3b8", fontSize: 11, cursor: "pointer", fontFamily: B,
        width: "100%", textAlign: "left",
      }}>
        {expanded ? "\u25BC" : "\u25B6"} Details {hasSetlist ? `(${setlistText.split("\n").filter(s=>s.trim()).length} songs)` : ""} {photos.length > 0 ? `\u00B7 ${photos.length} photo${photos.length > 1 ? "s" : ""}` : ""}
      </button>

      {expanded && (
        <div style={{ marginTop: 10, padding: 14, background: "rgba(0,0,0,0.2)", borderRadius: 8, border: "1px solid #1e293b" }}>
          {/* Photos */}
          <div style={{ marginBottom: 14 }}>
            <PhotoGallery
              photos={photos}
              onAddPhoto={p => update({ photos: [...photos, p] })}
              onRemovePhoto={id => update({ photos: photos.filter(x => x.id !== id) })}
            />
          </div>

          {/* Setlist */}
          {!editingSetlist && sampleSetlist && !hasSetlist && (
            <div style={{ marginBottom: 12 }}>
              <div style={{ fontSize: 10, color: "#475569", fontFamily: F, marginBottom: 6 }}>SETLIST (from setlist.fm):</div>
              {sampleSetlist.map((song, i) => (
                <div key={i} style={{ fontSize: 12, color: "#e2e8f0", fontFamily: B, padding: "3px 0", borderBottom: "1px solid rgba(255,255,255,0.03)" }}>
                  <span style={{ color: "#475569", fontFamily: F, fontSize: 10, marginRight: 8 }}>{i+1}.</span>{song}
                </div>
              ))}
              <button onClick={() => update({ setlist: sampleSetlist.join("\n") })} style={{ marginTop: 8, fontSize: 10, color: "#30d158", background: "rgba(48,209,88,0.08)", border: "1px solid rgba(48,209,88,0.2)", borderRadius: 4, padding: "4px 10px", cursor: "pointer", fontFamily: F }}>Save This Setlist</button>
            </div>
          )}
          {hasSetlist && !editingSetlist && (
            <div style={{ marginBottom: 12 }}>
              <div style={{ fontSize: 10, color: "#475569", fontFamily: F, marginBottom: 6 }}>SETLIST:</div>
              {setlistText.split("\n").filter(s => s.trim()).map((song, i) => (
                <div key={i} style={{ fontSize: 12, color: "#e2e8f0", fontFamily: B, padding: "3px 0", borderBottom: "1px solid rgba(255,255,255,0.03)" }}>
                  <span style={{ color: "#475569", fontFamily: F, fontSize: 10, marginRight: 8 }}>{i+1}.</span>{song}
                </div>
              ))}
              <button onClick={() => setEditingSetlist(true)} style={{ marginTop: 8, fontSize: 10, color: "#94a3b8", background: "none", border: "none", cursor: "pointer", fontFamily: F, textDecoration: "underline" }}>edit</button>
            </div>
          )}
          {(editingSetlist || (!hasSetlist && !sampleSetlist)) && (
            <div style={{ marginBottom: 12 }}>
              <div style={{ fontSize: 10, color: "#475569", fontFamily: F, marginBottom: 6 }}>ENTER SETLIST (one song per line):</div>
              <textarea value={setlistText} onChange={e => update({ setlist: e.target.value })} placeholder={"Song 1\nSong 2\nSong 3..."} rows={6}
                style={{ width: "100%", boxSizing: "border-box", background: "rgba(0,0,0,0.3)", border: "1px solid #1e293b", borderRadius: 6, padding: 10, color: "#e2e8f0", fontSize: 12, fontFamily: B, resize: "vertical", outline: "none" }}
                onFocus={e => e.target.style.borderColor = "#ff2d5555"} onBlur={e => { e.target.style.borderColor = "#1e293b"; if (editingSetlist) setEditingSetlist(false); }} />
            </div>
          )}

          {/* Notes */}
          <div>
            <div style={{ fontSize: 10, color: "#475569", fontFamily: F, marginBottom: 4 }}>NOTES:</div>
            <textarea value={notes} onChange={e => update({ notes: e.target.value })} placeholder="Highlights, thoughts, memories..." rows={2}
              style={{ width: "100%", boxSizing: "border-box", background: "rgba(0,0,0,0.3)", border: "1px solid #1e293b", borderRadius: 6, padding: 10, color: "#e2e8f0", fontSize: 12, fontFamily: B, resize: "vertical", outline: "none" }}
              onFocus={e => e.target.style.borderColor = "#ff2d5555"} onBlur={e => e.target.style.borderColor = "#1e293b"} />
          </div>
        </div>
      )}
    </div>
  );
}

// ─── CALENDAR ───
function CalendarView({ concerts, purchased }) {
  const [mo, setMo] = useState(0);
  const today = new Date();
  const vd = new Date(today.getFullYear(), today.getMonth() + mo, 1);
  const yr = vd.getFullYear(); const mn = vd.getMonth();
  const mName = vd.toLocaleDateString("en-US", { month: "long", year: "numeric" });
  const fd = new Date(yr, mn, 1).getDay();
  const dim = new Date(yr, mn + 1, 0).getDate();
  const byDay = {};
  concerts.forEach(c => {
    const cd = new Date(c.date);
    if (cd.getMonth() === mn && cd.getFullYear() === yr) { const d = cd.getDate(); if (!byDay[d]) byDay[d] = []; byDay[d].push(c); }
  });
  const cells = [];
  for (let i = 0; i < fd; i++) cells.push(<div key={`e${i}`} />);
  for (let d = 1; d <= dim; d++) {
    const shows = byDay[d] || [];
    const isToday = d === today.getDate() && mn === today.getMonth() && yr === today.getFullYear();
    cells.push(
      <div key={d} style={{ minHeight: 72, padding: 4, background: shows.length ? "rgba(255,255,255,0.02)" : "transparent", border: isToday ? "1px solid rgba(255,45,85,0.3)" : "1px solid rgba(255,255,255,0.03)", borderRadius: 6 }}>
        <div style={{ fontSize: 11, fontWeight: isToday ? 700 : 500, color: isToday ? "#ff2d55" : "#94a3b8", fontFamily: F, marginBottom: 2 }}>{d}</div>
        {shows.slice(0, 3).map((s, i) => {
          const ip = purchased.has(s.id); const { color } = tier(s.score);
          return <div key={i} style={{ fontSize: 9, fontWeight: 600, color: ip ? GREEN : color, background: ip ? GREEN_BG : `${color}15`, padding: "1px 4px", borderRadius: 3, marginBottom: 2, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", fontFamily: F, borderLeft: ip ? `2px solid ${GREEN}` : "none" }}>{ip ? "\u2713 " : ""}{s.artist}</div>;
        })}
        {shows.length > 3 && <div style={{ fontSize: 9, color: "#475569", fontFamily: F }}>+{shows.length - 3}</div>}
      </div>
    );
  }
  return (
    <div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
        <button onClick={() => setMo(o => o - 1)} style={{ background: "rgba(255,255,255,0.05)", border: "1px solid #1e293b", borderRadius: 6, padding: "6px 12px", color: "#94a3b8", cursor: "pointer", fontFamily: F, fontSize: 13 }}>&larr;</button>
        <span style={{ fontSize: 18, fontWeight: 700, color: "#f1f5f9", fontFamily: D }}>{mName}</span>
        <button onClick={() => setMo(o => o + 1)} style={{ background: "rgba(255,255,255,0.05)", border: "1px solid #1e293b", borderRadius: 6, padding: "6px 12px", color: "#94a3b8", cursor: "pointer", fontFamily: F, fontSize: 13 }}>&rarr;</button>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 3, marginBottom: 8 }}>
        {["Sun","Mon","Tue","Wed","Thu","Fri","Sat"].map(d => (<div key={d} style={{ textAlign: "center", fontSize: 10, color: "#475569", fontFamily: F, fontWeight: 600, padding: 4 }}>{d}</div>))}
        {cells}
      </div>
      <div style={{ display: "flex", gap: 12, justifyContent: "center", marginTop: 8, flexWrap: "wrap" }}>
        {[{l:"Must See",c:"#ff2d55"},{l:"Strong",c:"#ff9500"},{l:"Worth It",c:"#30d158"},{l:"Radar",c:"#64748b"},{l:"Tickets",c:GREEN}].map(x => (
          <div key={x.l} style={{ display: "flex", alignItems: "center", gap: 4 }}><div style={{ width: 8, height: 8, borderRadius: 2, background: x.c }} /><span style={{ fontSize: 9, color: "#64748b", fontFamily: F }}>{x.l}</span></div>
        ))}
      </div>
    </div>
  );
}

// ─── MAIN APP ───
export default function App() {
  const [artists, setArtists] = useState(DEFAULT_ARTISTS);
  const [concerts, setConcerts] = useState([]);
  const [savedSet, setSavedSet] = useState(new Set());
  const [purchasedSet, setPurchasedSet] = useState(new Set());
  const [reviews, setReviews] = useState({});
  const [venueRatings, setVenueRatings] = useState({});
  const [view, setView] = useState("concerts");
  const [regions, setRegions] = useState(new Set(["triangle", "charlotte", "greensboro", "asheville"]));
  const [minScore, setMinScore] = useState(0);
  const [sortBy, setSortBy] = useState("score");
  const [newArtist, setNewArtist] = useState("");
  const [newGenres, setNewGenres] = useState([]);
  const [newWeight, setNewWeight] = useState(75);
  const [notifyThreshold, setNotifyThreshold] = useState(85);
  const [expGroup, setExpGroup] = useState(null);

  useEffect(() => { setConcerts(generateConcerts(artists)); }, []);
  useEffect(() => {
    const past = concerts.filter(c => c.isPast).slice(0, 6);
    const ps = new Set(); past.forEach(c => ps.add(c.id));
    setPurchasedSet(prev => new Set([...prev, ...ps]));
  }, [concerts]);

  // Asymmetric taste update: headliner full weight, openers boost when good but minimal penalty when bad
  const updateReview = (id, review) => {
    setReviews(prev => ({ ...prev, [id]: review }));
    const concert = concerts.find(c => c.id === id);
    if (!concert) return;

    setArtists(prev => {
      let next = [...prev];

      // Headliner: full weight adjustment
      if (review.rating) {
        const r = review.rating;
        const existing = next.find(a => a.name.toLowerCase() === concert.artist.toLowerCase());
        if (existing) {
          const delta = (r - 5) * 2; // -8 to +10
          next = next.map(a => a.name === existing.name ? { ...a, weight: Math.max(10, Math.min(100, a.weight + delta)) } : a);
        } else if (r >= 7) {
          next = [...next, { name: concert.artist, genres: concert.genres, weight: 40 + r * 5 }];
        }
      }

      // Openers: asymmetric — good ratings elevate, bad ratings barely affect
      if (review.openerRatings) {
        Object.entries(review.openerRatings).forEach(([opName, opRating]) => {
          if (!opRating || opName === "Local Opener TBA") return;
          const existingOp = next.find(a => a.name.toLowerCase() === opName.toLowerCase());
          if (existingOp) {
            // Positive: boost up to +6. Negative: barely penalize (max -1)
            const delta = opRating >= 6 ? Math.round((opRating - 5) * 1.2) : Math.max(-1, Math.round((opRating - 5) * 0.2));
            next = next.map(a => a.name === existingOp.name ? { ...a, weight: Math.max(10, Math.min(100, a.weight + delta)) } : a);
          } else if (opRating >= 7) {
            // Only add to library if they were good
            const opAct = ACTS_DB.find(a => a.openers?.includes(opName));
            const genres = opAct ? opAct.genres.slice(0, 3) : concert.genres.slice(0, 2);
            next = [...next, { name: opName, genres, weight: 30 + opRating * 4 }];
          }
          // Bad opener rating? Do almost nothing — don't punish discovery
        });
      }

      return next;
    });
  };

  const scored = useMemo(() =>
    concerts.filter(c => regions.has(c.region) && !c.isPast)
      .map(c => ({ ...c, score: calcScore(c, artists, venueRatings) }))
      .filter(c => c.score >= minScore)
      .sort((a, b) => sortBy === "score" ? b.score - a.score : new Date(a.date) - new Date(b.date))
  , [concerts, regions, artists, minScore, sortBy, venueRatings]);

  const pastConcerts = useMemo(() =>
    concerts.filter(c => c.isPast && purchasedSet.has(c.id))
      .map(c => ({ ...c, score: calcScore(c, artists, venueRatings) }))
      .sort((a, b) => new Date(b.date) - new Date(a.date))
  , [concerts, purchasedSet, artists, venueRatings]);

  const toggleRegion = r => setRegions(p => { const n = new Set(p); if (n.has(r)) { if (n.size > 1) n.delete(r); } else n.add(r); return n; });
  const toggleSave = id => setSavedSet(p => { const n = new Set(p); n.has(id) ? n.delete(id) : n.add(id); return n; });
  const togglePurch = id => setPurchasedSet(p => { const n = new Set(p); n.has(id) ? n.delete(id) : n.add(id); return n; });
  const removeArtist = name => setArtists(p => p.filter(a => a.name !== name));
  const updateWeight = (name, w) => setArtists(p => p.map(a => a.name === name ? { ...a, weight: w } : a));
  const addArtist = () => {
    if (!newArtist.trim() || !newGenres.length) return;
    setArtists(p => [...p, { name: newArtist.trim(), genres: [...newGenres], weight: newWeight }]);
    setNewArtist(""); setNewGenres([]); setNewWeight(75);
  };

  const purchasedList = scored.filter(c => purchasedSet.has(c.id));
  const savedList = scored.filter(c => savedSet.has(c.id));
  const viewList = view === "saved" ? savedList : view === "going" ? purchasedList : scored;
  const ratedCount = pastConcerts.filter(c => reviews[c.id]?.rating > 0).length;

  const tabs = [
    { key: "concerts", label: `Shows (${scored.length})` },
    { key: "calendar", label: "Cal" },
    { key: "going", label: `Going (${purchasedList.length})` },
    { key: "went", label: `Went (${pastConcerts.length})` },
    { key: "saved", label: `Saved (${savedList.length})` },
    { key: "profile", label: "Taste" },
    { key: "settings", label: "\u2699" },
  ];

  return (
    <div style={{ minHeight: "100vh", background: "#0a0e17", color: "#e2e8f0", fontFamily: B }}>
      <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@400;600;700;800;900&family=JetBrains+Mono:wght@400;500;700&family=IBM+Plex+Sans:wght@400;500;600&display=swap" rel="stylesheet" />
      <div style={{ padding: "24px 20px 16px", borderBottom: "1px solid rgba(255,255,255,0.05)", background: "linear-gradient(180deg, rgba(255,45,85,0.03) 0%, transparent 100%)" }}>
        <div style={{ maxWidth: 720, margin: "0 auto" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 2 }}>
            <span style={{ fontSize: 20 }}>&#x1F3B5;</span>
            <h1 style={{ fontSize: 26, fontWeight: 900, fontFamily: D, margin: 0, background: "linear-gradient(135deg, #ff2d55, #ff9500)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", letterSpacing: "-0.02em" }}>SETLIST</h1>
          </div>
          <p style={{ fontSize: 12, color: "#475569", margin: 0, fontFamily: F }}>your taste &rarr; your shows</p>
        </div>
      </div>

      <div style={{ padding: "10px 20px", borderBottom: "1px solid rgba(255,255,255,0.04)", background: "rgba(0,0,0,0.2)", overflowX: "auto" }}>
        <div style={{ maxWidth: 720, margin: "0 auto", display: "flex", gap: 3 }}>
          {tabs.map(t => (
            <button key={t.key} onClick={() => setView(t.key)} style={{
              background: view === t.key ? "rgba(255,255,255,0.08)" : "transparent",
              border: "none", borderRadius: 7, padding: "7px 12px",
              color: view === t.key ? "#f1f5f9" : "#64748b",
              fontSize: 12, fontWeight: 600, cursor: "pointer", fontFamily: B, whiteSpace: "nowrap",
            }}>{t.label}</button>
          ))}
        </div>
      </div>

      <div style={{ maxWidth: 720, margin: "0 auto", padding: "16px 20px 60px" }}>

        {(view === "concerts" || view === "saved" || view === "going") && (
          <>
            <div style={{ marginBottom: 14, display: "flex", flexWrap: "wrap", gap: 6, alignItems: "center" }}>
              <span style={{ fontSize: 10, color: "#475569", fontFamily: F }}>REGION:</span>
              {["triangle", "charlotte", "greensboro", "asheville"].map(r => (
                <button key={r} onClick={() => toggleRegion(r)} style={{
                  background: regions.has(r) ? "rgba(255,45,85,0.10)" : "rgba(255,255,255,0.02)",
                  border: `1px solid ${regions.has(r) ? "#ff2d5540" : "#1e293b"}`,
                  borderRadius: 5, padding: "4px 10px", color: regions.has(r) ? "#ff2d55" : "#64748b",
                  fontSize: 11, fontWeight: 600, cursor: "pointer", fontFamily: B, textTransform: "capitalize",
                }}>{r}</button>
              ))}
              <div style={{ marginLeft: "auto", display: "flex", gap: 6, alignItems: "center" }}>
                <span style={{ fontSize: 10, color: "#475569", fontFamily: F }}>SORT:</span>
                <select value={sortBy} onChange={e => setSortBy(e.target.value)} style={{ background: "rgba(255,255,255,0.04)", border: "1px solid #1e293b", borderRadius: 5, padding: "4px 8px", color: "#94a3b8", fontSize: 11, fontFamily: B, cursor: "pointer" }}>
                  <option value="score">Interest</option>
                  <option value="date">Date</option>
                </select>
              </div>
            </div>
            <div style={{ marginBottom: 16, display: "flex", alignItems: "center", gap: 10 }}>
              <span style={{ fontSize: 10, color: "#475569", fontFamily: F, whiteSpace: "nowrap" }}>MIN:</span>
              <input type="range" min={0} max={85} step={5} value={minScore} onChange={e => setMinScore(Number(e.target.value))} style={{ flex: 1, accentColor: "#ff2d55" }} />
              <span style={{ fontSize: 11, color: "#94a3b8", fontFamily: F, minWidth: 22 }}>{minScore}</span>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {viewList.map(c => <ConcertCard key={c.id} c={c} score={c.score} onSave={toggleSave} saved={savedSet.has(c.id)} purchased={purchasedSet} onPurchase={togglePurch} venueRating={venueRatings[c.venue] || 0} />)}
              {viewList.length === 0 && (
                <div style={{ textAlign: "center", padding: 40, color: "#475569" }}>
                  <div style={{ fontSize: 32, marginBottom: 10 }}>{view === "going" ? "\uD83C\uDFAB" : view === "saved" ? "\u2B50" : "\uD83C\uDFA4"}</div>
                  <div style={{ fontSize: 13 }}>{view === "going" ? "No tickets purchased yet." : view === "saved" ? "No saved shows." : "No shows match your filters."}</div>
                </div>
              )}
            </div>
            {view === "concerts" && (
              <button onClick={() => setConcerts(generateConcerts(artists))} style={{ marginTop: 16, width: "100%", padding: 10, background: "rgba(255,255,255,0.02)", border: "1px solid #1e293b", borderRadius: 7, color: "#64748b", fontSize: 12, cursor: "pointer", fontFamily: B }}>Refresh Shows (simulated)</button>
            )}
          </>
        )}

        {view === "calendar" && <CalendarView concerts={scored} purchased={purchasedSet} />}

        {view === "went" && (
          <>
            <div style={{ marginBottom: 20 }}>
              <h2 style={{ fontSize: 17, fontWeight: 700, margin: "0 0 4px", fontFamily: D }}>Shows You Attended</h2>
              <p style={{ fontSize: 12, color: "#64748b", margin: 0 }}>
                Rate headliners and openers on a 1-10 scale. Add photos and setlists. Good opener ratings boost your discovery — bad ones barely affect your profile{ratedCount > 0 ? ` \u2014 ${ratedCount} rated` : ""}.
              </p>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {pastConcerts.map(c => <WentCard key={c.id} c={c} review={reviews[c.id] || {}} onUpdateReview={updateReview} venueRatings={venueRatings} onUpdateVenueRating={(venue, r) => setVenueRatings(p => ({ ...p, [venue]: r }))} />)}
              {pastConcerts.length === 0 && (
                <div style={{ textAlign: "center", padding: 40, color: "#475569" }}>
                  <div style={{ fontSize: 32, marginBottom: 10 }}>&#x1F3B6;</div>
                  <div style={{ fontSize: 13 }}>No past shows yet. Mark upcoming shows as purchased and they will appear here after the date passes.</div>
                </div>
              )}
            </div>
          </>
        )}

        {view === "profile" && (
          <>
            <div style={{ marginBottom: 20 }}>
              <h2 style={{ fontSize: 17, fontWeight: 700, margin: "0 0 4px", fontFamily: D }}>Your Taste Profile</h2>
              <p style={{ fontSize: 12, color: "#64748b", margin: 0 }}>Weights auto-adjust from show ratings. Headliner ratings have full impact. Opener ratings boost discovery when positive but barely penalize when negative.</p>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 6, marginBottom: 28 }}>
              {[...artists].sort((a, b) => b.weight - a.weight).map(a => (
                <div key={a.name} style={{ display: "flex", alignItems: "center", gap: 10, background: "rgba(255,255,255,0.02)", border: "1px solid #1e293b", borderRadius: 9, padding: "10px 14px" }}>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 14, fontWeight: 600, color: "#e2e8f0", fontFamily: D, marginBottom: 3 }}>{a.name}</div>
                    <div style={{ display: "flex", gap: 3, flexWrap: "wrap" }}>
                      {a.genres.map(g => <span key={g} style={{ fontSize: 9, color: "#64748b", background: "rgba(255,255,255,0.04)", padding: "1px 5px", borderRadius: 3, fontFamily: F }}>{g}</span>)}
                    </div>
                  </div>
                  <input type="range" min={10} max={100} value={a.weight} onChange={e => updateWeight(a.name, Number(e.target.value))} style={{ width: 70, accentColor: "#ff2d55" }} />
                  <span style={{ fontSize: 11, color: "#94a3b8", fontFamily: F, minWidth: 22, textAlign: "right" }}>{a.weight}</span>
                  <button onClick={() => removeArtist(a.name)} style={{ background: "transparent", border: "none", color: "#475569", fontSize: 16, cursor: "pointer", padding: "2px 6px" }}
                    onMouseEnter={e => e.currentTarget.style.color = "#ff2d55"} onMouseLeave={e => e.currentTarget.style.color = "#475569"}>&times;</button>
                </div>
              ))}
            </div>
            <div style={{ background: "rgba(255,255,255,0.02)", border: "1px solid #1e293b", borderRadius: 10, padding: 18 }}>
              <h3 style={{ fontSize: 14, fontWeight: 700, margin: "0 0 10px", fontFamily: D }}>+ Add Artist</h3>
              <input type="text" value={newArtist} onChange={e => setNewArtist(e.target.value)} placeholder="Artist name..."
                style={{ width: "100%", boxSizing: "border-box", background: "rgba(0,0,0,0.3)", border: "1px solid #1e293b", borderRadius: 7, padding: "9px 12px", color: "#e2e8f0", fontSize: 13, fontFamily: B, marginBottom: 12, outline: "none" }}
                onFocus={e => e.target.style.borderColor = "#ff2d5555"} onBlur={e => e.target.style.borderColor = "#1e293b"} />
              <div style={{ fontSize: 10, color: "#475569", fontFamily: F, marginBottom: 6 }}>SELECT GENRES:</div>
              {Object.entries(GENRE_TREE).map(([key, group]) => (
                <div key={key} style={{ marginBottom: 8 }}>
                  <button onClick={() => setExpGroup(expGroup === key ? null : key)}
                    style={{ background: "none", border: "none", color: "#94a3b8", fontSize: 11, fontWeight: 600, cursor: "pointer", fontFamily: B, padding: "2px 0", display: "flex", alignItems: "center", gap: 4 }}>
                    <span style={{ fontSize: 9, transition: "transform 0.15s", transform: expGroup === key ? "rotate(90deg)" : "none", display: "inline-block" }}>{"\u25B6"}</span>
                    {group.label}
                    {newGenres.some(g => group.subs.includes(g)) && <span style={{ fontSize: 9, color: "#ff2d55" }}>({newGenres.filter(g => group.subs.includes(g)).length})</span>}
                  </button>
                  {expGroup === key && (
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 3, marginTop: 4, paddingLeft: 12 }}>
                      {group.subs.map(g => (
                        <button key={g} onClick={() => setNewGenres(p => p.includes(g) ? p.filter(x => x !== g) : [...p, g])}
                          style={{ background: newGenres.includes(g) ? "rgba(255,45,85,0.12)" : "rgba(255,255,255,0.03)", border: `1px solid ${newGenres.includes(g) ? "#ff2d5540" : "#1e293b"}`, borderRadius: 3, padding: "3px 8px", color: newGenres.includes(g) ? "#ff2d55" : "#64748b", fontSize: 10, cursor: "pointer", fontFamily: F }}>{g}</button>
                      ))}
                    </div>
                  )}
                </div>
              ))}
              <div style={{ display: "flex", alignItems: "center", gap: 10, margin: "12px 0" }}>
                <span style={{ fontSize: 10, color: "#475569", fontFamily: F }}>WEIGHT:</span>
                <input type="range" min={10} max={100} value={newWeight} onChange={e => setNewWeight(Number(e.target.value))} style={{ flex: 1, accentColor: "#ff2d55" }} />
                <span style={{ fontSize: 12, color: "#94a3b8", fontFamily: F }}>{newWeight}</span>
              </div>
              <button onClick={addArtist} disabled={!newArtist.trim() || !newGenres.length}
                style={{ width: "100%", padding: 9, background: newArtist.trim() && newGenres.length ? "linear-gradient(135deg, #ff2d55, #ff6b35)" : "rgba(255,255,255,0.03)", border: "none", borderRadius: 7, color: newArtist.trim() && newGenres.length ? "#fff" : "#475569", fontSize: 13, fontWeight: 600, cursor: newArtist.trim() && newGenres.length ? "pointer" : "default", fontFamily: B }}>Add to Profile</button>
            </div>
          </>
        )}

        {view === "settings" && (
          <>
            <h2 style={{ fontSize: 17, fontWeight: 700, margin: "0 0 16px", fontFamily: D }}>Settings</h2>
            <div style={{ background: "rgba(255,255,255,0.02)", border: "1px solid #1e293b", borderRadius: 10, padding: 18, marginBottom: 14 }}>
              <h3 style={{ fontSize: 14, fontWeight: 700, margin: "0 0 8px", fontFamily: D, display: "flex", alignItems: "center", gap: 8 }}>Notifications <span style={{ fontSize: 9, color: "#f59e0b", background: "rgba(245,158,11,0.12)", padding: "2px 6px", borderRadius: 3, fontFamily: F }}>COMING SOON</span></h3>
              <p style={{ fontSize: 12, color: "#64748b", margin: "0 0 12px" }}>Alert when a show scores above your threshold.</p>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <span style={{ fontSize: 11, color: "#94a3b8", fontFamily: F }}>Alert &ge;</span>
                <input type="range" min={50} max={95} step={5} value={notifyThreshold} onChange={e => setNotifyThreshold(Number(e.target.value))} style={{ flex: 1, accentColor: "#ff2d55" }} />
                <span style={{ fontSize: 13, fontWeight: 700, color: tier(notifyThreshold).color, fontFamily: F }}>{notifyThreshold}</span>
              </div>
            </div>
            <div style={{ background: "rgba(255,255,255,0.02)", border: "1px solid #1e293b", borderRadius: 10, padding: 18, marginBottom: 14 }}>
              <h3 style={{ fontSize: 14, fontWeight: 700, margin: "0 0 8px", fontFamily: D, display: "flex", alignItems: "center", gap: 8 }}>Share with Friends <span style={{ fontSize: 9, color: "#f59e0b", background: "rgba(245,158,11,0.12)", padding: "2px 6px", borderRadius: 3, fontFamily: F }}>COMING SOON</span></h3>
              <p style={{ fontSize: 12, color: "#64748b", margin: "0 0 10px" }}>Invite friends to see your shows and coordinate plans.</p>
              <button style={{ padding: "8px 16px", background: "rgba(99,102,241,0.10)", border: "1px solid rgba(99,102,241,0.2)", borderRadius: 6, color: "#818cf8", fontSize: 12, fontWeight: 600, cursor: "not-allowed", fontFamily: B, opacity: 0.6 }}>+ Invite Friend</button>
            </div>
            <div style={{ background: "rgba(255,255,255,0.02)", border: "1px solid #1e293b", borderRadius: 10, padding: 18 }}>
              <h3 style={{ fontSize: 14, fontWeight: 700, margin: "0 0 8px", fontFamily: D }}>Data Refresh</h3>
              <p style={{ fontSize: 12, color: "#64748b", margin: 0 }}>Currently simulated. Full build: on-demand refresh with optional daily alerts.</p>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
