"use client";

import { useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";

type Role = "junior" | "company";
type Tab = "home" | "profile" | "jobs" | "applied" | "messages" | "discover";
type Provider = "google" | "apple";

type Session = {
  name: string;
  email: string;
  provider: Provider;
  role: Role;
};

type Question = {
  id: number;
  text: string;
};

type Job = {
  id: number;
  title: string;
  company: string;
  companyOwnerEmail: string;
  category: string;
  budget: string;
  location: string;
  level: string;
  description: string;
  skills: string[];
  questions: Question[];
};

type Profile = {
  name: string;
  role: string;
  location: string;
  experience: string;
  workedBefore: string;
  bio: string;
  languages: string;
  frameworks: string;
  tools: string;
  english: string;
  availability: string;
  github: string;
  portfolio: string;
  linkedin: string;
  photoUrl: string;
  cvName: string;
  cvUrl: string;
};

type Application = {
  id: number;
  jobId: number;
  jobTitle: string;
  company: string;
  companyOwnerEmail: string;
  applicantEmail: string;
  applicantName: string;
  applicantRole: string;
  applicantGithub: string;
  applicantPortfolio: string;
  cvName: string;
  answers: { question: string; answer: string }[];
  status: "Sent" | "Reviewed" | "Contacted";
};

type ChatReply = {
  id: number;
  from: Role;
  text: string;
  createdAt: string;
};

type Message = {
  id: number;
  applicationId: number;
  company: string;
  companyOwnerEmail: string;
  applicantEmail: string;
  applicantName: string;
  jobTitle: string;
  text: string;
  from: Role;
  createdAt: string;
  replies: ChatReply[];
};

const categories = ["Todos", "Web", "App", "Diseño", "IA", "Soporte"];

const starterJobs: Job[] = [
  {
    id: 1,
    title: "Landing page para barbería",
    company: "Barbería Nova",
    companyOwnerEmail: "demo-company@juniorhub.app",
    category: "Web",
    budget: "$120 - $250",
    location: "Remoto",
    level: "Junior",
    description: "Landing moderna con WhatsApp, servicios, galería y ubicación.",
    skills: ["HTML", "CSS", "React", "Tailwind"],
    questions: [
      { id: 1, text: "¿Has creado landing pages antes?" },
      { id: 2, text: "¿Cuánto tardarías en entregar una primera versión?" },
      { id: 3, text: "Comparte un proyecto similar si tienes uno." },
    ],
  },
  {
    id: 2,
    title: "Dashboard simple para ventas",
    company: "Mini Market CR",
    companyOwnerEmail: "demo-company@juniorhub.app",
    category: "App",
    budget: "$180 - $400",
    location: "Costa Rica / Remoto",
    level: "Junior+",
    description: "Sistema básico para registrar productos, ventas y estadísticas simples.",
    skills: ["Next.js", "TypeScript", "Supabase"],
    questions: [
      { id: 1, text: "¿Has trabajado con bases de datos?" },
      { id: 2, text: "¿Qué stack usarías para este proyecto?" },
    ],
  },
  {
    id: 3,
    title: "Rediseño de portafolio",
    company: "Cliente independiente",
    companyOwnerEmail: "demo-company@juniorhub.app",
    category: "Diseño",
    budget: "$50 - $100",
    location: "Remoto",
    level: "Principiante",
    description: "Mejorar un portafolio personal y hacerlo más profesional.",
    skills: ["CSS", "UI", "Responsive Design"],
    questions: [{ id: 1, text: "¿Puedes mostrar un proyecto visual?" }],
  },
];

const emptyProfile: Profile = {
  name: "",
  role: "",
  location: "",
  experience: "< 1 Year",
  workedBefore: "No, but I have built personal projects.",
  bio: "",
  languages: "",
  frameworks: "",
  tools: "",
  english: "B1",
  availability: "Part-time / Remote",
  github: "",
  portfolio: "",
  linkedin: "",
  photoUrl: "",
  cvName: "",
  cvUrl: "",
};

function readStorage<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;

  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    localStorage.removeItem(key);
    return fallback;
  }
}

function saveStorage<T>(key: string, value: T) {
  if (typeof window === "undefined") return;

  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.error(`No se pudo guardar ${key}`, error);
  }
}

function userKey(email: string, key: string) {
  return `juniorHub:${email}:${key}`;
}

function normalizeEmail(email: string) {
  return email.trim().toLowerCase();
}

