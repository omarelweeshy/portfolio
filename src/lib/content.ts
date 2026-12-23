// All copy and links live here. Edit this file to update the site.

export const profile = {
  name: "Omar Ashraf",
  role: "AI & Automation Engineer",
  location: "Cairo, Egypt",
  timeZone: "Africa/Cairo",
  email: "omarelweshyy@gmail.com",
  github: "https://github.com/omarelweeshy",
  linkedin: "https://www.linkedin.com/in/omar-ashraf-a3575625a",
};

export const siteUrl = "https://omarelweeshy.vercel.app";

export const statement =
  "I automate routine work, forecast what comes next and make long documents easy to search. A person always has the last word.";

/** "image" uses a real screenshot; "forecast" draws the project's own output; the others are drawings, labelled "Illustration". */
export type Visual = "image" | "forecast" | "receptionist" | "vision";
export const isDrawing = ({ visual }: { visual: Visual }) => visual === "receptionist" || visual === "vision";

export type Kind = "ai" | "automation" | "3d";
export const kinds: { id: Kind; label: string }[] = [
  { id: "ai", label: "AI and data" },
  { id: "automation", label: "Automation and tools" },
  { id: "3d", label: "3D and motion" },
];

export type Shot = { src: string; alt: string; phone?: boolean };

export type Project = {
  slug: string;
  name: string;
  year: string;
  category: string;
  kinds: Kind[];
  /** One line, used under the title and in the project index. */
  tagline: string;
  summary: string;
  stack: string[];
  status: string;
  /** Colour of the light on the project's own page. All from one evening sky, equally bright. */
  tone: string;
  visual: Visual;
  image?: string;
  /** Short silent clip recorded from the running project. */
  video?: string;
  demo?: string;
  demoLabel?: string;
  /** Omit for private repos, so nothing links to a 404. */
  repo?: string;
  /** Shown in the gallery on the home page. */
  featured?: boolean;
  study: {
    problem: string;
    approach: string;
    steps: { title: string; body: string }[];
    numbers: { value: string; label: string }[];
    real: string[];
    limits: string[];
    shots: Shot[];
  };
};

