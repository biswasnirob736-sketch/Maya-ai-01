
import { useEffect, useState } from "react";
import {
  Home, ScanLine, Mic, BookHeart, MessageCircle,
  Send, Heart, Music2, BookOpen, Pencil,
  CloudSun, CalendarDays, ImagePlus, ArrowUp,
  Menu, X, UserCircle, Settings, Camera,
  Moon, Sun, Trash2, LogOut, Mail, Lock
} from "lucide-react";

import {
  auth,
  db,
  googleProvider
} from "./firebase.ts";

import {
  onAuthStateChanged,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile
} from "firebase/auth";

import {
  doc,
  getDoc,
  setDoc
} from "firebase/firestore";

type Tab =
  | "Home" | "Scan" | "Voice" | "Memories"
  | "Chat" | "Journal" | "Mood" | "Profile" | "Settings";

function readStorage(key: string, fallback: any) {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [user, setUser] = useState<any>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authMode, setAuthMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authName, setAuthName] = useState("");
  const [authError, setAuthError] = useState("");
  const [authLoading, setAuthLoading] = useState(false);

  const [tab, S] = useState<Tab>("Home");
  const [menuOpen, setMenuOpen] = useState(false);

  const [msg, M] = useState("");
  const [chat, C] = useState<string[]>([
    "Maya: Hey! I'm Maya. What's on your mind today?"
  ]);
  const [loading, L] = useState(false);

  const [journal, J] = useState("");
  const [entries, E] = useState<string[]>(() =>
    readStorage("maya_journal", [])
  );

  const [mood, D] = useState(
    () => localStorage.getItem("maya_mood") || "Happy"
  );

  const [img, I] = useState("");

  const [name, setName] = useState("Maya AI user");
  const [bio, setBio] = useState("Maya AI user");
  const [avatar, setAvatar] = useState("");

  const [dark, setDark] = useState(
    () => localStorage.getItem("maya_theme") !== "light"
  );

  const [memoryText, setMemoryText] = useState("");
  const [memories, setMemories] = useState<string[]>([]);
  const [dataLoaded, setDataLoaded] = useState(false);

  // Firebase login status
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async currentUser => {
      setUser(currentUser);
      setDataLoaded(false);

      if (currentUser) {
        try {
          const ref = doc(db, "users", currentUser.uid);
          const snapshot = await getDoc(ref);

          if (snapshot.exists()) {
            const data = snapshot.data();

            setName(data.name || currentUser.displayName || "Maya AI user");
            setBio(data.bio || "Maya AI user");
            setMood(data.mood || "Happy");
            setMemories(Array.isArray(data.memories) ? data.memories : []);
            E(Array.isArray(data.entries) ? data.entries : []);
            setAvatar(data.avatar || "");

            localStorage.setItem("maya_name", data.name || "");
            localStorage.setItem("maya_bio", data.bio || "");
            localStorage.setItem("maya_mood", data.mood || "Happy");
            localStorage.setItem("maya_memories", JSON.stringify(data.memories || []));
            localStorage.setItem("maya_journal", JSON.stringify(data.entries || []));
          } else {
            const initialName = currentUser.displayName || "Maya AI user";
            setName(initialName);
            setBio("Maya AI user");

            await setDoc(ref, {
              name: initialName,
              bio: "Maya AI user",
              mood: "Happy",
              memories: [],
              entries: [],
              email: currentUser.email || ""
            });
          }
        } catch (error) {
          console.error("Firebase data loading error:", error);
          setAuthError("ডেটা লোড করা যায়নি। Firestore Rules পরীক্ষা করুন।");
        }
      }

      setDataLoaded(true);
      setAuthReady(true);
    });

    return () => unsubscribe();
  }, []);

  async function handleAuth() {
    setAuthError("");

    if (!email.trim() || !password) {
      setAuthError("ইমেইল ও পাসওয়ার্ড লিখুন।");
      return;
    }

    if (password.length < 6) {
      setAuthError("পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।");
      return;
    }

    if (authMode === "signup" && !authName.trim()) {
      setAuthError("আপনার নাম লিখুন।");
      return;
    }

    setAuthLoading(true);

    try {
      if (authMode === "signup") {
        const result = await createUserWithEmailAndPassword(
          auth,
          email.trim(),
          password
        );

        await updateProfile(result.user, {
          displayName: authName.trim()
        });

        await setDoc(doc(db, "users", result.user.uid), {
          name: authName.trim(),
          bio: "Maya AI user",
          email: result.user.email,
          mood: "Happy",
          memories: [],
          entries: []
        });

      } else {
        await signInWithEmailAndPassword(
          auth,
          email.trim(),
          password
        );
      }
    } catch (error: any) {
      const messages: Record<string, string> = {
        "auth/email-already-in-use": "এই ইমেইলে আগে থেকেই অ্যাকাউন্ট আছে।",
        "auth/invalid-email": "ইমেইল ঠিকানা সঠিক নয়।",
        "auth/invalid-credential": "ইমেইল অথবা পাসওয়ার্ড ভুল।",
        "auth/user-not-found": "এই ইমেইলে কোনো অ্যাকাউন্ট পাওয়া যায়নি।",
        "auth/weak-password": "আরও শক্তিশালী পাসওয়ার্ড দিন।",
        "auth/network-request-failed": "ইন্টারনেট সংযোগ পরীক্ষা করুন।"
      };

      setAuthError(messages[error.code] || error.message || "Login করা যায়নি।");
    } finally {
      setAuthLoading(false);
    }
  }

  async function googleLogin() {
    setAuthError("");
    setAuthLoading(true);

    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error: any) {
      setAuthError(error.message || "Google Login ব্যর্থ হয়েছে।");
    } finally {
      setAuthLoading(false);
    }
  }

  async function logout() {
    if (!window.confirm("আপনি কি Logout করতে চান?")) return;

    try {
      await signOut(auth);
      S("Home");
      C(["Maya: Hello! I'm Maya. What's on your mind today?"]);
    } catch {
      alert("Logout করা যায়নি। আবার চেষ্টা করুন।");
    }
  }

  async function saveCloudData(updates: Record<string, any>) {
    if (!user) return;

    try {
      await setDoc(
        doc(db, "users", user.uid),
        updates,
        { merge: true }
      );
    } catch (error) {
      console.error("Firestore save error:", error);
      alert("Cloud-এ সংরক্ষণ হয়নি। Firestore Rules পরীক্ষা করুন।");
    }
  }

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

  async function saveProfile() {
    if (!name.trim()) {
      alert("আপনার নাম লিখুন।");
      return;
    }

    localStorage.setItem("maya_name", name);
    localStorage.setItem("maya_bio", bio);

    await saveCloudData({
      name,
      bio
    });

    alert("Profile saved! 💜");
  }

  function changePhoto(file?: File) {
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("একটি ছবি নির্বাচন করুন।");
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      alert("২ MB-এর ছোট ছবি নির্বাচন করুন।");
      return;
    }

    const reader = new FileReader();

    reader.onload = async () => {
      if (typeof reader.result === "string") {
        setAvatar(reader.result);
        localStorage.setItem("maya_avatar", reader.result);
      }
    };

    reader.readAsDataURL(file);
  }

  async function saveMemory() {
    const value = memoryText.trim();

    if (!value) {
      alert("আগে একটি Memory লিখুন।");
      return;
    }

    const updated = [value, ...memories];

    setMemories(updated);
    localStorage.setItem("maya_memories", JSON.stringify(updated));

    await saveCloudData({ memories: updated });

    setMemoryText("");
    alert("Memory saved! 💜");
  }

  async function deleteMemory(index: number) {
    if (!window.confirm("এই Memory মুছে ফেলবেন?")) return;

    const updated = memories.filter((_, i) => i !== index);

    setMemories(updated);
    localStorage.setItem("maya_memories", JSON.stringify(updated));

    await saveCloudData({ memories: updated });
  }

  async function saveJournal() {
    if (!journal.trim()) {
      alert("আগে কিছু লিখুন।");
      return;
    }

    const updated = [journal.trim(), ...entries];

    E(updated);
    localStorage.setItem("maya_journal", JSON.stringify(updated));

    await saveCloudData({ entries: updated });

    J("");
    alert("Journal saved! 💜");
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
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text })
      });

      const data = await response.json();

      if (!response.ok || !data.reply) {
        throw new Error(data.error || "AI connection failed");
      }

      C(prev => [...prev, "Maya: " + data.reply]);

    } catch {
      C(prev => [
        ...prev,
        "Maya: দুঃখিত, সংযোগে সমস্যা হয়েছে। আবার চেষ্টা করো।"
      ]);
    } finally {
      L(false);
    }
  }

  async function changeMood(value: string) {
    D(value);
    localStorage.setItem("maya_mood", value);
    await saveCloudData({ mood: value });
  }

  // Authentication screen
  if (!authReady) {
    return (
      <div style={authPage}>
        <div style={authCard}>
          <h1>✦ Maya AI</h1>
          <p>Loading your personal space...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div style={authPage}>
        <div style={authCard}>
          <h1>✦ Maya<span style={{ color: "#a78bfa" }}>AI</span></h1>
          <p>Your personal AI companion 💜</p>

          <h2>{authMode === "login" ? "Welcome Back!" : "Create Account"}</h2>

          {authMode === "signup" && (
            <input
              style={authInput}
              value={authName}
              onChange={e => setAuthName(e.target.value)}
              placeholder="Your name"
            />
          )}

          <input
            style={authInput}
            type="email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            placeholder="Email address"
          />

          <input
            style={authInput}
            type="password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            placeholder="Password (minimum 6 characters)"
          />

          {authError && (
            <p style={{ color: "#dc2626", fontSize: 13 }}>
              {authError}
            </p>
          )}

          <button
            style={authButton}
            onClick={handleAuth}
            disabled={authLoading}
          >
            <Mail size={17} />
            {authLoading
              ? "Please wait..."
              : authMode === "login" ? "Login" : "Create Account"}
          </button>

          <button
            style={googleButton}
            onClick={googleLogin}
            disabled={authLoading}
          >
            Google দিয়ে Login
          </button>

          <p style={{ marginTop: 20 }}>
            {authMode === "login"
              ? "নতুন ব্যবহারকারী?"
              : "আগে থেকেই অ্যাকাউন্ট আছে?"}
            {" "}
            <button
              style={switchButton}
              onClick={() => {
                setAuthError("");
                setAuthMode(authMode === "login" ? "signup" : "login");
              }}
            >
              {authMode === "login" ? "Sign Up" : "Login"}
            </button>
          </p>
        </div>
      </div>
    );
  }

  if (!dataLoaded) {
    return (
      <div style={authPage}>
        <div style={authCard}>
          <h2>Loading Maya AI... 💜</h2>
        </div>
      </div>
    );
  }

  return (
    <div className={`app ${dark ? "maya-dark" : "maya-light"}`}>

      <aside>
        <div className="logo">✦ maya<span>ai</span></div>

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
          <button onClick={logout}>
            <LogOut size={17} /> Logout
          </button>
        </div>
      </aside>

      <main>
        <header>
          <b>✦ Maya AI</b>
          <span>{user.email}</span>

          <button
            className="menu-toggle"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            {menuOpen ? <X /> : <Menu />}
          </button>
        </header>

        {menuOpen && (
          <div className="menu-backdrop" onClick={() => setMenuOpen(false)}>
            <div className="menu-panel" onClick={e => e.stopPropagation()}>
              <div className="menu-heading">
                <b>✦ Maya AI Menu</b>
                <button className="menu-close" onClick={() => setMenuOpen(false)}>
                  <X />
                </button>
              </div>

              <p className="menu-subtitle">Your personal spaces</p>

              {menuItems.map(({ name: item, icon: Icon }) => (
                <button
                  key={item}
                  className={`menu-item ${tab === item ? "selected" : ""}`}
                  onClick={() => openTab(item)}
                >
                  <Icon size={19} />
                  <span>{item}</span>
                </button>
              ))}

              <button className="menu-item" onClick={logout}>
                <LogOut size={19} />
                <span>Logout</span>
              </button>

              <div className="menu-footer">
                Maya AI · Your thoughtful companion 💜
              </div>
            </div>
          </div>
        )}

        {tab === "Home" && (
          <section>
            <small className="eyebrow">YOUR PERSONAL COMPANION</small>
            <h1>Good evening, <em>{name}</em></h1>
            <p>A little space just for you. How are you feeling today?</p>

            <div className="hero">
              <div>
                <small>● MAYA IS HERE</small>
                <h2>Every day is better<br />with a little <em>connection.</em></h2>
                <p>Talk, reflect, dream — I'm right here with you.</p>
                <button className="primary" onClick={() => openTab("Chat")}>
                  Start a conversation <ArrowUp size={16} />
                </button>
              </div>
              <div className="avatar">M</div>
            </div>

            <h3>Your quick spaces</h3>
            <div className="cards">
              <button onClick={() => alert("Music coming soon")}>
                <Music2 /> Music corner
                <small>A song for your mood</small>
              </button>
              <button onClick={() => alert("Study buddy coming soon")}>
                <BookOpen /> Study buddy
                <small>Learn something new</small>
              </button>
              <button onClick={() => openTab("Journal")}>
                <Pencil /> My journal
                <small>Put thoughts into words</small>
              </button>
            </div>

            <div className="cards widgets">
              <div><CloudSun /> 28°<small>Sample weather</small></div>
              <div>
                <CalendarDays /> {new Date().getDate()}
                <small>{new Date().toLocaleDateString(undefined, {
                  month: "long", weekday: "long"
                })}</small>
              </div>
              <button onClick={() => openTab("Mood")}>
                <Heart /> {mood}<small>Your mood</small>
              </button>
            </div>
          </section>
        )}

        {tab === "Chat" && (
          <section className="feature">
            <h1>Let's <em>talk</em></h1>
            <div className="chat">
              {chat.map((x, i) => (
                <p key={i} className={x.startsWith("You:") ? "you" : ""}>{x}</p>
              ))}
              {loading && <p>Maya: Thinking... 💜</p>}
            </div>
            <div className="composer">
              <input
                value={msg}
                onChange={e => M(e.target.value)}
                onKeyDown={e => e.key === "Enter" && send()}
                placeholder="Message Maya..."
                disabled={loading}
              />
              <button onClick={send} disabled={loading || !msg.trim()}>
                <Send />
              </button>
            </div>
            <small>{loading ? "Maya is thinking..." : "Maya AI · Live connection"}</small>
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
                onChange={e => {
                  const file = e.target.files?.[0];
                  if (file) I(URL.createObjectURL(file));
                }}
              />
              {img && <img src={img} alt="Selected" />}
            </label>
            <p>Image analysis requires an AI vision service.</p>
          </section>
        )}

        {tab === "Voice" && (
          <section className="feature">
            <h1>Talk to <em>Maya</em></h1>
            <div className="orb">M</div>
            <p>Voice input</p>
            <button className="primary" onClick={() => {
              const R = (window as any).webkitSpeechRecognition;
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
            }}>
              <Mic /> Start voice input
            </button>
          </section>
        )}

        {tab === "Memories" && (
          <section className="feature">
            <h1>Your <em>Memories</em> 💜</h1>
            <p>Your personal memories are saved to your Firebase account.</p>

            <div className="memory-editor">
              <h3>Add New Memory</h3>
              <textarea
                value={memoryText}
                onChange={e => setMemoryText(e.target.value)}
                placeholder="Write something you want Maya to remember..."
              />
              <button className="primary" onClick={saveMemory}>
                <Heart size={18} /> Save Memory 💜
              </button>
            </div>

            <h3>Your Saved Memories ({memories.length})</h3>

            {memories.length === 0 ? (
              <div className="memory-empty">
                <BookHeart size={40} />
                <p>No memories saved yet.</p>
              </div>
            ) : memories.map((memory, index) => (
              <article className="memory-card" key={index}>
                <div className="memory-content">
                  <BookHeart size={20} />
                  <p>{memory}</p>
                </div>
                <button className="memory-delete" onClick={() => deleteMemory(index)}>
                  <Trash2 size={17} /> Delete
                </button>
              </article>
            ))}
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
            <button className="primary" onClick={saveJournal}>Save entry 💜</button>
            {entries.map((x, i) => <article key={i}>{x}</article>)}
          </section>
        )}

        {tab === "Mood" && (
          <section className="feature">
            <h1>How are you <em>feeling?</em></h1>
            <div className="moods">
              {["Happy", "Calm", "Loved", "Okay", "Tired", "Sad"].map(x => (
                <button
                  key={x}
                  className={mood === x ? "chosen" : ""}
                  onClick={() => changeMood(x)}
                >
                  {x}
                </button>
              ))}
            </div>
            <p>Your mood: {mood}</p>
          </section>
        )}

        {tab === "Profile" && (
          <section className="feature profile-page">
            <h1>My <em>Profile</em></h1>
            <div className="profile-avatar">
              {avatar ? <img src={avatar} alt="Profile" /> : <UserCircle size={76} />}
            </div>

            <label className="primary profile-upload">
              <Camera size={18} /> Change profile photo
              <input
                type="file"
                accept="image/*"
                onChange={e => changePhoto(e.target.files?.[0])}
              />
            </label>

            <label className="field-label">Your name</label>
            <input
              className="profile-input"
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="Enter your name"
            />

            <label className="field-label">About you</label>
            <textarea
              value={bio}
              onChange={e => setBio(e.target.value)}
              placeholder="Write about yourself..."
            />

            <p className="profile-preview">Welcome, {name || "Maya AI user"} 💜</p>

            <button className="primary save-profile" onClick={saveProfile}>
              <Heart size={18} /> Save Profile 💜
            </button>

            <p>{user.email}</p>
            <button className="primary" onClick={logout}>
              <LogOut size={18} /> Logout
            </button>
          </section>
        )}

        {tab === "Settings" && (
          <section className="feature">
            <h1>App <em>Settings</em></h1>

            <div className="setting-card">
              <div className="setting-icon">{dark ? <Moon /> : <Sun />}</div>
              <div className="setting-info">
                <b>Appearance</b>
                <small>{dark ? "Dark theme" : "Light theme"}</small>
              </div>
              <button
                className="setting-action"
                onClick={() => {
                  const next = !dark;
                  setDark(next);
                  localStorage.setItem("maya_theme", next ? "dark" : "light");
                }}
              >
                {dark ? "Light" : "Dark"}
              </button>
            </div>

            <div className="setting-card">
              <div className="setting-icon"><UserCircle /></div>
              <div className="setting-info">
                <b>Account</b>
                <small>{user.email}</small>
              </div>
              <button className="setting-action" onClick={logout}>Logout</button>
            </div>

            <div className="setting-card">
              <div className="setting-icon"><MessageCircle /></div>
              <div className="setting-info">
                <b>Chat history</b>
                <small>Clear messages from this session</small>
              </div>
              <button
                className="setting-action danger"
                onClick={() => {
                  if (window.confirm("Clear all chat messages?")) {
                    C(["Maya: Hello! I'm Maya. How can I help you?"]);
                  }
                }}
              >
                <Trash2 size={16} /> Clear
              </button>
            </div>

            <p className="settings-note">Maya AI Settings · More options coming soon.</p>
          </section>
        )}

        <footer>Maya AI · A thoughtful space, just for you</footer>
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

const authPage: React.CSSProperties = {
  minHeight: "100vh",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  padding: 20,
  background: "linear-gradient(135deg,#1e1634,#4b286c,#17142c)",
  color: "#fff",
  fontFamily: "Arial,sans-serif"
};

const authCard: React.CSSProperties = {
  width: "100%",
  maxWidth: 390,
  padding: 28,
  borderRadius: 22,
  background: "rgba(255,255,255,0.10)",
  border: "1px solid rgba(255,255,255,0.2)",
  textAlign: "center",
  boxSizing: "border-box"
};

const authInput: React.CSSProperties = {
  width: "100%",
  padding: 14,
  margin: "8px 0",
  borderRadius: 10,
  border: "1px solid #ddd",
  boxSizing: "border-box",
  fontSize: 15
};

const authButton: React.CSSProperties = {
  width: "100%",
  padding: 14,
  marginTop: 12,
  border: 0,
  borderRadius: 10,
  background: "#a78bfa",
  color: "#201536",
  fontWeight: 700,
  display: "flex",
  gap: 8,
  justifyContent: "center",
  alignItems: "center"
};

const googleButton: React.CSSProperties = {
  ...authButton,
  background: "#fff",
  color: "#222"
};

const switchButton: React.CSSProperties = {
  background: "transparent",
  color: "#c4b5fd",
  border: 0,
  fontWeight: 700,
  cursor: "pointer"
};