export default function Page() {
  const [loading, setLoading] = useState(true);
  const [session, setSession] = useState<Session | null>(null);
  const [selectedRole, setSelectedRole] = useState<Role>("junior");
  const [loginName, setLoginName] = useState("");
  const [loginEmail, setLoginEmail] = useState("");
  const role: Role = session?.role || "junior";

  const [tab, setTab] = useState<Tab>("home");
  const [jobs, setJobs] = useState<Job[]>(starterJobs);
  const [applications, setApplications] = useState<Application[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);

  const [profile, setProfile] = useState<Profile>(emptyProfile);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("Todos");

  const [selectedJob, setSelectedJob] = useState<Job | null>(null);
  const [answers, setAnswers] = useState<Record<number, string>>({});

  const [showPostJob, setShowPostJob] = useState(false);
  const [selectedApplication, setSelectedApplication] = useState<Application | null>(null);
  const [companyMessage, setCompanyMessage] = useState("");
  const [replyDrafts, setReplyDrafts] = useState<Record<number, string>>({});

  const [newJob, setNewJob] = useState({
    title: "",
    company: "",
    category: "Web",
    budget: "",
    location: "Remoto",
    level: "Junior",
    description: "",
    skills: "",
    questions: "",
  });

  useEffect(() => {
    const savedSession = readStorage<Session | null>("juniorHubSession", null);

    setJobs(readStorage<Job[]>("juniorHubJobs", starterJobs));
    setApplications(readStorage<Application[]>("juniorHubApplications", []));
    setMessages(readStorage<Message[]>("juniorHubMessages", []));

    if (savedSession) {
      setSession(savedSession);
      setLoginName(savedSession.name);
      setLoginEmail(savedSession.email);
      setTab(savedSession.role === "junior" ? "home" : "jobs");
      setProfile(readStorage<Profile>(userKey(savedSession.email, "profile"), emptyProfile));
    }

    setLoading(false);
  }, []);

  useEffect(() => {
    if (loading) return;
    saveStorage("juniorHubJobs", jobs);
  }, [jobs, loading]);

  useEffect(() => {
    if (loading) return;
    saveStorage("juniorHubApplications", applications);
  }, [applications, loading]);

  useEffect(() => {
    if (loading) return;
    saveStorage("juniorHubMessages", messages);
  }, [messages, loading]);

  useEffect(() => {
    if (loading || !session) return;
    saveStorage(userKey(session.email, "profile"), profile);
  }, [profile, loading, session]);

  const completion = getCompletion(profile);

  const visibleJobs = useMemo(() => {
    if (role === "company" && session) {
      return jobs.filter((job) => job.companyOwnerEmail === session.email);
    }

    return jobs;
  }, [jobs, role, session]);

  const filteredJobs = useMemo(() => {
    return visibleJobs.filter((job) => {
      const matchesCategory = category === "Todos" || job.category === category;
      const text = `${job.title} ${job.company} ${job.description} ${job.skills.join(" ")}`.toLowerCase();
      return matchesCategory && text.includes(search.toLowerCase());
    });
  }, [visibleJobs, search, category]);

  const myApplications = useMemo(() => {
    if (!session) return [];

    if (role === "junior") {
      return applications.filter((application) => application.applicantEmail === session.email);
    }

    return applications.filter((application) => application.companyOwnerEmail === session.email);
  }, [applications, session, role]);

  const visibleMessages = useMemo(() => {
    if (!session) return [];

    if (role === "junior") {
      return messages.filter((message) => message.applicantEmail === session.email);
    }

    return messages.filter((message) => message.companyOwnerEmail === session.email);
  }, [messages, session, role]);

  function login(provider: Provider) {
    const cleanName = loginName.trim();
    const cleanEmail = normalizeEmail(loginEmail);

    if (!cleanName || !cleanEmail) {
      alert("Pon nombre y correo antes de iniciar sesión 😭");
      return;
    }

    const newSession: Session = {
      name: cleanName,
      email: cleanEmail,
      provider,
      role: selectedRole,
    };

    saveStorage("juniorHubSession", newSession);
    setSession(newSession);
    setProfile(readStorage<Profile>(userKey(cleanEmail, "profile"), emptyProfile));
    setTab(selectedRole === "junior" ? "home" : "jobs");
  }

  function logout() {
    localStorage.removeItem("juniorHubSession");
    setSession(null);
    setProfile(emptyProfile);
    setLoginName("");
    setLoginEmail("");
    setSelectedRole("junior");
    setTab("home");
  }

  function updateProfile(field: keyof Profile, value: string) {
    setProfile((current) => ({ ...current, [field]: value }));
  }

  function uploadPhoto(file?: File) {
    if (!file) return;

    const reader = new FileReader();

    reader.onload = () => {
      updateProfile("photoUrl", String(reader.result));
    };

    reader.readAsDataURL(file);
  }

  function uploadCV(file?: File) {
    if (!file) return;

    setProfile((current) => ({
      ...current,
      cvName: file.name,
      cvUrl: "",
    }));
  }

  function startApply(job: Job) {
    setSelectedJob(job);
    setAnswers({});
  }

  function submitApplication() {
    if (!selectedJob || !session) return;

    if (!profile.name || !profile.role || !profile.github) {
      alert("Completa nombre, rol y GitHub antes de aplicar 😭");
      setSelectedJob(null);
      setTab("profile");
      return;
    }

    const alreadyApplied = applications.some(
      (application) => application.jobId === selectedJob.id && application.applicantEmail === session.email
    );

    if (alreadyApplied) {
      alert("Ya aplicaste a este trabajo, campeón. No spameemos como bot de crypto 😭");
      setSelectedJob(null);
      setTab("applied");
      return;
    }

    const application: Application = {
      id: Date.now(),
      jobId: selectedJob.id,
      jobTitle: selectedJob.title,
      company: selectedJob.company,
      companyOwnerEmail: selectedJob.companyOwnerEmail,
      applicantEmail: session.email,
      applicantName: profile.name,
      applicantRole: profile.role,
      applicantGithub: profile.github,
      applicantPortfolio: profile.portfolio,
      cvName: profile.cvName,
      status: "Sent",
      answers: selectedJob.questions.map((question) => ({
        question: question.text,
        answer: answers[question.id] || "No answer provided",
      })),
    };

    setApplications((current) => [application, ...current]);
    setSelectedJob(null);
    setTab("applied");
  }

  function publishJob() {
    if (!session) return;

    if (!newJob.title || !newJob.company || !newJob.description) {
      alert("Rellena título, empresa y descripción.");
      return;
    }

    const job: Job = {
      id: Date.now(),
      title: newJob.title,
      company: newJob.company,
      companyOwnerEmail: session.email,
      category: newJob.category,
      budget: newJob.budget || "Por definir",
      location: newJob.location,
      level: newJob.level,
      description: newJob.description,
      skills: listFromComma(newJob.skills),
      questions: newJob.questions
        .split("\n")
        .map((item) => item.trim())
        .filter(Boolean)
        .map((text, index) => ({ id: index + 1, text })),
    };

    setJobs((current) => [job, ...current]);
    setShowPostJob(false);
    setNewJob({
      title: "",
      company: "",
      category: "Web",
      budget: "",
      location: "Remoto",
      level: "Junior",
      description: "",
      skills: "",
      questions: "",
    });
  }

  function sendMessage() {
    if (!selectedApplication || !companyMessage.trim()) return;

    const message: Message = {
      id: Date.now(),
      applicationId: selectedApplication.id,
      company: selectedApplication.company,
      companyOwnerEmail: selectedApplication.companyOwnerEmail,
      applicantEmail: selectedApplication.applicantEmail,
      applicantName: selectedApplication.applicantName,
      jobTitle: selectedApplication.jobTitle,
      text: companyMessage.trim(),
      from: "company",
      createdAt: new Date().toLocaleString(),
      replies: [],
    };

    setMessages((current) => [message, ...current]);
    setApplications((current) =>
      current.map((application) =>
        application.id === selectedApplication.id ? { ...application, status: "Contacted" } : application
      )
    );

    setCompanyMessage("");
    setSelectedApplication(null);
    setTab("messages");
  }

  function sendChatReply(messageId: number) {
    const text = replyDrafts[messageId]?.trim();

    if (!text) return;

    setMessages((current) =>
      current.map((message) =>
        message.id === messageId
          ? {
              ...message,
              replies: [
                ...message.replies,
                {
                  id: Date.now(),
                  from: role,
                  text,
                  createdAt: new Date().toLocaleString(),
                },
              ],
            }
          : message
      )
    );

    setReplyDrafts((current) => ({
      ...current,
      [messageId]: "",
    }));
  }

  if (loading) {
    return (
      <main className="grid min-h-screen place-items-center bg-slate-100 text-slate-950">
        <Panel title="JuniorHub" description="Cargando, porque hasta un demo necesita drama técnico.">
          <p className="text-slate-500">Espere tantito.</p>
        </Panel>
      </main>
    );
  }

  if (!session) {
    return (
      <main className="min-h-screen bg-slate-100 p-6 text-slate-950">
        <section className="mx-auto grid min-h-[90vh] max-w-6xl place-items-center">
          <div className="w-full overflow-hidden rounded-[2rem] border bg-white shadow-xl">
            <div className="grid lg:grid-cols-2">
              <div className="bg-slate-950 p-10 text-white">
                <p className="text-sm font-black uppercase tracking-[0.35em] text-blue-300">JuniorHub</p>
                <h1 className="mt-6 text-5xl font-black leading-tight">Elige cómo quieres usar la plataforma</h1>
                <p className="mt-5 text-slate-300">
                  El rol queda guardado después del login. Nada de cambiar de junior a empresa como político en campaña.
                </p>

                <div className="mt-8 grid gap-4">
                  <RoleButton
                    active={selectedRole === "junior"}
                    title="Busco trabajo"
                    text="Crea perfil, sube CV, aplica a trabajos y recibe mensajes de empresas."
                    onClick={() => setSelectedRole("junior")}
                  />
                  <RoleButton
                    active={selectedRole === "company"}
                    title="Busco trabajadores"
                    text="Publica trabajos, crea preguntas y contacta candidatos que ya aplicaron."
                    onClick={() => setSelectedRole("company")}
                  />
                </div>
              </div>

              <div className="p-10">
                <h2 className="text-3xl font-black">Iniciar sesión</h2>
                <p className="mt-2 text-slate-500">
                  Login simulado para demo. Pon nombre y correo para probar cuentas diferentes.
                </p>

                <div className="mt-8 grid gap-4">
                  <input
                    className="input-light"
                    placeholder="Tu nombre"
                    value={loginName}
                    onChange={(event) => setLoginName(event.target.value)}
                  />

                  <input
                    className="input-light"
                    placeholder="Tu correo"
                    type="email"
                    value={loginEmail}
                    onChange={(event) => setLoginEmail(event.target.value)}
                  />

                  <button onClick={() => login("google")} className="rounded-2xl border bg-white p-4 font-black hover:bg-slate-50">
                    G · Continuar con Google
                  </button>
                  <button onClick={() => login("apple")} className="rounded-2xl bg-slate-950 p-4 font-black text-white hover:bg-slate-800">
                     · Continuar con Apple
                  </button>
                </div>

                <div className="mt-8 rounded-2xl bg-slate-100 p-5">
                  <p className="text-sm font-black uppercase text-slate-400">Tipo de cuenta</p>
                  <p className="mt-2 text-xl font-black">
                    {selectedRole === "junior" ? "Junior buscando trabajo" : "Empresa buscando trabajadores"}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <style jsx global>{`
          .input-light {
            width: 100%;
            border-radius: 1rem;
            border: 1px solid #dbe3ef;
            background: white;
            padding: 1rem;
            color: #0f172a;
            outline: none;
          }
          .input-light:focus {
            border-color: #2563eb;
            box-shadow: 0 0 0 4px rgba(37, 99, 235, 0.12);
          }
          .input-light::placeholder {
            color: #94a3b8;
          }
        `}</style>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-100 text-slate-950">
      <div className="flex min-h-screen">
        <aside className="hidden w-28 border-r bg-white p-4 md:block">
          <div className="mb-8 grid place-items-center">
            <div className="grid h-12 w-12 place-items-center rounded-2xl bg-slate-950 font-black text-white">JH</div>
          </div>

          <nav className="grid gap-3">
            <SideButton active={tab === "home"} onClick={() => setTab("home")} icon="⌂">Home</SideButton>
            {role === "junior" && <SideButton active={tab === "profile"} onClick={() => setTab("profile")} icon="♙">Profile</SideButton>}
            <SideButton active={tab === "jobs"} onClick={() => setTab("jobs")} icon="▣">Jobs</SideButton>
            {role === "junior" && <SideButton active={tab === "applied"} onClick={() => setTab("applied")} icon="▭">Applied</SideButton>}
            <SideButton active={tab === "messages"} onClick={() => setTab("messages")} icon="◌">Messages</SideButton>
            <SideButton active={tab === "discover"} onClick={() => setTab("discover")} icon="◈">Discover</SideButton>
          </nav>
        </aside>

        <section className="flex-1">
          <header className="sticky top-0 z-30 border-b bg-white/90 backdrop-blur">
            <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6 py-5">
              <div>
                <p className="text-sm font-black uppercase tracking-[0.35em] text-blue-600">JuniorHub</p>
                <h1 className="text-2xl font-black">{role === "junior" ? "Panel para juniors" : "Panel para empresas"}</h1>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <div className="rounded-full bg-slate-100 px-4 py-2 text-sm font-bold text-slate-600">
                  {session.name} · {session.email} · {role === "junior" ? "Junior" : "Empresa"}
                </div>

                {role === "company" && (
                  <button onClick={() => setShowPostJob(true)} className="rounded-full bg-blue-600 px-5 py-3 font-black text-white">
                    Publicar trabajo
                  </button>
                )}

                <button onClick={logout} className="rounded-full border px-4 py-2 text-sm font-black text-slate-600 hover:bg-slate-100">
                  Salir
                </button>
              </div>
            </div>
          </header>

          <div className="mx-auto max-w-7xl p-6">
            {tab === "home" && (
              <Home role={role} completion={completion} jobs={visibleJobs.length} applications={myApplications.length} messages={visibleMessages.length} setTab={setTab} />
            )}

            {tab === "profile" && role === "junior" && (
              <ProfileView profile={profile} completion={completion} updateProfile={updateProfile} uploadPhoto={uploadPhoto} uploadCV={uploadCV} />
            )}

            {tab === "jobs" && (
              <JobsView
                role={role}
                search={search}
                setSearch={setSearch}
                category={category}
                setCategory={setCategory}
                jobs={filteredJobs}
                applications={applications}
                startApply={startApply}
                setShowPostJob={setShowPostJob}
                setSelectedApplication={setSelectedApplication}
                sessionEmail={session.email}
              />
            )}

            {tab === "applied" && role === "junior" && <Applied applications={myApplications} />}
            {tab === "messages" && (
              <Messages
                role={role}
                messages={visibleMessages}
                replyDrafts={replyDrafts}
                setReplyDrafts={setReplyDrafts}
                sendChatReply={sendChatReply}
              />
            )}
            {tab === "discover" && <Discover role={role} setTab={setTab} />}
          </div>
        </section>
      </div>

      {selectedJob && (
        <Modal title={`Aplicar a ${selectedJob.title}`} onClose={() => setSelectedJob(null)}>
          <div className="grid gap-5">
            <InfoBox title={selectedJob.company} text="Responde las preguntas de la empresa." />

            {selectedJob.questions.length > 0 ? (
              selectedJob.questions.map((question) => (
                <Field key={question.id} label={question.text}>
                  <textarea
                    className="input-light min-h-28"
                    value={answers[question.id] || ""}
                    onChange={(event) => setAnswers({ ...answers, [question.id]: event.target.value })}
                    placeholder="Escribe tu respuesta..."
                  />
                </Field>
              ))
            ) : (
              <p className="rounded-2xl bg-slate-100 p-4">Esta empresa no agregó preguntas.</p>
            )}

            <button onClick={submitApplication} className="rounded-2xl bg-blue-600 p-4 font-black text-white">Enviar aplicación</button>
          </div>
        </Modal>
      )}

      {showPostJob && (
        <Modal title="Publicar trabajo" onClose={() => setShowPostJob(false)}>
          <div className="grid gap-4">
            <input className="input-light" placeholder="Título del trabajo" value={newJob.title} onChange={(event) => setNewJob({ ...newJob, title: event.target.value })} />
            <input className="input-light" placeholder="Empresa" value={newJob.company} onChange={(event) => setNewJob({ ...newJob, company: event.target.value })} />

            <div className="grid gap-4 md:grid-cols-2">
              <select className="input-light" value={newJob.category} onChange={(event) => setNewJob({ ...newJob, category: event.target.value })}>
                {categories.filter((item) => item !== "Todos").map((item) => <option key={item}>{item}</option>)}
              </select>
              <input className="input-light" placeholder="Presupuesto" value={newJob.budget} onChange={(event) => setNewJob({ ...newJob, budget: event.target.value })} />
            </div>

            <input className="input-light" placeholder="Ubicación" value={newJob.location} onChange={(event) => setNewJob({ ...newJob, location: event.target.value })} />
            <input className="input-light" placeholder="Nivel" value={newJob.level} onChange={(event) => setNewJob({ ...newJob, level: event.target.value })} />
            <textarea className="input-light min-h-32" placeholder="Descripción" value={newJob.description} onChange={(event) => setNewJob({ ...newJob, description: event.target.value })} />
            <input className="input-light" placeholder="Skills separadas por coma" value={newJob.skills} onChange={(event) => setNewJob({ ...newJob, skills: event.target.value })} />
            <textarea className="input-light min-h-32" placeholder="Preguntas para el candidato, una por línea" value={newJob.questions} onChange={(event) => setNewJob({ ...newJob, questions: event.target.value })} />
            <button onClick={publishJob} className="rounded-2xl bg-blue-600 p-4 font-black text-white">Publicar</button>
          </div>
        </Modal>
      )}

      {selectedApplication && (
        <Modal title={`Contactar a ${selectedApplication.applicantName}`} onClose={() => setSelectedApplication(null)}>
          <div className="grid gap-5">
            <InfoBox title={selectedApplication.jobTitle} text="Solo puedes contactar juniors que ya aplicaron." />
            <textarea className="input-light min-h-36" placeholder="Escribe el mensaje de la empresa..." value={companyMessage} onChange={(event) => setCompanyMessage(event.target.value)} />
            <button onClick={sendMessage} className="rounded-2xl bg-blue-600 p-4 font-black text-white">Enviar mensaje</button>
          </div>
        </Modal>
      )}

      <style jsx global>{`
        .input-light {
          width: 100%;
          border-radius: 1rem;
          border: 1px solid #dbe3ef;
          background: white;
          padding: 1rem;
          color: #0f172a;
          outline: none;
        }
        .input-light:focus {
          border-color: #2563eb;
          box-shadow: 0 0 0 4px rgba(37, 99, 235, 0.12);
        }
        .input-light::placeholder {
          color: #94a3b8;
        }
      `}</style>
    </main>
  );
}

function RoleButton({ active, title, text, onClick }: { active: boolean; title: string; text: string; onClick: () => void }) {
  return (
    <button onClick={onClick} className={`rounded-2xl border p-5 text-left transition ${active ? "border-blue-400 bg-blue-500/20" : "border-white/10 bg-white/5 hover:bg-white/10"}`}>
      <h2 className="text-2xl font-black">{title}</h2>
      <p className="mt-2 text-slate-300">{text}</p>
    </button>
  );
}

function Home({ role, completion, jobs, applications, messages, setTab }: { role: Role; completion: number; jobs: number; applications: number; messages: number; setTab: (tab: Tab) => void }) {
  return (
    <div className="grid gap-6">
      <section className="rounded-[2rem] bg-slate-950 p-8 text-white">
        <h2 className="max-w-4xl text-5xl font-black leading-tight">
          {role === "junior" ? "Crea tu perfil, aplica a trabajos y deja que empresas te contacten." : "Publica trabajos, agrega preguntas y contacta candidatos que ya aplicaron."}
        </h2>
        <p className="mt-5 max-w-2xl text-lg text-slate-300">
          {role === "junior" ? "JuniorHub ayuda a juniors a mostrar CV, portafolio, GitHub y respuestas." : "JuniorHub ayuda a empresas a filtrar juniors con formularios personalizados."}
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          {role === "junior" && <button onClick={() => setTab("profile")} className="rounded-full bg-white px-6 py-4 font-black text-slate-950">Completar perfil</button>}
          <button onClick={() => setTab("jobs")} className="rounded-full border border-white/20 px-6 py-4 font-black">Ver trabajos</button>
        </div>
      </section>

      <section className="grid gap-5 md:grid-cols-4">
        {role === "junior" && <Metric title="Perfil" value={`${completion}%`} text="Completado" />}
        <Metric title="Trabajos" value={String(jobs)} text={role === "junior" ? "Disponibles" : "Publicados por ti"} />
        <Metric title="Aplicaciones" value={String(applications)} text={role === "junior" ? "Enviadas" : "Recibidas"} />
        <Metric title="Mensajes" value={String(messages)} text="Activos" />
      </section>
    </div>
  );
}

function ProfileView({ profile, completion, updateProfile, uploadPhoto, uploadCV }: { profile: Profile; completion: number; updateProfile: (field: keyof Profile, value: string) => void; uploadPhoto: (file?: File) => void; uploadCV: (file?: File) => void }) {
  const skills = listFromComma(`${profile.languages},${profile.frameworks},${profile.tools}`);

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_420px]">
      <section className="grid gap-6">
        <Panel title="Profile basics" description="El junior llena su información desde cero.">
          <div className="grid gap-4 md:grid-cols-2">
            <Field label="Nombre completo"><input className="input-light" placeholder="Ej: Khardan Sequeira" value={profile.name} onChange={(event) => updateProfile("name", event.target.value)} /></Field>
            <Field label="Rol principal"><input className="input-light" placeholder="Ej: Frontend Developer" value={profile.role} onChange={(event) => updateProfile("role", event.target.value)} /></Field>
            <Field label="Ubicación"><input className="input-light" placeholder="Ej: Limón, Costa Rica" value={profile.location} onChange={(event) => updateProfile("location", event.target.value)} /></Field>
            <Field label="Experiencia">
              <select className="input-light" value={profile.experience} onChange={(event) => updateProfile("experience", event.target.value)}>
                <option>&lt; 1 Year</option>
                <option>1 Year</option>
                <option>1-2 Years</option>
                <option>2+ Years</option>
              </select>
            </Field>
          </div>

          <Field label="Bio profesional"><textarea className="input-light min-h-36" placeholder="Cuenta qué haces, qué sabes y qué proyectos has construido." value={profile.bio} onChange={(event) => updateProfile("bio", event.target.value)} /></Field>

          <Field label="¿Ya has trabajado antes?">
            <select className="input-light" value={profile.workedBefore} onChange={(event) => updateProfile("workedBefore", event.target.value)}>
              <option>No, but I have built personal projects.</option>
              <option>No, but I have freelance-style projects.</option>
              <option>Yes, I have freelance experience.</option>
              <option>Yes, I have internship experience.</option>
              <option>Yes, I have professional experience.</option>
            </select>
          </Field>
        </Panel>

        <Panel title="Skills" description="Lenguajes, frameworks y herramientas.">
          <div className="grid gap-4 md:grid-cols-2">
            <Field label="Lenguajes"><input className="input-light" placeholder="JavaScript, TypeScript, HTML, CSS" value={profile.languages} onChange={(event) => updateProfile("languages", event.target.value)} /></Field>
            <Field label="Frameworks"><input className="input-light" placeholder="React, Next.js, Tailwind CSS" value={profile.frameworks} onChange={(event) => updateProfile("frameworks", event.target.value)} /></Field>
            <Field label="Herramientas"><input className="input-light" placeholder="Git, GitHub, Vercel, Figma" value={profile.tools} onChange={(event) => updateProfile("tools", event.target.value)} /></Field>
            <Field label="Inglés">
              <select className="input-light" value={profile.english} onChange={(event) => updateProfile("english", event.target.value)}>
                <option>A1</option>
                <option>A2</option>
                <option>B1</option>
                <option>B2</option>
                <option>C1</option>
                <option>C2</option>
              </select>
            </Field>
          </div>
        </Panel>

        <Panel title="Links and CV" description="Subida de foto, CV y enlaces.">
          <div className="grid gap-4 md:grid-cols-2">
            <Field label="GitHub"><input className="input-light" placeholder="https://github.com/username" value={profile.github} onChange={(event) => updateProfile("github", event.target.value)} /></Field>
            <Field label="Portafolio"><input className="input-light" placeholder="https://portfolio.vercel.app" value={profile.portfolio} onChange={(event) => updateProfile("portfolio", event.target.value)} /></Field>
            <Field label="LinkedIn"><input className="input-light" placeholder="https://linkedin.com/in/username" value={profile.linkedin} onChange={(event) => updateProfile("linkedin", event.target.value)} /></Field>
            <Field label="Disponibilidad">
              <select className="input-light" value={profile.availability} onChange={(event) => updateProfile("availability", event.target.value)}>
                <option>Part-time / Remote</option>
                <option>Full-time / Remote</option>
                <option>Freelance projects</option>
                <option>Internship</option>
                <option>Open to anything</option>
              </select>
            </Field>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <Field label="Subir foto"><input type="file" accept="image/*" className="input-light" onChange={(event) => uploadPhoto(event.target.files?.[0])} /></Field>
            <Field label="Subir CV"><input type="file" accept=".pdf,.doc,.docx" className="input-light" onChange={(event) => uploadCV(event.target.files?.[0])} /></Field>
          </div>

          {profile.cvName && <div className="rounded-2xl bg-green-50 p-4 font-bold text-green-700">CV cargado: {profile.cvName}</div>}
        </Panel>
      </section>

      <aside className="h-fit rounded-[2rem] border bg-white p-5 shadow-sm">
        <div className="mb-5 flex items-center justify-between">
          <h3 className="text-xl font-black">Vista pública</h3>
          <span className="rounded-full bg-blue-50 px-3 py-1 text-sm font-black text-blue-600">{completion}%</span>
        </div>

        <div className="rounded-[1.5rem] border p-5">
          <div className="flex items-start gap-4">
            {profile.photoUrl ? <img src={profile.photoUrl} alt="Profile" className="h-16 w-16 rounded-2xl object-cover" /> : <div className="grid h-16 w-16 place-items-center rounded-2xl bg-slate-950 font-black text-white">{profile.name ? profile.name.charAt(0).toUpperCase() : "?"}</div>}
            <div>
              <h4 className="text-2xl font-black">{profile.name || "Nombre del junior"}</h4>
              <p className="font-bold text-blue-600">{profile.role || "Rol principal"}</p>
              <p className="text-sm text-slate-500">{profile.location || "Ubicación"} · {profile.experience}</p>
            </div>
          </div>

          <p className="mt-5 text-slate-700">{profile.bio || "Aquí aparecerá la bio profesional del junior."}</p>
          <InfoBox title="Experience" text={profile.workedBefore} />

          <div className="mt-5">
            <p className="mb-3 text-sm font-black uppercase text-slate-400">Skills</p>
            <div className="flex flex-wrap gap-2">{skills.length ? skills.map((skill) => <Chip key={skill}>{skill}</Chip>) : <p className="text-sm text-slate-500">Sin skills todavía.</p>}</div>
          </div>

          <div className="mt-6 grid gap-3">
            {profile.github && <a href={profile.github} target="_blank" rel="noopener noreferrer" className="rounded-xl bg-slate-950 p-3 text-center font-black text-white">GitHub</a>}
            {profile.portfolio && <a href={profile.portfolio} target="_blank" rel="noopener noreferrer" className="rounded-xl bg-blue-600 p-3 text-center font-black text-white">Portafolio</a>}
            {profile.cvName && <div className="rounded-xl border p-3 text-center font-black">CV: {profile.cvName}</div>}
          </div>
        </div>
      </aside>
    </div>
  );
}

