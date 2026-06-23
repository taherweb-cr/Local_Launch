"use client";

import { useMemo, useState } from "react";

type Job = {
  id: number;
  title: string;
  company: string;
  category: string;
  budget: string;
  level: string;
  location: string;
  description: string;
  skills: string[];
  posted: string;
  featured: boolean;
};

type Freelancer = {
  id: number;
  name: string;
  role: string;
  level: string;
  country: string;
  projects: number;
  rating: number;
  skills: string[];
  bio: string;
  pro: boolean;
};

const initialJobs: Job[] = [
  {
    id: 1,
    title: "Landing page para barbería",
    company: "Barbería Nova",
    category: "Web",
    budget: "$120 - $250",
    level: "Junior",
    location: "Remoto",
    description:
      "Necesitamos una página moderna con WhatsApp, galería, servicios y ubicación.",
    skills: ["HTML", "CSS", "React", "Tailwind"],
    posted: "Hoy",
    featured: true,
  },
  {
    id: 2,
    title: "Rediseño de portafolio personal",
    company: "Cliente independiente",
    category: "Diseño",
    budget: "$50 - $100",
    level: "Principiante",
    location: "Remoto",
    description:
      "Busco alguien que mejore mi portafolio y lo deje más profesional.",
    skills: ["UI", "Figma", "CSS"],
    posted: "Ayer",
    featured: false,
  },
  {
    id: 3,
    title: "Dashboard simple para ventas",
    company: "Mini Market CR",
    category: "App",
    budget: "$180 - $400",
    level: "Junior+",
    location: "Costa Rica / Remoto",
    description:
      "Sistema básico para registrar ventas, productos y ver estadísticas simples.",
    skills: ["Next.js", "TypeScript", "Supabase"],
    posted: "Hace 2 días",
    featured: true,
  },
];

const initialFreelancers: Freelancer[] = [
  {
    id: 1,
    name: "Khardan S.",
    role: "Frontend Developer",
    level: "Junior",
    country: "Costa Rica",
    projects: 8,
    rating: 4.8,
    skills: ["Next.js", "React", "Tailwind", "HTML", "CSS"],
    bio: "Construyo landing pages rápidas para negocios locales y proyectos web con estilo moderno.",
    pro: true,
  },
  {
    id: 2,
    name: "Sofía M.",
    role: "Diseñadora UI",
    level: "Principiante",
    country: "México",
    projects: 5,
    rating: 4.6,
    skills: ["Figma", "Branding", "Landing Pages"],
    bio: "Diseño interfaces limpias para emprendimientos, marcas personales y tiendas pequeñas.",
    pro: false,
  },
  {
    id: 3,
    name: "Leo R.",
    role: "Full Stack Junior",
    level: "Junior+",
    country: "Colombia",
    projects: 12,
    rating: 4.9,
    skills: ["React", "Node", "PostgreSQL", "APIs"],
    bio: "Creo MVPs simples, dashboards y herramientas internas para negocios pequeños.",
    pro: true,
  },
];

const categories = ["Todos", "Web", "App", "Diseño", "IA", "Soporte", "Marketing"];

