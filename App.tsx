
import { useState } from "react";
import {
  Home, ScanLine, Mic, BookHeart, MessageCircle,
  Send, Heart, Music2, BookOpen, Pencil,
  CloudSun, CalendarDays, ImagePlus, ArrowUp,
  Menu, X
} from "lucide-react";

type Tab =
  | "Home" | "Scan" | "Voice"
  | "Memories" | "Chat" | "Journal" | "Mood";

export default function App() {
  const [tab, S] = useState<Tab>("Home");
  const [menuOpen, setMenuOpen] = useState(false);
  const [msg, M] = useState("");
  const [chat, C] = useState<string[]>([
    "Maya: Hey! I'm Maya. What's on your mind today?"
  ]);
  const [loading, L] = useState(false);
  const [journal, J] = useState("");
  const [entries, E] = useState<string[]>([]);
  const [mood, D] = useState("Happy");
  const [img, I] = useState("");

  const nav = [
    ["Home", Home],
    ["Scan", ScanLine],
    ["Voice", Mic],
    ["Memories", BookHeart],
    ["Chat", MessageCircle]
  ] as const;

  const menuItems = [
    { name: "Home", icon: Home },
    { name: "Chat", icon: MessageCircle },
    { name: "Scan", icon: ScanLine },
    { name: "Voice", icon: Mic },
    { name: "Memories", icon: BookHeart },
    { name: "Journal", icon: Pencil },
    { name: "Mood", icon: Heart }
  ] as const;

  function openTab(name: Tab) {
    S(name);
    setMenuOpen(false);
  }

  async function send() {
    const text = msg.trim();

    if (!text || loading) return;

    C(prev => [...prev, "You: " + text]);
    M("");
    L(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          message: text
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || "AI connection failed"
        );
      }

      if (!data.reply) {
        throw new Error("AI returned an empty response");
      }

      C(prev => [...prev, "Maya: " + data.reply]);

    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Something went wrong";

      C(prev => [
        ...prev,
        "Maya: দুঃখিত, সংযোগে সমস্যা হয়েছে। " + message
      ]);
    } finally {
      L(false);
    }
  }

  return (
    <div className="app">

      <aside>
        <div className="logo">
          ✦ maya<span>ai</span>
        </div>

        {nav.map(([n, Icon]) => (
          <button
            key={n}
            className={tab === n ? "active" : ""}
            onClick={() => openTab(n)}
          >
            <Icon size={18} />
            {n}
          </button>
        ))}

        <div className="bottom">
          <button onClick={() => openTab("Journal")}>
            <Pencil /> Journal
          </button>

          <button onClick={() => openTab("Mood")}>
            <Heart /> Mood
          </button>

          <small>Ritik · Free plan</small>
        </div>
      </aside>

      <main>
        <header>
          <b>✦ Maya AI</b>
          <span>Your personal companion</span>

          <button
            className="menu-toggle"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Open menu"
          >
            {menuOpen ? <X /> : <Menu />}
          </button>
        </header>

        {menuOpen && (
          <div
            className="menu-backdrop"
            onClick={() => setMenuOpen(false)}
          >
            <div
              className="menu-panel"
              onClick={e => e.stopPropagation()}
            >
              <div className="menu-heading">
                <b>✦ Maya AI Menu</b>
                <button
                  className="menu-close"
                  onClick={() => setMenuOpen(false)}
                  aria-label="Close menu"
                >
                  <X />
                </button>
              </div>

              <p className="menu-subtitle">
                Your personal spaces
              </p>

              {menuItems.map(({ name, icon: Icon }) => (
                <button
                  key={name}
                  className={
                    "menu-item " +
                    (tab === name ? "selected" : "")
                  }
                  onClick={() => openTab(name)}
                >
                  <Icon size={19} />
                  <span>
                    {name === "Chat" ? "AI Chat" :
                     name === "Scan" ? "AI Scan" :
                     name === "Voice" ? "Voice Assistant" :
                     name === "Journal" ? "My Journal" :
                     name === "Mood" ? "Mood Tracker" :
                     name}
                  </span>
                </button>
              ))}

              <div className="menu-footer">
                Maya AI · Your thoughtful companion 💜
              </div>
            </div>
          </div>
        )}

        {tab === "Home" && (
          <section>
            <small className="eyebrow">
              YOUR PERSONAL COMPANION
            </small>

            <h1>
              Good evening, <em>Ritik</em>
            </h1>

            <p>
              A little space just for you.
              How are you feeling today?
            </p>

            <div className="hero">
              <div>
                <small>● MAYA IS HERE</small>

                <h2>
                  Every day is better
                  <br />
                  with a little <em>connection.</em>
                </h2>

                <p>
                  Talk, reflect, dream —
                  I'm right here with you.
                </p>

                <button
                  className="primary"
                  onClick={() => openTab("Chat")}
                >
                  Start a conversation
                  <ArrowUp size={16} />
                </button>
              </div>

              <div className="avatar">M</div>
            </div>

            <h3>Your quick spaces</h3>

            <div className="cards">
              <button
                onClick={() =>
                  alert("Music corner coming soon")
                }
              >
                <Music2 />
                Music corner
                <small>A song for your mood</small>
              </button>

              <button
                onClick={() =>
                  alert("Study buddy coming soon")
                }
              >
                <BookOpen />
                Study buddy
                <small>Learn something new</small>
              </button>

              <button onClick={() => openTab("Journal")}>
                <Pencil />
                My journal
                <small>Put thoughts into words</small>
              </button>
            </div>

            <div className="cards widgets">
              <div>
                <CloudSun />
                28°
                <small>Sample weather · Clear skies</small>
              </div>

              <div>
                <CalendarDays />
                {new Date().getDate()}
                <small>
                  {new Date().toLocaleDateString(
                    undefined,
                    {
                      month: "long",
                      weekday: "long"
                    }
                  )}
                </small>
              </div>

              <button onClick={() => openTab("Mood")}>
                <Heart />
                {mood}
                <small>Your mood · Check in</small>
              </button>
            </div>
          </section>
        )}

        {tab === "Chat" && (
          <section className="feature">
            <h1>
              Let's <em>talk</em>
            </h1>

            <div className="chat">
              {chat.map((x, index) => (
                <p
                  key={index}
                  className={
                    x.startsWith("You:") ? "you" : ""
                  }
                >
                  {x}
                </p>
              ))}

              {loading && (
                <p>Maya: Thinking... 💜</p>
              )}
            </div>

            <div className="composer">
              <input
                value={msg}
                onChange={e => M(e.target.value)}
                onKeyDown={e =>
                  e.key === "Enter" && send()
                }
                placeholder="Message Maya..."
                disabled={loading}
              />

              <button
                onClick={send}
                disabled={loading || !msg.trim()}
              >
                <Send />
              </button>
            </div>

            <small>
              {loading
                ? "Maya is thinking..."
                : "Maya AI · Live connection"}
            </small>
          </section>
        )}

        {tab === "Scan" && (
          <section className="feature">
            <h1>
              AI <em>Scan</em>
            </h1>

            <p>Choose a picture to preview it.</p>

            <label className="upload">
              <ImagePlus />
              <b>Choose an image</b>

              <input
                type="file"
                accept="image/*"
                onChange={e =>
                  I(
                    e.target.files?.[0]
                      ? URL.createObjectURL(
                          e.target.files[0]
                        )
                      : ""
                  )
                }
              />

              {img && <img src={img} alt="Selected image" />}
            </label>

            <p>
              Image analysis requires an AI vision service.
            </p>
          </section>
        )}

        {tab === "Voice" && (
          <section className="feature">
            <h1>
              Talk to <em>Maya</em>
            </h1>

            <div className="orb">M</div>

            <p>Voice input</p>

            <button
              className="primary"
              onClick={() => {
                const R = (window as any)
                  .webkitSpeechRecognition;

                if (!R) {
                  alert("Use Chrome for speech input.");
                  return;
                }

                const r = new R();
                r.lang = "bn-BD";

                r.onresult = (e: any) => {
                  M(e.results[0][0].transcript);
                  openTab("Chat");
                };

                r.start();
              }}
            >
              <Mic /> Start voice input
            </button>
          </section>
        )}

        {tab === "Journal" && (
          <section className="feature">
            <h1>
              My <em>journal</em>
            </h1>

            <textarea
              value={journal}
              onChange={e => J(e.target.value)}
              placeholder="What's on your mind today?"
            />

            <button
              className="primary"
              onClick={() => {
                if (journal.trim()) {
                  E(prev => [journal, ...prev]);
                  J("");
                }
              }}
            >
              Save entry
            </button>

            {entries.map((x, i) => (
              <article key={i}>{x}</article>
            ))}
          </section>
        )}

        {tab === "Mood" && (
          <section className="feature">
            <h1>
              How are you <em>feeling?</em>
            </h1>

            <div className="moods">
              {[
                "Happy", "Calm", "Loved",
                "Okay", "Tired", "Sad"
              ].map(x => (
                <button
                  key={x}
                  className={
                    mood === x ? "chosen" : ""
                  }
                  onClick={() => D(x)}
                >
                  {x}
                </button>
              ))}
            </div>

            <p>Your mood: {mood}</p>
          </section>
        )}

        {tab === "Memories" && (
          <section className="feature">
            <h1>
              Your <em>memories</em>
            </h1>

            <p>
              Cloud-synced memories require
              secure account and database setup.
            </p>
          </section>
        )}

        <footer>
          Maya AI · A thoughtful space, just for you
        </footer>
      </main>

      <nav>
        {nav.map(([n, Icon]) => (
          <button
            key={n}
            className={tab === n ? "active" : ""}
            onClick={() => openTab(n)}
          >
            <Icon size={19} />
            <small>{n}</small>
          </button>
        ))}
      </nav>

    </div>
  );
}