function JobsView({ role, search, setSearch, category, setCategory, jobs, applications, startApply, setShowPostJob, setSelectedApplication, sessionEmail }: { role: Role; search: string; setSearch: (value: string) => void; category: string; setCategory: (value: string) => void; jobs: Job[]; applications: Application[]; startApply: (job: Job) => void; setShowPostJob: (value: boolean) => void; setSelectedApplication: (application: Application) => void; sessionEmail: string }) {
  return (
    <div className="grid gap-6">
      <section className="rounded-[2rem] border bg-white p-6 shadow-sm">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-3xl font-black">Jobs</h2>
            <p className="text-slate-500">{role === "junior" ? "Busca trabajos y aplica respondiendo preguntas." : "Publica trabajos y revisa candidatos."}</p>
          </div>
          {role === "company" && <button onClick={() => setShowPostJob(true)} className="rounded-full bg-blue-600 px-5 py-3 font-black text-white">Publicar trabajo</button>}
        </div>
        <div className="grid gap-4 md:grid-cols-[1fr_220px]">
          <input className="input-light" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Buscar React, landing, dashboard..." />
          <select className="input-light" value={category} onChange={(event) => setCategory(event.target.value)}>{categories.map((item) => <option key={item}>{item}</option>)}</select>
        </div>
      </section>

      <section className="grid gap-5">
        {jobs.map((job) => {
          const applicants = applications.filter((application) => application.jobId === job.id && application.companyOwnerEmail === sessionEmail);
          const alreadyApplied = applications.some((application) => application.jobId === job.id && application.applicantEmail === sessionEmail);

          return (
            <article key={job.id} className="rounded-[2rem] border bg-white p-6 shadow-sm">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="flex flex-wrap gap-2"><Chip>{job.category}</Chip><Chip>{job.level}</Chip></div>
                  <h3 className="mt-4 text-2xl font-black">{job.title}</h3>
                  <p className="text-slate-500">{job.company} · {job.location}</p>
                </div>
                <div className="text-right"><p className="text-2xl font-black text-green-600">{job.budget}</p><p className="text-sm text-slate-500">Presupuesto</p></div>
              </div>

              <p className="mt-4 text-slate-700">{job.description}</p>
              <div className="mt-5 flex flex-wrap gap-2">{job.skills.map((skill) => <Chip key={skill}>{skill}</Chip>)}</div>
              <div className="mt-5 rounded-2xl bg-slate-50 p-4"><p className="font-black">Preguntas</p><ul className="mt-2 grid gap-2 text-sm text-slate-600">{job.questions.length ? job.questions.map((question) => <li key={question.id}>• {question.text}</li>) : <li>Esta empresa no agregó preguntas.</li>}</ul></div>

              <div className="mt-6">
                {role === "junior" ? (
                  <button disabled={alreadyApplied} onClick={() => startApply(job)} className={`rounded-2xl px-5 py-3 font-black text-white ${alreadyApplied ? "bg-slate-400" : "bg-slate-950"}`}>
                    {alreadyApplied ? "Ya aplicaste" : "Aplicar"}
                  </button>
                ) : (
                  <span className="rounded-2xl bg-slate-100 px-5 py-3 font-black text-slate-600">{applicants.length} candidatos</span>
                )}
              </div>

              {role === "company" && applicants.length > 0 && (
                <div className="mt-6 grid gap-3">
                  <h4 className="font-black">Candidatos</h4>
                  {applicants.map((application) => (
                    <div key={application.id} className="rounded-2xl border p-4">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <p className="font-black">{application.applicantName}</p>
                          <p className="text-sm text-slate-500">{application.applicantRole}</p>
                          <p className="text-sm text-slate-500">{application.applicantEmail}</p>
                          <p className="text-sm text-slate-500">Estado: {application.status}</p>
                          {application.cvName && <p className="text-sm text-slate-500">CV: {application.cvName}</p>}
                        </div>
                        <button onClick={() => setSelectedApplication(application)} className="rounded-xl bg-blue-600 px-4 py-3 font-black text-white">Enviar mensaje</button>
                      </div>
                      <div className="mt-4 grid gap-3">{application.answers.map((answer, index) => <div key={index} className="rounded-xl bg-slate-50 p-3"><p className="text-sm font-black text-slate-500">{answer.question}</p><p className="mt-1 text-slate-700">{answer.answer}</p></div>)}</div>
                    </div>
                  ))}
                </div>
              )}
            </article>
          );
        })}

        {!jobs.length && <Empty title="Sin trabajos" text="No hay trabajos para mostrar con estos filtros." />}
      </section>
    </div>
  );
}