export const projects: Project[] = [
  {
    slug: "docintel",
    name: "DocIntel AI",
    year: "2026",
    category: "Document intelligence / RAG",
    kinds: ["ai"],
    tagline: "Ask your documents a question. Get the answer and the page it came from.",
    summary: "Question answering over PDFs, Word files and text. Every answer shows its source, and it can run on your own machine.",
    stack: ["Python", "FastAPI", "PostgreSQL", "pgvector", "Ollama", "Next.js"],
    status: "Live demo, sample documents",
    tone: "#9dbbf2",
    visual: "image",
    image: "/work/docintel-1.jpg",
    video: "/work/docintel.mp4",
    demo: "https://docintel-ai-psi.vercel.app",
    repo: "https://github.com/omarelweeshy/docintel-ai",
    featured: true,
    study: {
      problem: "Company knowledge sits in long documents nobody has time to read.",
      approach: "DocIntel finds the right passages first, then answers from them. If nothing fits, it says so.",
      steps: [
        { title: "Read", body: "PDF, Word and text files, page by page. Scans go through OCR." },
        { title: "Index", body: "Passages are stored by meaning and by keyword." },
        { title: "Find", body: "Both searches run and their results are merged." },
        { title: "Answer", body: "A local model answers from those passages only." },
        { title: "Cite", body: "Each citation opens the passage it came from." },
      ],
      numbers: [
        { value: "0.67 to 0.88", label: "share of correct answers, first version to best" },
        { value: "157", label: "test questions, including scans and tables" },
        { value: "4.6 s", label: "typical answer time on a 6 GB laptop GPU" },
      ],
      real: [
        "The full version runs on your own machine with Docker.",
        "The code and the test set are public.",
      ],
      limits: [
        "The demo searches three fictional documents and shows passages only. No language model runs in it.",
        "There is no sign-in yet, so keep it on a private server.",
      ],
      shots: [
        { src: "/work/docintel-3.jpg", alt: "The workspace overview" },
        { src: "/work/docintel-m.jpg", alt: "An answer with its source, on a phone", phone: true },
        { src: "/work/docintel-2.jpg", alt: "The document library with three indexed sample files" },
      ],
    },
  },
  {
    slug: "clientflow",
    name: "ClientFlow AI",
    year: "2026",
    category: "Automation / CRM",
    kinds: ["automation", "ai"],
    tagline: "Turns messy enquiries into clear leads. You approve every reply.",
    summary: "Reads new enquiries, scores them and drafts a reply. Nothing is sent until a person approves it.",
    stack: ["Next.js", "FastAPI", "PostgreSQL", "n8n", "Docker"],
    status: "Live demo, fictional data",
    tone: "#f4a392",
    visual: "image",
    image: "/work/clientflow.jpg",
    video: "/work/clientflow.mp4",
    demo: "https://clientflow-ai-eight.vercel.app",
    repo: "https://github.com/omarelweeshy/clientflow-ai",
    featured: true,
    study: {
      problem: "Small teams lose work in their inbox. Enquiries get answered late, twice or never.",
      approach: "AI reads the enquiry. Rules you can edit do the scoring, and a person approves every message.",
      steps: [
        { title: "Capture", body: "Each enquiry is saved first. Repeats are caught." },
        { title: "Extract", body: "Budget, deadline and service become fields. Gaps are marked." },
        { title: "Score", body: "Your rules give a score out of 100." },
        { title: "Approve", body: "A draft reply waits for your approval." },
        { title: "Follow up", body: "Up to two follow-ups, each approved on its own." },
      ],
      numbers: [
        { value: "93", label: "automated tests" },
        { value: "6", label: "n8n workflows, ready to import" },
        { value: "0", label: "messages sent without approval by default" },
      ],
      real: [
        "The Docker version runs the full API, database and schedules.",
        "Approvals, retries and history all work and are tested.",
      ],
      limits: [
        "The demo runs in your browser with invented people and companies.",
        "Live email, HubSpot and Ollama are written but not tested.",
        "My own project, not client work.",
      ],
      shots: [
        { src: "/work/clientflow-1.jpg", alt: "A lead page showing the original enquiry, its score and how it was calculated" },
        { src: "/work/clientflow-m.jpg", alt: "The operations overview on a phone", phone: true },
        { src: "/work/clientflow-2.jpg", alt: "The approval queue with two draft replies waiting" },
        { src: "/work/clientflow-3.jpg", alt: "The lead pipeline with scores and stages" },
      ],
    },
  },
  {
    slug: "forecast",
    name: "Donation Forecast",
    year: "2026",
    category: "Predictive analytics",
    kinds: ["ai"],
    tagline: "How much will come in today, and how sure are we?",
    summary: "A proof of concept for daily donation forecasting, with a dashboard in Arabic and English.",
    stack: ["Python", "XGBoost", "Streamlit", "Pandas"],
    status: "Proof of concept, synthetic data",
    tone: "#f4a672",
    visual: "forecast",
    image: "/work/forecast-days.jpg",
    repo: "https://github.com/omarelweeshy/donations-forecast",
    featured: true,
    study: {
      problem: "A charity plans around money that has not arrived yet, and Ramadan looks nothing like the rest of the year.",
      approach: "The model learns from the calendar and recent days, then adjusts to the current season. Every forecast shows a range.",
      steps: [
        { title: "Load", body: "Daily history from your file, or the sample data." },
        { title: "Describe", body: "25 features per day, such as recent values and season." },
        { title: "Predict", body: "XGBoost gives the forecast, with extra handling for Ramadan." },
        { title: "Update", body: "Money received so far updates the end-of-day estimate." },
        { title: "Check", body: "The last 14 days are held back to test the model." },
      ],
      numbers: [
        { value: "17%", label: "average miss on the 14 test days, sample data" },
        { value: "25", label: "features per day" },
        { value: "2", label: "languages, Arabic and English" },
      ],
      real: [
        "It is based on a dashboard I built for a charity.",
        "You can run it and train it on your own file.",
      ],
      limits: [
        "This is a proof of concept. All amounts are synthetic.",
        "Ramadan is still its weak spot.",
        "There is no hosted demo.",
        "The AI assistant needs your own API key.",
      ],
      shots: [],
    },
  },
  {
    slug: "receptionist",
    name: "Voice Receptionist",
    year: "2026",
    category: "Conversational AI / Arabic",
    kinds: ["ai", "automation"],
    tagline: "Books appointments in Egyptian Arabic, even when the caller mixes in English.",
    summary: "An assistant for clinics, salons and property offices. It answers, books, and hands over to a person when needed.",
    stack: ["Python", "LiveKit", "Claude", "ElevenLabs", "FastAPI"],
    status: "Working prototype, not public",
    tone: "#b3b3f6",
    visual: "receptionist",
    featured: true,
    study: {
      problem: "Egyptians mix Arabic and English in one sentence. Most assistants cannot follow.",
      approach: "I tested the speech, language and voice options on real recordings. A booking is confirmed only after the calendar accepts it.",
      steps: [
        { title: "Listen", body: "Speech becomes text while the caller talks." },
        { title: "Understand", body: "It works out what the caller wants." },
        { title: "Act", body: "It books, moves or cancels in the calendar." },
        { title: "Check", body: "Each reply is checked before it is sent." },
        { title: "Hand over", body: "Urgent or unusual requests go to a person." },
      ],
      numbers: [
        { value: "46 of 47", label: "simulated chats passed, November 2026" },
        { value: "230+", label: "automated tests" },
        { value: "about 4 s", label: "to reply on a call" },
      ],
      real: [
        "Calls work in the browser, and the chat was tested on a real phone.",
        "Booking, handover and the dashboard all work.",
      ],
      limits: [
        "It has no public phone number yet.",
        "The test customers were played by a language model.",
        "Four seconds is still slower than a person.",
      ],
      shots: [],
    },
  },
  {
    slug: "sirab",
    name: "Sirab Expeditions",
    year: "2026",
    category: "Motion design / WebGL",
    kinds: ["3d"],
    tagline: "A desert you scroll into, made entirely in code.",
    summary: "A concept site for a desert expedition company, with moving dunes, a route map and live sound.",
    stack: ["TypeScript", "WebGL / GLSL", "Web Audio", "GSAP", "Vite"],
    status: "Concept site, fictional brand",
    tone: "#ebb678",
    visual: "image",
    image: "/work/sirab.jpg",
    video: "/work/sirab.mp4",
    demo: `${siteUrl}/sirab`,
    demoLabel: "Enter the desert",
    featured: true,
    study: {
      problem: "Travel sites sell the desert with the same stock photos.",
      approach: "This one has no photos, videos or audio files. The dunes, the scenes and the wind are all made in code.",
      steps: [
        { title: "Sink", body: "The camera drops below a dune into the next section." },
        { title: "Choose", body: "Three journeys slide past sideways." },
        { title: "Trace", body: "The route draws itself on the map." },
        { title: "Camp", body: "Stars turn above embers and firelight." },
        { title: "Ask", body: "A sandstorm opens the request form." },
      ],
      numbers: [
        { value: "0", label: "photos, videos or sound files" },
        { value: "7", label: "stops at real coordinates" },
        { value: "1", label: "worm" },
      ],
      real: [
        "It runs live in your browser, on phones too.",
        "The form turns your plan into a WhatsApp message for your friends.",
        "People who prefer less motion get a still version.",
      ],
      limits: [
        "Sirab is fictional and takes no bookings.",
        "The code is private.",
        "Inspired by the Dune films. No film material is used.",
      ],
      shots: [
        { src: "/work/sirab-3.jpg", alt: "The finished route map from Cairo to Siwa" },
        { src: "/work/sirab-m.jpg", alt: "The dune hero on a phone", phone: true },
        { src: "/work/sirab-1.jpg", alt: "Journey cards for the Sand Sea and Gilf Kebir" },
        { src: "/work/sirab-2.jpg", alt: "The route drawing itself halfway across the desert" },
      ],
    },
  },
  {
    slug: "bounty",
    name: "BOUNTY",
    year: "2026",
    category: "Real-time 3D / Browser game",
    kinds: ["3d"],
    tagline: "Build the car. Print the poster. Outrun the police.",
    summary: "Build a car in 3D, print its wanted poster, then outrun the police through a generated city.",
    stack: ["TypeScript", "three.js", "GLSL", "Web Audio", "GSAP"],
    status: "Concept, playable in the browser",
    tone: "#edba6f",
    visual: "image",
    image: "/work/bounty.jpg",
    video: "/work/bounty.mp4",
    demo: `${siteUrl}/bounty`,
    demoLabel: "Enter the garage",
    featured: true,
    study: {
      problem: "Rim and wrap shops sell from a phone gallery, so customers have to imagine the result.",
      approach: "Here you see the parts on the car, then drive it. The parts you pick change how it handles.",
      steps: [
        { title: "Build", body: "Six rims, five finishes, ride height, camber, tint and vinyls." },
        { title: "Share", body: "Send the build as a link or a wanted poster." },
        { title: "Drive", body: "A city with traffic, speed traps and lamp posts you can hit." },
        { title: "Escape", body: "Break the line of sight to lose the police." },
      ],
      numbers: [
        { value: "36", label: "city blocks, generated in code" },
        { value: "5", label: "heat levels" },
        { value: "0", label: "sound files" },
      ],
      real: [
        "The garage, the poster and the chase all work.",
        "You can save builds, or send one to a shop on WhatsApp.",
        "Play with a keyboard, touch or a gamepad.",
      ],
      limits: [
        "Shops cannot add their own rims yet.",
        "BOUNTY is fictional, with no link to any game studio or car maker.",
        "Car model by Eric Chadwick, CC BY 4.0.",
      ],
      shots: [
        { src: "/work/bounty-2.jpg", alt: "The garage with paint colours, finishes and performance stats" },
        { src: "/work/bounty-m.jpg", alt: "The BOUNTY opening screen on a phone", phone: true },
        { src: "/work/bounty-3.jpg", alt: "A pursuit starting on a city street at 135 km/h" },
        { src: "/work/bounty-1.jpg", alt: "A close view of a generated rim" },
      ],
    },
  },
  {
    slug: "nasb-watch",
    name: "Nasb Watch",
    year: "2026",
    category: "Threat intelligence / Open source",
    kinds: ["automation"],
    tagline: "Finds new website names that copy Egyptian banks and wallets.",
    summary: "Reads public certificate logs, scores the lookalikes and leaves a short list for a person to review. Nasb is Arabic for fraud.",
    stack: ["Python", "Certificate Transparency", "SQLite", "RDAP", "STIX 2.1"],
    status: "Open source, early version",
    tone: "#eca1bc",
    visual: "image",
    image: "/work/nasb-watch-1.jpg",
    repo: "https://github.com/omarelweeshy/nasb-watch",
    featured: true,
    study: {
      problem: "A fake bank site often starts with a name that looks almost right.",
      approach: "Websites that use https need a certificate, and certificates are listed in public logs. This tool reads the newest names there and flags the ones that look like Egyptian brands. It never opens a site.",
      steps: [
        { title: "Read", body: "The newest names from a public certificate log." },
        { title: "Compare", body: "Each name is checked against 16 Egyptian brands." },
        { title: "Score", body: "Lookalike letters and words like login add points." },
        { title: "Review", body: "A person marks each site suspicious or clean." },
        { title: "Export", body: "Only sites marked suspicious go into the report." },
      ],
      numbers: [
        { value: "3 million", label: "names checked in one run of 264 seconds" },
        { value: "43", label: "sites from that run left for a person to review" },
        { value: "135", label: "automated tests" },
      ],
      real: [
        "The code is public, with a demo that runs offline.",
        "It connects only to certificate logs and public domain records.",
        "Reports come out as CSV, JSON and STIX 2.1.",
      ],
      limits: [
        "That run read 0.15% of one log, so it misses most new names.",
        "I have not measured how many matches are really fake.",
        "A lookalike name does not prove a scam.",
        "The site names in the pictures are invented.",
      ],
      shots: [
        { src: "/work/nasb-watch-2.jpg", alt: "The result of a real run: 3,003,650 names checked, 43 new sites to review" },
        { src: "/work/nasb-watch-m.jpg", alt: "Invented site names with their scores and the reasons for each", phone: true },
        { src: "/work/nasb-watch-3.jpg", alt: "One invented site marked as suspicious, then exported" },
      ],
    },
  },
  {
    slug: "auditcraft",
    name: "AuditCraft AI",
    year: "2026",
    category: "Audits / Proposals",
    kinds: ["automation"],
    tagline: "Website audits with proof behind every finding.",
    summary: "Checks a website, keeps the evidence, and turns approved findings into a report and proposal.",
    stack: ["TypeScript", "Playwright", "PostgreSQL", "Redis", "Docker"],
    status: "Live demo, recorded evidence",
    tone: "#d2aade",
    visual: "image",
    image: "/work/auditcraft.jpg",
    video: "/work/auditcraft.mp4",
    demo: "https://auditcraft-ai.vercel.app",
    repo: "https://github.com/omarelweeshy/auditcraft-ai",
    study: {
      problem: "Many website audits give a score but never show what was measured.",
      approach: "A browser records what it sees. Findings come from those records, and a person approves each one.",
      steps: [
        { title: "Capture", body: "A browser opens the page at laptop and phone size." },
        { title: "Measure", body: "Speed, accessibility, search, mobile and technical checks." },
        { title: "Explain", body: "Findings are written from the evidence only." },
        { title: "Review", body: "You edit, approve or reject each one." },
        { title: "Propose", body: "Approved findings become a branded PDF." },
      ],
      numbers: [
        { value: "33", label: "checks on the sample page" },
        { value: "6", label: "scored categories" },
        { value: "69", label: "automated tests" },
      ],
      real: [
        "The full flow runs in Docker, from capture to PDF.",
        "Interrupted jobs pick up where they stopped.",
      ],
      limits: [
        "It audits one fictional site. Live scanning is off for now.",
        "Findings use fixed templates, not a language model.",
        "My own project, not client work.",
      ],
      shots: [
        { src: "/work/auditcraft-2.jpg", alt: "Laptop and phone captures of the fictional site being audited" },
        { src: "/work/auditcraft-m.jpg", alt: "The audit workspace on a phone", phone: true },
        { src: "/work/auditcraft-1.jpg", alt: "The evidence ledger with observed and expected values" },
        { src: "/work/auditcraft-3.jpg", alt: "A finding waiting to be approved or rejected" },
      ],
    },
  },
  {
    slug: "sync",
    name: "SYNC Escape Rooms",
    year: "2026",
    category: "Real-time 3D / WebGL",
    kinds: ["3d"],
    tagline: "One stone room, three stories, sixty minutes.",
    summary: "A concept site for an escape room venue. The 3D room changes as you scroll.",
    stack: ["TypeScript", "three.js", "GLSL", "Web Audio", "GSAP"],
    status: "Concept site, fictional venue",
    tone: "#efae75",
    visual: "image",
    image: "/work/sync.jpg",
    video: "/work/sync.mp4",
    demo: `${siteUrl}/sync`,
    demoLabel: "Step inside",
    study: {
      problem: "Escape rooms sell suspense, then show it as a price list.",
      approach: "The page is one 3D room. Scrolling moves the camera and changes the light for each story.",
      steps: [
        { title: "Enter", body: "A candlelit stone room, built from scanned materials." },
        { title: "Shift", body: "The light changes from story to story." },
        { title: "Unlock", body: "The chest opens and the door swings." },
        { title: "Book", body: "Pick a room and a time, then send it on WhatsApp." },
      ],
      numbers: [
        { value: "16", label: "props in the room" },
        { value: "5", label: "lighting moods" },
        { value: "0", label: "sound files" },
      ],
      real: [
        "It runs live in your browser and adapts to slower devices.",
        "The booking steps open WhatsApp with your request filled in.",
        "You can invite your team and add the visit to your calendar.",
      ],
      limits: [
        "SYNC is fictional. Prices and times are samples, and nothing is booked.",
        "The code is private.",
        "3D models and textures from Poly Haven.",
      ],
      shots: [
        { src: "/work/sync-1.jpg", alt: "The Citadel Heist room lit by candles" },
        { src: "/work/sync-m.jpg", alt: "The SYNC opening screen on a phone", phone: true },
        { src: "/work/sync-2.jpg", alt: "The Observatory room in moonlight" },
        { src: "/work/sync-3.jpg", alt: "The exit door with the words One door, Sixty minutes" },
      ],
    },
  },
  {
    slug: "hourmark",
    name: "Hourmark",
    year: "2026",
    category: "Productivity / Web app",
    kinds: ["automation"],
    tagline: "Track your hours and turn them into invoices.",
    summary: "Time tracking and invoicing for one person. No account, and your data stays in your browser.",
    stack: ["JavaScript", "HTML / CSS", "Local storage"],
    status: "Live app, sample data",
    tone: "#f4a485",
    visual: "image",
    image: "/work/hourmark.jpg",
    video: "/work/hourmark.mp4",
    demo: `${siteUrl}/hourmark`,
    demoLabel: "Open the app",
    study: {
      problem: "Freelancers pay monthly for tools built for teams, then copy their hours into invoices by hand.",
      approach: "Hourmark opens at once and needs no account. Once hours are billed, they are locked.",
      steps: [
        { title: "Track", body: "Start a timer or type the hours." },
        { title: "Watch", body: "See your week, your budgets and what is unbilled." },
        { title: "Invoice", body: "Pick a client and dates, then add tax and payment terms." },
        { title: "Keep", body: "Export to CSV, print to PDF or save a backup." },
      ],
      numbers: [
        { value: "0", label: "accounts or trackers" },
        { value: "0", label: "outside packages" },
        { value: "30", label: "automated tests" },
      ],
      real: [
        "It is a complete app. Clear the sample data and use it today.",
        "It finds late invoices and writes the reminder for you.",
      ],
      limits: [
        "Data stays in one browser, so save a backup before you clear it.",
        "It does not send invoices or take payments.",
        "The clients you see first are invented.",
      ],
      shots: [
        { src: "/work/hourmark-1.jpg", alt: "The weekly report with hours by day and by project" },
        { src: "/work/hourmark-m.jpg", alt: "The time screen on a phone", phone: true },
        { src: "/work/hourmark-2.jpg", alt: "Two sample invoices, one draft and one paid" },
        { src: "/work/hourmark-3.jpg", alt: "Three projects with their budgets" },
      ],
    },
  },
  {
    slug: "vision",
    name: "Beyond the Surface",
    year: "2025",
    category: "Computer vision / Research",
    kinds: ["ai"],
    tagline: "Telling skin conditions apart from photos.",
    summary: "Skin image classification with DenseNet201. 94.6% test accuracy. Research, not a medical tool.",
    stack: ["TensorFlow", "Keras", "DenseNet201", "Flutter"],
    status: "Graduation research",
    tone: "#f4a0a5",
    visual: "vision",
    repo: "https://github.com/omarelweeshy/AI-Dermatology-DenseNet201",
    study: {
      problem: "Many skin conditions look alike in photos, and the rare ones have few examples.",
      approach: "Our graduation team trained several networks on the same images, balanced the classes and kept the best one. A Flutter app runs it on a phone.",
      steps: [
        { title: "Prepare", body: "Images are balanced by class, then rotated, flipped and zoomed." },
        { title: "Compare", body: "A plain CNN, ResNet50, EfficientNetB0, VGG16 and DenseNet201." },
        { title: "Tune", body: "DenseNet201 is fine-tuned on skin images." },
        { title: "Test", body: "Results come from images it had not seen." },
      ],
      numbers: [
        { value: "94.6%", label: "test accuracy" },
        { value: "96.4%", label: "validation accuracy" },
        { value: "5", label: "networks compared" },
      ],
      real: [
        "The training code and results are public.",
      ],
      limits: [
        "Do not use it to diagnose anyone.",
        "It was tested on one public image set only.",
        "The picture here is an illustration, not model output.",
      ],
      shots: [],
    },
  },
];

