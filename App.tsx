
import { useState } from "react";
import {
  Home, ScanLine, Mic, BookHeart, MessageCircle,
  Send, Heart, Music2, BookOpen, Pencil,
  CloudSun, CalendarDays, ImagePlus, ArrowUp,
  Menu, X, UserCircle, Settings, Camera,
  Moon, Sun, Trash2
} from "lucide-react";

type Tab =
  | "Home" | "Scan" | "Voice" | "Memories"
  | "Chat" | "Journal" | "Mood" | "Profile" | "Settings";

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

  const [name, setName] = useState(
    () => localStorage.getItem("maya_name") || "Ritik"
  );

  const [bio, setBio] = useState(
    () => localStorage.getItem("maya_bio") || "Maya AI user"
  );

  const [avatar, setAvatar] = useState(
    () => localStorage.getItem("maya_avatar") || ""
  );

  const [dark, setDark] = useState(
    () => localStorage.getItem("maya_theme") !== "light"
  );

  const menuItems = [
    { name: "Home", icon: Home },
    { name: "Chat", icon: MessageCircle },
    { name: "Scan", icon: ScanLine },
    { name: "Voice", icon: Mic },
    { name: "Memories", icon: BookHeart },
    { name: "Journal", icon: Pencil },
    { name: "Mood", icon: Heart },
    { name: "Profile", icon: UserCircle },
    { name: "Settings", icon: Settings }
  ] as const;

  const nav = [
    ["Home", Home],
    ["Scan", ScanLine],
    ["Voice", Mic],
    ["Memories", BookHeart],
    ["Chat", MessageCircle]
  ] as const;

  function openTab(value: Tab) {
    S(value);
    setMenuOpen(false);
  }

  function saveProfile() {
    try {
      localStorage.setItem("maya_name", name);
      localStorage.setItem("maya_bio", bio);
      localStorage.setItem("maya_avatar", avatar);
      alert("Profile saved successfully! 💜");
    } catch {
      alert("Storage is full. Please choose a smaller photo.");
    }
  }

  function changePhoto(file?: File) {
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Please choose an image.");
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      alert("Please choose a photo smaller than 2 MB.");
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      if (typeof reader.result === "string") {
        setAvatar(reader.result);
      }
    };

    reader.onerror = () => {
      alert("Could not load the selected photo.");
    };

    reader.readAsDataURL(file);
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
        throw new Error("Empty AI response");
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
    <div className={`app ${dark ? "maya-dark" : "maya-light"}`}>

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

          <small>{name} · Free plan</small>
        </div>
      </aside>

      <main>

        <header>
          <b>✦ Maya AI</b>
          <span>Your personal companion</span>

          <button
            className="menu-toggle"
            onClick={() => setMenuOpen(!menuOpen)}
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
                >
                  <X />
                </button>
              </div>

              <p className="menu-subtitle">
                Your personal spaces
              </p>

              {menuItems.map(({ name: item, icon: Icon }) => (
                <button
                  key={item}
                  className={
                    `menu-item ${tab === item ? "selected" : ""}`
                  }
                  onClick={() => openTab(item)}
                >
                  <Icon size={19} />

                  <span>
                    {item === "Chat" ? "AI Chat" :
                     item === "Scan" ? "AI Scan" :
                     item === "Voice" ? "Voice Assistant" :
                     item === "Journal" ? "My Journal" :
                     item === "Mood" ? "Mood Tracker" :
                     item}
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
              Good evening, <em>{name}</em>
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
                onClick={() => alert("Music corner coming soon")}
              >
                <Music2 />
                Music corner
                <small>A song for your mood</small>
              </button>

              <button
                onClick={() => alert("Study buddy coming soon")}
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
              {chat.map((x, i) => (
                <p
                  key={i}
                  className={x.startsWith("You:") ? "you" : ""}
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

              {img && (
                <img src={img} alt="Selected image" />
              )}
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
              Cloud-synced memories require
              secure account and database setup.
            </p>
          </section>
        )}

        {tab === "Profile" && (
          <section className="feature profile-page">

            <h1>
              My <em>Profile</em>
            </h1>

            <div className="profile-avatar">
              {avatar ? (
                <img src={avatar} alt="Profile" />
              ) : (
                <UserCircle size={76} />
              )}
            </div>

            <label className="primary profile-upload">
              <Camera size={18} />
              Change profile photo

              <input
                type="file"
                accept="image/*"
                onChange={e =>
                  changePhoto(e.target.files?.[0])
                }
              />
            </label>

            <label className="field-label">
              Your name
            </label>

            <input
              className="profile-input"
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="Enter your name"
            />

            <label className="field-label">
              About you
            </label>

            <textarea
              value={bio}
              onChange={e => setBio(e.target.value)}
              placeholder="Write something about yourself..."
            />

            <p className="profile-preview">
              Welcome, {name || "Maya AI user"} 💜
            </p>

            <button
              className="primary save-profile"
              onClick={saveProfile}
            >
              <Heart size={18} />
              Save Profile 💜
            </button>

          </section>
        )}

        {tab === "Settings" && (
          <section className="feature settings-page">

            <h1>
              App <em>Settings</em>
            </h1>

            <div className="setting-card">
              <div className="setting-icon">
                {dark ? <Moon /> : <Sun />}
              </div>

              <div className="setting-info">
                <b>Appearance</b>
                <small>
                  {dark ? "Dark theme" : "Light theme"}
                </small>
              </div>

              <button
                className="setting-action"
                onClick={() => {
                  const next = !dark;
                  setDark(next);
                  localStorage.setItem(
                    "maya_theme",
                    next ? "dark" : "light"
                  );
                }}
              >
                {dark ? "Light" : "Dark"}
              </button>
            </div>

            <div className="setting-card">
              <div className="setting-icon">
                <UserCircle />
              </div>

              <div className="setting-info">
                <b>Profile</b>
                <small>Manage your personal details</small>
              </div>

              <button
                className="setting-action"
                onClick={() => openTab("Profile")}
              >
                Edit
              </button>
            </div>

            <div className="setting-card">
              <div className="setting-icon">
                <MessageCircle />
              </div>

              <div className="setting-info">
                <b>Chat history</b>
                <small>Clear messages from this session</small>
              </div>

              <button
                className="setting-action danger"
                onClick={() => {
                  if (
                    window.confirm("Clear all chat messages?")
                  ) {
                    C([
                      "Maya: Hello! I'm Maya. How can I help you?"
                    ]);
                  }
                }}
              >
                <Trash2 size={16} /> Clear
              </button>
            </div>

            <p className="settings-note">
              Maya AI Settings · More options coming soon.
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