function Applied({ applications }: { applications: Application[] }) {
  return <Panel title="Applied" description="Aquí ves a cuáles trabajos aplicaste.">{applications.length ? applications.map((application) => <div key={application.id} className="rounded-2xl border p-5"><div className="flex flex-wrap items-center justify-between gap-3"><div><h3 className="text-xl font-black">{application.jobTitle}</h3><p className="text-slate-500">{application.company}</p></div><span className="rounded-full bg-blue-50 px-4 py-2 text-sm font-black text-blue-600">{application.status}</span></div></div>) : <Empty title="No has aplicado todavía" text="Ve a Jobs y aplica." />}</Panel>;
}

function Messages({ role, messages, replyDrafts, setReplyDrafts, sendChatReply }: { role: Role; messages: Message[]; replyDrafts: Record<number, string>; setReplyDrafts: (value: Record<number, string>) => void; sendChatReply: (messageId: number) => void }) {
  return (
    <Panel title="Messages" description={role === "junior" ? "Aquí puedes responder mensajes de empresas." : "Aquí puedes seguir conversaciones con candidatos."}>
      {messages.length ? messages.map((message) => (
        <div key={message.id} className="rounded-2xl border p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h3 className="text-xl font-black">{message.company}</h3>
              <p className="text-sm text-slate-500">{message.jobTitle}</p>
              {role === "company" && <p className="text-sm text-slate-500">Candidato: {message.applicantName}</p>}
            </div>
            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-black text-slate-500">{message.createdAt}</span>
          </div>

          <div className="mt-5 rounded-2xl bg-blue-50 p-4">
            <p className="text-xs font-black uppercase text-blue-600">Empresa</p>
            <p className="mt-2 text-slate-800">{message.text}</p>
          </div>

          {message.replies.length > 0 && (
            <div className="mt-4 grid gap-3">
              {message.replies.map((reply) => (
                <div key={reply.id} className={`rounded-2xl p-4 ${reply.from === "junior" ? "bg-slate-100" : "bg-blue-50"}`}>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-xs font-black uppercase text-slate-500">{reply.from === "junior" ? "Trabajador" : "Empresa"}</p>
                    <p className="text-xs font-bold text-slate-400">{reply.createdAt}</p>
                  </div>
                  <p className="mt-2 text-slate-800">{reply.text}</p>
                </div>
              ))}
            </div>
          )}

          <div className="mt-5 grid gap-3">
            <textarea
              className="input-light min-h-28"
              placeholder={role === "junior" ? "Responder como trabajador..." : "Responder como empresa..."}
              value={replyDrafts[message.id] || ""}
              onChange={(event) => setReplyDrafts({ ...replyDrafts, [message.id]: event.target.value })}
            />
            <button onClick={() => sendChatReply(message.id)} className="rounded-2xl bg-slate-950 px-5 py-3 font-black text-white">
              {role === "junior" ? "Responder como trabajador" : "Responder como empresa"}
            </button>
          </div>
        </div>
      )) : <Empty title="Sin mensajes" text="Cuando una empresa contacte a un candidato, aparecerá aquí." />}
    </Panel>
  );
}

