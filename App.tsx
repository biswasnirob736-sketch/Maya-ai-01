import { useState } from "react";
import {
  Home, ScanLine, Mic, BookHeart, MessageCircle,
  Send, Heart, Music2, BookOpen, Pencil,
  CloudSun, CalendarDays, ImagePlus, ArrowUp
} from "lucide-react";

type Tab =
  | "Home" | "Scan" | "Voice"
  | "Memories" | "Chat" | "Journal" | "Mood";

export default function App() {
  const [tab, S] = useState<Tab>("Home");
  const [msg, M] = useState("");
  const [loading, setLoading] = useState(false);

  const [chat, C] = useState([
    "Maya: Hey! I'm Maya. What's on your mind today?"
  ]);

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

  // REAL GEMINI AI CHAT
  async function send() {
    if (!msg.trim() || loading) return;

    const userMessage = msg.trim();

    C(prev => [...prev, "You: " + userMessage]);
    M("");
    setLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          message: userMessage
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "AI request failed");
      }

      C(prev => [...prev, "Maya: " + data.reply]);

    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Please try again.";

      C(prev => [
        ...prev,
        "Maya: Sorry! " + message
      ]);

    } finally {
      setLoading(false);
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
            onClick={() => S(n)}
          >
            <Icon size={18} />
            {n}
          </button>
        ))}

        <div className="bottom">
          <button onClick={() => S("Journal")}>
            <Pencil /> Journal
          </button>

          <button onClick={() => S("Mood")}>
            <Heart /> Mood
          </button>

          <small>Ritik · Free plan</small>
        </div>
      </aside>

      <main>

        <header>
          <b>✦ Maya AI</b>
          <span>Your personal companion</span>
          <button onClick={() =>
            S(tab === "Home" ? "Chat" : "Home")
          }>
            ☰
          </button>
        </header>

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
                  onClick={() => S("Chat")}
                >
                  Start a conversation
                  <ArrowUp size={16} />
                </button>
              </div>

              <div className="avatar">M</div>
            </div>

            <h3>Your quick spaces</h3>

            <div className="cards">
              <button onClick={() =>
                alert("Music corner coming soon")
              }>
                <Music2 />
                Music corner
                <small>A song for your mood</small>
              </button>

              <button onClick={() =>
                alert("Study buddy coming soon")
              }>
                <BookOpen />
                Study buddy
                <small>Learn something new</small>
              </button>

              <button onClick={() => S("Journal")}>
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
                    { month: "long", weekday: "long" }
                  )}
                </small>
              </div>

              <button onClick={() => S("Mood")}>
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
              {chat.map((x, i) => (
                <p
                  key={i}
                  className={x.startsWith("You:") ? "you" : ""}
                >
                  {x}
                </p>
              ))}

              {loading && (
                <p>Maya is thinking... 💜</p>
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
              Maya AI · Gemini powered companion 💜
            </small>
          </section>
        )}

        {tab === "Scan" && (
          <section className="feature">
            <h1>AI <em>Scan</em></h1>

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
                      ? URL.createObjectURL(e.target.files[0])
                      : ""
                  )
                }
              />

              {img && <img src={img} alt="Preview" />}
            </label>

            <p>
              Image analysis will be enabled
              after connecting a vision service.
            </p>
          </section>
        )}

        {tab === "Voice" && (
          <section className="feature">
            <h1>Talk to <em>Maya</em></h1>

            <div className="orb">M</div>

            <p>Talk to Maya using voice input.</p>

            <button
              className="primary"
              onClick={() => {
                const R = (window as any).webkitSpeechRecognition;

                if (!R) {
                  alert("Use Chrome for speech input.");
                  return;
                }

                const r = new R();
                r.lang = "bn-BD";

                r.onresult = (e: any) => {
                  M(e.results[0][0].transcript);
                  S("Chat");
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
            <h1>My <em>journal</em></h1>

            <textarea
              value={journal}
              onChange={e => J(e.target.value)}
              placeholder="What's on your mind today?"
            />

            <button
              className="primary"
              onClick={() => {
                if (journal.trim()) {
                  E([journal, ...entries]);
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
                  className={mood === x ? "chosen" : ""}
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
              Cloud-synced memories will be added
              after secure account and database setup.
              Nothing is stored remotely yet.
            </p>
          </section>
        )}

        <footer>
          Maya AI · A thoughtful space,
          just for you · AI Edition
        </footer>

      </main>

      <nav>
        {nav.map(([n, Icon]) => (
          <button
            key={n}
            className={tab === n ? "active" : ""}
            onClick={() => S(n)}
          >
            <Icon size={19} />
            <small>{n}</small>
          </button>
        ))}
      </nav>

    </div>
  );
                                 }