export default function JuniorHubPage() {
  const [jobs, setJobs] = useState<Job[]>(initialJobs);
  const [freelancers] = useState<Freelancer[]>(initialFreelancers);
  const [activeTab, setActiveTab] = useState<"jobs" | "talent" | "pricing">("jobs");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("Todos");
  const [showPostJob, setShowPostJob] = useState(false);
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);
  const [applicationSent, setApplicationSent] = useState(false);

  const [newJob, setNewJob] = useState({
    title: "",
    company: "",
    category: "Web",
    budget: "",
    level: "Junior",
    location: "Remoto",
    description: "",
    skills: "",
    featured: false,
  });

  const filteredJobs = useMemo(() => {
    return jobs
      .filter((job) => category === "Todos" || job.category === category)
      .filter((job) => {
        const text = `${job.title} ${job.company} ${job.description} ${job.skills.join(" ")}`.toLowerCase();
        return text.includes(search.toLowerCase());
      })
      .sort((a, b) => Number(b.featured) - Number(a.featured));
  }, [jobs, search, category]);

  function addJob() {
    if (!newJob.title || !newJob.company || !newJob.budget || !newJob.description) {
      alert("Rellena título, empresa, presupuesto y descripción. No estamos invocando espíritus para adivinarlo 😭");
      return;
    }

    const job: Job = {
      id: Date.now(),
      title: newJob.title,
      company: newJob.company,
      category: newJob.category,
      budget: newJob.budget,
      level: newJob.level,
      location: newJob.location,
      description: newJob.description,
      skills: newJob.skills
        .split(",")
        .map((skill) => skill.trim())
        .filter(Boolean),
      posted: "Ahora",
      featured: newJob.featured,
    };

    setJobs([job, ...jobs]);
    setShowPostJob(false);
    setNewJob({
      title: "",
      company: "",
      category: "Web",
      budget: "",
      level: "Junior",
      location: "Remoto",
      description: "",
      skills: "",
      featured: false,
    });
  }

  function applyToJob(job: Job) {
    setSelectedJob(job);
    setApplicationSent(false);
  }

  return (
    <main className="min-h-screen bg-slate-950 text-white">
      <section className="relative overflow-hidden border-b border-white/10 bg-[radial-gradient(circle_at_top_left,#2563eb55,transparent_35%),radial-gradient(circle_at_top_right,#a855f755,transparent_35%)] px-6 py-8">
        <nav className="mx-auto flex max-w-7xl items-center justify-between">
          <div>
            <p className="text-sm font-black uppercase tracking-[0.35em] text-blue-300">JuniorHub</p>
            <h1 className="text-2xl font-black">Freelance para juniors</h1>
          </div>

          <button
            onClick={() => setShowPostJob(true)}
            className="rounded-full bg-white px-5 py-3 font-black text-slate-950 shadow-xl transition hover:scale-105"
          >
            Publicar proyecto
          </button>
        </nav>

        <div className="mx-auto grid max-w-7xl gap-10 py-16 lg:grid-cols-[1.1fr_.9fr] lg:items-center">
          <div>
            <span className="rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm font-bold text-blue-100 backdrop-blur">
              Gratis para freelancers, simple para empresas
            </span>
            <h2 className="mt-6 max-w-4xl text-5xl font-black leading-none tracking-tight md:text-7xl">
              Consigue tu primer trabajo sin tener 5 años de experiencia inventada.
            </h2>
            <p className="mt-6 max-w-2xl text-lg text-slate-300">
              Un marketplace para estudiantes, autodidactas y juniors que sí tienen proyectos,
              aunque todavía no tengan un CV bendecido por Recursos Humanos, esa criatura mitológica.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <button
                onClick={() => setActiveTab("jobs")}
                className="rounded-full bg-blue-500 px-6 py-4 font-black text-white transition hover:bg-blue-400"
              >
                Ver proyectos
              </button>
              <button
                onClick={() => setActiveTab("talent")}
                className="rounded-full border border-white/20 px-6 py-4 font-black text-white transition hover:bg-white/10"
              >
                Ver talento
              </button>
            </div>
          </div>

          <div className="rounded-[2rem] border border-white/10 bg-white/10 p-6 shadow-2xl backdrop-blur">
            <div className="grid gap-4 sm:grid-cols-3">
              <Stat number="0%" label="comisión inicial" />
              <Stat number="$10" label="empresas pro" />
              <Stat number="3" label="proyectos gratis" />
            </div>
            <div className="mt-5 rounded-3xl bg-slate-950/80 p-5">
              <p className="text-sm font-bold uppercase tracking-[0.25em] text-blue-300">Modelo</p>
              <p className="mt-2 text-slate-300">
                Empieza gratis. Luego ganas con ofertas destacadas, planes para empresas y perfiles Pro.
                Básicamente capitalismo, pero sin arrancarle el alma al freelancer desde el día uno.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-8">
        <div className="mb-8 flex flex-wrap gap-3">
          <TabButton active={activeTab === "jobs"} onClick={() => setActiveTab("jobs")}>Proyectos</TabButton>
          <TabButton active={activeTab === "talent"} onClick={() => setActiveTab("talent")}>Freelancers</TabButton>
          <TabButton active={activeTab === "pricing"} onClick={() => setActiveTab("pricing")}>Cómo gana dinero</TabButton>
        </div>

        {activeTab === "jobs" && (
          <div>
            <div className="mb-6 rounded-[2rem] border border-white/10 bg-white/5 p-5">
              <div className="grid gap-4 md:grid-cols-[1fr_220px]">
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Buscar por React, landing, diseño, dashboard..."
                  className="rounded-2xl border border-white/10 bg-slate-900 p-4 text-white outline-none focus:border-blue-400"
                />
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="rounded-2xl border border-white/10 bg-slate-900 p-4 text-white outline-none focus:border-blue-400"
                >
                  {categories.map((item) => (
                    <option key={item}>{item}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid gap-5">
              {filteredJobs.map((job) => (
                <JobCard key={job.id} job={job} onApply={() => applyToJob(job)} />
              ))}
            </div>
          </div>
        )}

        {activeTab === "talent" && (
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {freelancers.map((freelancer) => (
              <FreelancerCard key={freelancer.id} freelancer={freelancer} />
            ))}
          </div>
        )}

        {activeTab === "pricing" && <PricingSection />}
      </section>

      {showPostJob && (
        <Modal onClose={() => setShowPostJob(false)} title="Publicar proyecto">
          <div className="grid gap-4">
            <input className="input" placeholder="Título del proyecto" value={newJob.title} onChange={(e) => setNewJob({ ...newJob, title: e.target.value })} />
            <input className="input" placeholder="Nombre de empresa o cliente" value={newJob.company} onChange={(e) => setNewJob({ ...newJob, company: e.target.value })} />
            <div className="grid gap-4 md:grid-cols-2">
              <select className="input" value={newJob.category} onChange={(e) => setNewJob({ ...newJob, category: e.target.value })}>
                {categories.filter((c) => c !== "Todos").map((item) => <option key={item}>{item}</option>)}
              </select>
              <input className="input" placeholder="Presupuesto. Ej: $100 - $250" value={newJob.budget} onChange={(e) => setNewJob({ ...newJob, budget: e.target.value })} />
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              <select className="input" value={newJob.level} onChange={(e) => setNewJob({ ...newJob, level: e.target.value })}>
                <option>Principiante</option>
                <option>Junior</option>
                <option>Junior+</option>
                <option>Intermedio</option>
              </select>
              <input className="input" placeholder="Ubicación" value={newJob.location} onChange={(e) => setNewJob({ ...newJob, location: e.target.value })} />
            </div>
            <input className="input" placeholder="Skills separadas por coma. Ej: React, CSS, Figma" value={newJob.skills} onChange={(e) => setNewJob({ ...newJob, skills: e.target.value })} />
            <textarea className="input min-h-32" placeholder="Describe lo que necesitas" value={newJob.description} onChange={(e) => setNewJob({ ...newJob, description: e.target.value })} />
            <label className="flex items-center gap-3 rounded-2xl bg-slate-900 p-4">
              <input type="checkbox" checked={newJob.featured} onChange={(e) => setNewJob({ ...newJob, featured: e.target.checked })} />
              <span>Destacar oferta, futuro cobro de $5</span>
            </label>
            <button onClick={addJob} className="rounded-2xl bg-blue-500 p-4 font-black text-white hover:bg-blue-400">
              Publicar ahora
            </button>
          </div>
        </Modal>
      )}

      {selectedJob && (
        <Modal onClose={() => setSelectedJob(null)} title={`Aplicar a: ${selectedJob.title}`}>
          {!applicationSent ? (
            <div className="grid gap-4">
              <input className="input" placeholder="Tu nombre" />
              <input className="input" placeholder="Tu portafolio o GitHub" />
              <textarea
                className="input min-h-32"
                placeholder="Mensaje corto. Ej: Hola, puedo hacer esta landing en 3 días. Tengo experiencia con React y Tailwind."
              />
              <button onClick={() => setApplicationSent(true)} className="rounded-2xl bg-green-500 p-4 font-black text-slate-950 hover:bg-green-400">
                Enviar aplicación
              </button>
            </div>
          ) : (
            <div className="rounded-3xl bg-green-500/10 p-6 text-green-200">
              <h3 className="text-2xl font-black">Aplicación enviada ✅</h3>
              <p className="mt-2">Esto en versión real se guardaría en base de datos y avisaría a la empresa por email.</p>
            </div>
          )}
        </Modal>
      )}

      <style jsx global>{`
        .input {
          width: 100%;
          border-radius: 1rem;
          border: 1px solid rgba(255,255,255,.12);
          background: #020617;
          padding: 1rem;
          color: white;
          outline: none;
        }
        .input:focus { border-color: #60a5fa; }
      `}</style>
    </main>
  );
}

function Stat({ number, label }: { number: string; label: string }) {
  return (
    <div className="rounded-3xl bg-white p-5 text-slate-950">
      <strong className="text-3xl font-black">{number}</strong>
      <p className="text-sm font-bold text-slate-500">{label}</p>
    </div>
  );
}

function TabButton({ active, children, onClick }: { active: boolean; children: React.ReactNode; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className={`rounded-full px-5 py-3 font-black transition ${
        active ? "bg-white text-slate-950" : "border border-white/10 bg-white/5 text-white hover:bg-white/10"
      }`}
    >
      {children}
    </button>
  );
}

function JobCard({ job, onApply }: { job: Job; onApply: () => void }) {
  return (
    <article className="rounded-[2rem] border border-white/10 bg-white/5 p-6 shadow-2xl transition hover:border-blue-400/60 hover:bg-white/10">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex flex-wrap gap-2">
            {job.featured && <span className="rounded-full bg-yellow-400 px-3 py-1 text-xs font-black text-slate-950">Destacada</span>}
            <span className="rounded-full bg-blue-500/20 px-3 py-1 text-xs font-bold text-blue-200">{job.category}</span>
            <span className="rounded-full bg-purple-500/20 px-3 py-1 text-xs font-bold text-purple-200">{job.level}</span>
          </div>
          <h3 className="mt-4 text-2xl font-black">{job.title}</h3>
          <p className="mt-1 text-slate-400">{job.company} · {job.location} · {job.posted}</p>
        </div>
        <div className="text-right">
          <p className="text-2xl font-black text-green-300">{job.budget}</p>
          <p className="text-sm text-slate-400">Presupuesto</p>
        </div>
      </div>

      <p className="mt-4 text-slate-300">{job.description}</p>

      <div className="mt-5 flex flex-wrap gap-2">
        {job.skills.map((skill) => (
          <span key={skill} className="rounded-full border border-white/10 px-3 py-1 text-sm text-slate-300">{skill}</span>
        ))}
      </div>

      <button onClick={onApply} className="mt-6 rounded-2xl bg-white px-5 py-3 font-black text-slate-950 transition hover:scale-105">
        Aplicar gratis
      </button>
    </article>
  );
}

function FreelancerCard({ freelancer }: { freelancer: Freelancer }) {
  return (
    <article className="rounded-[2rem] border border-white/10 bg-white/5 p-6 shadow-2xl">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-2xl font-black">{freelancer.name}</h3>
          <p className="text-blue-200">{freelancer.role}</p>
          <p className="text-sm text-slate-400">{freelancer.country} · {freelancer.level}</p>
        </div>
        {freelancer.pro && <span className="rounded-full bg-blue-500 px-3 py-1 text-xs font-black">PRO</span>}
      </div>

      <p className="mt-4 text-slate-300">{freelancer.bio}</p>

      <div className="mt-5 grid grid-cols-2 gap-3">
        <div className="rounded-2xl bg-slate-900 p-4">
          <strong className="text-xl">{freelancer.projects}</strong>
          <p className="text-sm text-slate-400">proyectos</p>
        </div>
        <div className="rounded-2xl bg-slate-900 p-4">
          <strong className="text-xl">⭐ {freelancer.rating}</strong>
          <p className="text-sm text-slate-400">rating</p>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap gap-2">
        {freelancer.skills.map((skill) => (
          <span key={skill} className="rounded-full border border-white/10 px-3 py-1 text-sm text-slate-300">{skill}</span>
        ))}
      </div>

      <button className="mt-6 w-full rounded-2xl border border-white/10 p-3 font-black hover:bg-white/10">
        Ver perfil
      </button>
    </article>
  );
}

function PricingSection() {
  return (
    <div className="grid gap-5 lg:grid-cols-3">
      <Plan
        title="Freelancer Gratis"
        price="$0"
        items={["Aplicar a proyectos", "Perfil básico", "3 proyectos en portafolio", "Sin comisión inicial"]}
      />
      <Plan
        title="Empresa Pro"
        price="$10/mes"
        highlighted
        items={["Publicar proyectos ilimitados", "Ver freelancers destacados", "Filtros avanzados", "Soporte prioritario"]}
      />
      <Plan
        title="Destacar oferta"
        price="$5"
        items={["Oferta arriba por 7 días", "Más visibilidad", "Etiqueta destacada", "Ideal para urgencias"]}
      />
    </div>
  );
}

function Plan({ title, price, items, highlighted = false }: { title: string; price: string; items: string[]; highlighted?: boolean }) {
  return (
    <article className={`rounded-[2rem] border p-6 shadow-2xl ${highlighted ? "border-blue-400 bg-blue-500 text-white" : "border-white/10 bg-white/5"}`}>
      <h3 className="text-2xl font-black">{title}</h3>
      <p className="mt-4 text-5xl font-black">{price}</p>
      <ul className="mt-6 grid gap-3">
        {items.map((item) => (
          <li key={item}>✅ {item}</li>
        ))}
      </ul>
    </article>
  );
}

function Modal({ title, children, onClose }: { title: string; children: React.ReactNode; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/70 p-4 backdrop-blur">
      <div className="max-h-[90vh] w-full max-w-2xl overflow-auto rounded-[2rem] border border-white/10 bg-slate-950 p-6 shadow-2xl">
        <div className="mb-5 flex items-center justify-between gap-4">
          <h2 className="text-2xl font-black">{title}</h2>
          <button onClick={onClose} className="rounded-full bg-white px-4 py-2 font-black text-slate-950">X</button>
        </div>
        {children}
      </div>
    </div>
  );
}