function Discover({ role, setTab }: { role: Role; setTab: (tab: Tab) => void }) {
  return (
    <div className="grid gap-5 md:grid-cols-3">
      {role === "junior" && <DiscoverCard title="Completa tu perfil" text="Agrega nombre, rol, GitHub, CV y portafolio." button="Ir al perfil" onClick={() => setTab("profile")} />}
      <DiscoverCard title={role === "junior" ? "Busca trabajos" : "Publica trabajos"} text={role === "junior" ? "Aplica a proyectos con preguntas personalizadas." : "Crea ofertas y agrega preguntas."} button="Ver trabajos" onClick={() => setTab("jobs")} />
      <DiscoverCard title="Mensajes" text={role === "junior" ? "Las empresas pueden contactarte después de aplicar." : "Solo puedes contactar candidatos que ya aplicaron."} button="Ver mensajes" onClick={() => setTab("messages")} />
    </div>
  );
}

function SideButton({ active, onClick, icon, children }: { active: boolean; onClick: () => void; icon: string; children: ReactNode }) {
  return <button onClick={onClick} className={`grid place-items-center gap-1 rounded-2xl px-2 py-4 text-xs font-bold transition ${active ? "bg-blue-50 text-blue-600" : "text-slate-500 hover:bg-slate-50"}`}><span className="text-2xl">{icon}</span><span>{children}</span></button>;
}