export const projectBySlug = (slug: string) => projects.find((p) => p.slug === slug);
export const nextProject = (slug: string) =>
  projects[(projects.findIndex((p) => p.slug === slug) + 1) % projects.length];
export const previousProject = (slug: string) =>
  projects[(projects.findIndex((p) => p.slug === slug) - 1 + projects.length) % projects.length];

export const services = [
  {
    title: "Workflow automation",
    body: "Intake, approvals and follow-ups that run on their own, with a person in control where it matters.",
    tools: "n8n / Power Automate / Python / APIs",
  },
  {
    title: "Predictive models",
    body: "Forecasts built on your data, tested properly and easy to use.",
    tools: "XGBoost / scikit-learn / TensorFlow",
  },
  {
    title: "Document intelligence",
    body: "Ask your own documents and see the source. It can run on your servers.",
    tools: "RAG / pgvector / Ollama / OpenAI",
  },
  {
    title: "Dashboards & apps",
    body: "Clear dashboards and small tools for non-technical teams.",
    tools: "Power BI / Next.js / Streamlit",
  },
  {
    title: "Animated websites",
    body: "3D sites that move as you scroll, load fast and work on phones.",
    tools: "WebGL / three.js / GSAP / Web Audio",
  },
];

export const experience = [
  {
    company: "Egyptian Food Bank",
    role: "Digital Applications, BI & AI Specialist",
    period: "2026 – Now",
    note: "Donation forecasting, internal apps, dashboards and Power Automate workflows.",
  },
];

// One quiet line instead of three intern cards: the current role and the projects carry the page.
export const earlierExperience =
  "Before that: internships at Hassan Allam Holding, Universities of Canada in Egypt and Code Samurai, 2024 to 2025.";

export const marquee = [
  "AI automation",
  "Predictive models",
  "Document intelligence",
  "Approval flows",
  "Dashboards",
  "Animated websites",
];