function Panel({ title, description, children }: { title: string; description: string; children: ReactNode }) {
  return <section className="rounded-[2rem] border bg-white p-6 shadow-sm"><h2 className="text-2xl font-black">{title}</h2><p className="mt-2 text-slate-500">{description}</p><div className="mt-6 grid gap-5">{children}</div></section>;
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return <label className="grid gap-2"><span className="font-bold">{label}</span>{children}</label>;
}

function Metric({ title, value, text }: { title: string; value: string; text: string }) {
  return <div className="rounded-[2rem] border bg-white p-6 shadow-sm"><p className="text-sm font-black uppercase text-slate-400">{title}</p><p className="mt-3 text-4xl font-black">{value}</p><p className="mt-1 text-slate-500">{text}</p></div>;
}

function DiscoverCard({ title, text, button, onClick }: { title: string; text: string; button: string; onClick: () => void }) {
  return <div className="rounded-[2rem] border bg-white p-6 shadow-sm"><h3 className="text-xl font-black">{title}</h3><p className="mt-2 text-slate-500">{text}</p><button onClick={onClick} className="mt-5 rounded-xl bg-slate-950 px-4 py-3 font-black text-white">{button}</button></div>;
}

function InfoBox({ title, text }: { title: string; text: string }) {
  return <div className="mt-5 rounded-2xl bg-slate-50 p-4"><p className="text-sm font-black uppercase text-slate-400">{title}</p><p className="mt-2 text-slate-700">{text}</p></div>;
}

function Chip({ children }: { children: ReactNode }) {
  return <span className="rounded-full bg-slate-100 px-3 py-1 text-sm font-bold text-slate-600">{children}</span>;
}

function Empty({ title, text }: { title: string; text: string }) {
  return <div className="rounded-2xl border border-dashed p-8 text-center"><h3 className="text-xl font-black">{title}</h3><p className="mt-2 text-slate-500">{text}</p></div>;
}

function Modal({ title, children, onClose }: { title: string; children: ReactNode; onClose: () => void }) {
  return <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/60 p-4 backdrop-blur"><div className="max-h-[90vh] w-full max-w-2xl overflow-auto rounded-[2rem] bg-white p-6 shadow-2xl"><div className="mb-5 flex items-center justify-between gap-4"><h2 className="text-2xl font-black">{title}</h2><button onClick={onClose} className="rounded-full bg-slate-950 px-4 py-2 font-black text-white">X</button></div>{children}</div></div>;
}

function listFromComma(text: string) {
  return text.split(",").map((item) => item.trim()).filter(Boolean);
}

function getCompletion(profile: Profile) {
  const fields = [profile.name, profile.role, profile.location, profile.bio, profile.languages, profile.frameworks, profile.github, profile.cvName, profile.availability, profile.english];
  return Math.round((fields.filter(Boolean).length / fields.length) * 100);
}
