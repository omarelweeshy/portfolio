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
  "I build AI systems that do real work: automations with a human in control, forecasts people act on, and document tools that show their sources. Useful first, impressive second.";

/** "image" uses a real screenshot; the others are drawn in code and labelled "Illustration". */
export type Visual = "image" | "receptionist" | "vision";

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
  /** Accent colour of the project's own page. */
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
    tagline: "Ask your documents a question. Get the answer with the page it came from.",
    summary:
      "Self-hosted question answering over PDFs, Word files and text. Answers cite the exact passage and page, run on local models, and say so when the evidence is not there.",
    stack: ["Python", "FastAPI", "PostgreSQL", "pgvector", "Ollama", "Next.js"],
    status: "Live demo, sample documents",
    tone: "#3ec9d6",
    visual: "image",
    image: "/work/docintel-1.jpg",
    video: "/work/docintel.mp4",
    demo: "https://docintel-ai-psi.vercel.app",
    repo: "https://github.com/omarelweeshy/docintel-ai",
    featured: true,
    study: {
      problem:
        "Company knowledge sits in long documents nobody has time to read, and a chatbot that answers without showing where it looked is worse than no answer.",
      approach:
        "DocIntel finds the passages first and answers second. Every answer has to point at passages that were really retrieved, and when nothing relevant is found it declines instead of guessing. I measured each change on a fixed set of 157 test cases before keeping it, and dropped the ones that did not help.",
      steps: [
        { title: "Read", body: "PDF, Word and text files are parsed page by page. Scanned pages go through OCR." },
        { title: "Index", body: "Text is split into passages and stored twice in PostgreSQL: by meaning and by keyword." },
        { title: "Find", body: "Both searches run for each question and their rankings are merged. Follow-up questions are rewritten first." },
        { title: "Answer", body: "A local model answers from those passages only, in a fixed format the code can check." },
        { title: "Cite", body: "Citations that do not match a retrieved passage are rejected. The reader can open the source." },
      ],
      numbers: [
        { value: "0.67 to 0.88", label: "share of correct answers, first version to best measured version, 108 answerable test turns" },
        { value: "157", label: "test cases, including tables, scans and questions with no answer" },
        { value: "4.6 s", label: "median answer time on a 6 GB laptop GPU" },
      ],
      real: [
        "The full system runs with Docker on your own machine, with no outside AI service.",
        "Retrieval, citations, OCR, streaming answers and the evaluation set are all in the public repo.",
      ],
      limits: [
        "The public demo searches three fictional documents in your browser. It shows extracted passages and calls no language model.",
        "There is no sign-in yet, so it is meant for one team on one server, not for the open internet.",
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
    tagline: "From a messy enquiry to a qualified opportunity, with a person approving every reply.",
    summary:
      "Turns unstructured enquiries into qualified opportunities. Extraction, transparent scoring, an approval queue, delivery and recovery of failed runs, all with a human signing off.",
    stack: ["Next.js", "FastAPI", "PostgreSQL", "n8n", "Docker"],
    status: "Live demo, fictional data",
    tone: "#5cc99b",
    visual: "image",
    image: "/work/clientflow.jpg",
    video: "/work/clientflow.mp4",
    demo: "https://clientflow-ai-eight.vercel.app",
    repo: "https://github.com/omarelweeshy/clientflow-ai",
    featured: true,
    study: {
      problem:
        "Small teams lose work in their inbox. Enquiries arrive half finished, get answered late or twice, and nobody can say why one was followed up and another was not.",
      approach:
        "The AI part only reads: it turns an enquiry into structured facts. Plain rules, which anyone can inspect and change, do the scoring. A person approves each message before it goes out. When a step fails, the original enquiry is safe and the run can be retried from the dashboard.",
      steps: [
        { title: "Capture", body: "The enquiry is checked, cleaned and saved before anything else happens. Repeats are caught." },
        { title: "Extract", body: "Budget, deadline, service and gaps become fields. Unknowns are marked as unknown, not filled in." },
        { title: "Score", body: "Editable weights give a score out of 100, with the full breakdown kept on record." },
        { title: "Approve", body: "A draft reply waits in a queue. Editing it resets the approval." },
        { title: "Follow up", body: "Two more drafts, each approved separately. A reply, booking or opt-out stops the sequence." },
      ],
      numbers: [
        { value: "93", label: "automated tests passing across the API and the web app" },
        { value: "6", label: "n8n workflows included, ready to import" },
        { value: "0", label: "messages sent without approval in the default setup" },
      ],
      real: [
        "The Docker version runs the real API, database and n8n schedules from start to finish.",
        "Approvals, retries, duplicate checks and the history of every change are working code with tests.",
      ],
      limits: [
        "The public demo is a browser simulation. The people and companies in it are invented.",
        "Extraction and email use built-in stand-ins by default. The live email, HubSpot and Ollama connections are written but not verified.",
        "This is my own product study, not commissioned client work.",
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
    summary:
      "Daily donation forecasting with adaptive XGBoost and a bilingual Arabic and English dashboard. A public version of production work, rebuilt on synthetic data.",
    stack: ["Python", "XGBoost", "Streamlit", "Pandas"],
    status: "Open source, synthetic data",
    tone: "#d3f36b",
    visual: "image",
    image: "/work/forecast.jpg",
    repo: "https://github.com/omarelweeshy/donations-forecast",
    featured: true,
    study: {
      problem:
        "A charity plans campaigns, staff and purchases around money that has not arrived yet. Ramadan and the days around Eid behave nothing like the rest of the year, so averages mislead.",
      approach:
        "The model learns from calendar effects and recent days, then adjusts to how the current season is running. The dashboard answers the questions people ask every morning, in Arabic or English, and always shows a range next to the number.",
      steps: [
        { title: "Load", body: "Daily history from a file or a reporting database. Without either, it uses the bundled synthetic data." },
        { title: "Describe", body: "Thirty features for each day: recent values, rolling averages, weekday and season." },
        { title: "Predict", body: "XGBoost gives the base forecast, with separate handling for Ramadan and Eid." },
        { title: "Update", body: "During the day, money already received is blended in to project where the day will end." },
        { title: "Check", body: "Your own file can be uploaded. The last 14 days are held back to measure the error honestly." },
      ],
      numbers: [
        { value: "30", label: "engineered features per day" },
        { value: "14 days", label: "held back to measure error on data the model has not seen" },
        { value: "2", label: "languages, with full right-to-left layout" },
      ],
      real: [
        "The code and structure mirror a dashboard I built for a charity.",
        "You can clone the repo, run it and train on your own file.",
      ],
      limits: [
        "Every amount here is synthetic. No donor or organisation data is in the repo or on this page.",
        "The AI assistant page needs your own API key. Without one it shows prepared answers.",
        "There is no hosted demo. For these screenshots I extended the sample data to the current date.",
      ],
      shots: [
        { src: "/work/forecast-1.jpg", alt: "Today's forecast, yesterday's result and the projected end of day" },
        { src: "/work/forecast-3.jpg", alt: "The same dashboard in Arabic, laid out right to left" },
      ],
    },
  },
  {
    slug: "receptionist",
    name: "Voice Receptionist",
    year: "2026",
    category: "Conversational AI / Arabic",
    kinds: ["ai", "automation"],
    tagline: "Books appointments in Egyptian Arabic, even when the caller switches to English halfway.",
    summary:
      "An assistant for clinics, salons and property offices that speaks and types Egyptian Arabic mixed with English. It answers from the business's own information, books and moves visits, and hands over to a person.",
    stack: ["Python", "LiveKit", "Claude", "ElevenLabs", "FastAPI"],
    status: "Working prototype, not public",
    tone: "#a5b8ff",
    visual: "receptionist",
    featured: true,
    study: {
      problem:
        "Egyptian customers call and message in dialect, mixing Arabic and English in one sentence. Most assistants are built for formal Arabic or for English, and fall apart when a caller uses both.",
      approach:
        "I treated speech recognition, the language model and the voice as swappable parts and measured each choice on real recordings. The assistant can only confirm a booking after the calendar confirms it, and a second check holds back replies that promise something no tool has done.",
      steps: [
        { title: "Listen", body: "Speech becomes text as the caller talks. The end of a turn is judged with Arabic in mind." },
        { title: "Understand", body: "The model decides what is being asked and which tool it needs." },
        { title: "Act", body: "It checks free times, books, moves or cancels in the business calendar." },
        { title: "Check", body: "The reply is compared with what the tools returned before it is sent." },
        { title: "Hand over", body: "Urgent or unusual requests go to a person, with a summary." },
      ],
      numbers: [
        { value: "46 of 47", label: "simulated customer chats passed in the full run of 10 November 2026" },
        { value: "230+", label: "automated tests" },
        { value: "about 4 s", label: "from the end of the caller's sentence to the reply" },
      ],
      real: [
        "Voice calls work in the browser, and the chat version has been tested on a real phone.",
        "Bookings, handover, spoken Arabic and the dashboard all run end to end.",
      ],
      limits: [
        "It is not connected to a public phone number, so there is no demo to call.",
        "The simulated customers are played by a language model. Real customers will find things it did not.",
        "Four seconds is still slower than a person. Speech recognition of fast dialect is the hardest part.",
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
    tagline: "A desert you scroll into. Every dune and every sound is made in code.",
    summary:
      "A cinematic site for a fictional desert expedition company. Hand-written WebGL dunes, a route map that draws itself from real coordinates, a sandstorm transition and a soundscape made live in the browser.",
    stack: ["TypeScript", "WebGL / GLSL", "Web Audio", "GSAP", "Vite"],
    status: "Concept site, fictional brand",
    tone: "#f0a764",
    visual: "image",
    image: "/work/sirab.jpg",
    video: "/work/sirab.mp4",
    demo: `${siteUrl}/sirab`,
    demoLabel: "Enter the desert",
    featured: true,
    study: {
      problem:
        "Travel sites sell the desert with the same stock photos. I wanted to see whether a page could make you feel the scale and the quiet instead.",
      approach:
        "There are no photos, no video and no audio files. The dunes are a shader, the journey cards are drawn as vector scenes, and wind, fire and rumble are synthesised as you scroll. Plant a thumper in the sand and something comes for it.",
      steps: [
        { title: "Sink", body: "The hero camera drops below the nearest dune and becomes the next section." },
        { title: "Choose", body: "Three journeys slide past sideways, each layer moving at its own depth." },
        { title: "Trace", body: "The route draws itself across a map built from real coordinates." },
        { title: "Camp", body: "A turning star field with embers, firelight and the odd shooting star." },
        { title: "Ask", body: "A full-screen sandstorm hides the change to the request form." },
      ],
      numbers: [
        { value: "0", label: "photos, videos or sound files" },
        { value: "7", label: "stops on the route, placed by real coordinates" },
        { value: "1", label: "worm" },
      ],
      real: [
        "Everything on the page runs live in your browser and adapts to phone screens.",
        "It lowers its own resolution on slow graphics chips and has a still version for people who prefer less motion.",
      ],
      limits: [
        "Sirab is not a real company, and the request form sends nothing.",
        "The code is private. Inspired by the mood of the Dune films, with no film images, logos or footage.",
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
    tagline: "Build the car. Print the wanted poster. Then outrun everyone.",
    summary:
      "A car configurator and police chase in the browser. Choose paint, rims, stance and vinyls on a 3D car, print it as a wanted poster, then outrun police through a generated city.",
    stack: ["TypeScript", "three.js", "GLSL", "Web Audio", "GSAP"],
    status: "Concept, playable in the browser",
    tone: "#f5b02e",
    visual: "image",
    image: "/work/bounty.jpg",
    video: "/work/bounty.mp4",
    demo: `${siteUrl}/bounty`,
    demoLabel: "Enter the garage",
    featured: true,
    study: {
      problem:
        "Rim and wrap shops still sell from a phone gallery. Customers have to imagine the result on their own car, so they wait.",
      approach:
        "A configurator is useful, but a game is what people send to their friends. So the car you build is the car you drive, with handling that follows the parts you picked, and a poster you can share.",
      steps: [
        { title: "Spec", body: "Six rim designs, five paint finishes, ride height, camber, tint and vinyls." },
        { title: "Share", body: "A build is one link, or a wanted poster with its stats and plate." },
        { title: "Run", body: "A 6 by 6 block city with traffic, speed traps and lamp posts you can hit." },
        { title: "Evade", body: "Police patrol, chase, box you in and lose you when you break their line of sight." },
      ],
      numbers: [
        { value: "36", label: "city blocks, generated in code" },
        { value: "5", label: "heat levels" },
        { value: "0", label: "sound files. Engine, sirens and music are synthesised" },
      ],
      real: [
        "The garage, the poster and the pursuit all work, on keyboard, touch or gamepad.",
        "It drops detail by itself when the graphics chip struggles.",
      ],
      limits: [
        "Shops cannot upload their own rims yet, and there is no stock list or lead capture.",
        "BOUNTY is fictional and not affiliated with any game studio or car maker. Car model by Eric Chadwick, CC BY 4.0.",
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
    slug: "auditcraft",
    name: "AuditCraft AI",
    year: "2026",
    category: "Audits / Proposals",
    kinds: ["automation"],
    tagline: "Measured evidence first. Then a proposal a client can check.",
    summary:
      "Captures a website, records measurable evidence, and turns approved findings into a branded report and proposal. Evidence first, human judgment always.",
    stack: ["TypeScript", "Playwright", "PostgreSQL", "Redis", "Docker"],
    status: "Live demo, recorded evidence",
    tone: "#b4cf9c",
    visual: "image",
    image: "/work/auditcraft.jpg",
    video: "/work/auditcraft.mp4",
    demo: "https://auditcraft-ai.vercel.app",
    repo: "https://github.com/omarelweeshy/auditcraft-ai",
    study: {
      problem:
        "Website audits are easy to fake. A tool prints a score, someone pastes it into a proposal, and the client has no way to see what was measured.",
      approach:
        "AuditCraft keeps observation and opinion apart. The browser records what it saw, with a time and a method. Suggestions are built from those records, and nothing reaches the report until a person approves it.",
      steps: [
        { title: "Capture", body: "A real browser loads the page at laptop and phone size and saves both." },
        { title: "Measure", body: "Speed, accessibility, search, mobile and technical checks, each stored as evidence." },
        { title: "Explain", body: "Findings are written from the evidence. Numbers that were not measured are rejected." },
        { title: "Review", body: "You edit, approve or reject every finding, with its history kept." },
        { title: "Propose", body: "Approved findings become a branded PDF that later edits cannot change." },
      ],
      numbers: [
        { value: "33", label: "evidence checks on the sample page" },
        { value: "6", label: "scored categories, with every deduction listed" },
        { value: "69", label: "tests: unit, integration and browser" },
      ],
      real: [
        "Capture, evidence, scoring, review and the PDF all run end to end in Docker.",
        "Interrupted jobs are retried and picked up again after a crash.",
      ],
      limits: [
        "It audits a fictional sample site only. Scanning live websites is switched off until it can be done safely.",
        "Explanations come from fixed templates, not a live language model.",
        "This is my own product study, not commissioned client work.",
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
    tagline: "One stone chamber, three memories, and a door that opens when you reach the end.",
    summary:
      "A cinematic site for a fictional escape room venue in New Cairo. A real-time stone chamber reacts to scroll: each room relights the scene, the chest opens and the exit door swings.",
    stack: ["TypeScript", "three.js", "GLSL", "Web Audio", "GSAP"],
    status: "Concept site, fictional venue",
    tone: "#e8bd6d",
    visual: "image",
    image: "/work/sync.jpg",
    video: "/work/sync.mp4",
    demo: `${siteUrl}/sync`,
    demoLabel: "Step inside",
    study: {
      problem:
        "Escape rooms sell suspense, then show it as a price list. The site should feel like the first minute of the game.",
      approach:
        "The page is one 3D room. Scrolling moves the camera and changes the light, so each story gets its own mood without loading a new scene. Booking stays quick: room, day, time, team, and a message ready to send.",
      steps: [
        { title: "Enter", body: "Candlelight, dust and a stone room made from scanned materials." },
        { title: "Shift", body: "Five lighting moods blend as you move between the rooms." },
        { title: "Unlock", body: "The chest opens, the door swings, and the picture dissolves into white." },
        { title: "Book", body: "Choose a room and a time, then send the request yourself on WhatsApp." },
      ],
      numbers: [
        { value: "16", label: "props placed and rigged in one room" },
        { value: "5", label: "lighting moods" },
        { value: "0", label: "sound files. All of it is synthesised live" },
      ],
      real: [
        "The 3D room runs live in the browser and adjusts its quality on weaker graphics chips.",
        "The booking steps work and open WhatsApp with your request filled in.",
      ],
      limits: [
        "SYNC is not a real venue. Prices, times and records are sample data, and nothing is booked.",
        "The code is private. 3D models and textures are free assets from Poly Haven.",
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
    tagline: "Track the hour, send the invoice, never bill the same hour twice.",
    summary:
      "Time tracking and invoicing for one person, with no account and no server. Unbilled hours become an invoice that locks the time it charged for, and everything stays in your own browser.",
    stack: ["JavaScript", "HTML / CSS", "Local storage"],
    status: "Live app, sample data",
    tone: "#ff8a66",
    visual: "image",
    image: "/work/hourmark.jpg",
    video: "/work/hourmark.mp4",
    demo: `${siteUrl}/hourmark`,
    demoLabel: "Open the app",
    study: {
      problem:
        "Freelancers pay monthly for time trackers built for teams, then copy the hours into an invoice by hand.",
      approach:
        "Hourmark does the small version well. It opens instantly, needs no account, and keeps your records on your own device. The rules that matter for money live in one small file with its own tests.",
      steps: [
        { title: "Track", body: "Start a timer or type the hours. A timer survives a reload and splits at midnight." },
        { title: "Watch", body: "See the week, the budget of each project and what is still unbilled." },
        { title: "Invoice", body: "Pick a client and dates. Those hours are locked so they cannot be billed again." },
        { title: "Keep", body: "Export to CSV, print to PDF, or download a backup you can restore." },
      ],
      numbers: [
        { value: "0", label: "accounts, servers or trackers" },
        { value: "0", label: "packages it depends on" },
        { value: "23", label: "tests of the rules and the screens" },
      ],
      real: [
        "It is a complete app. You can clear the sample data and use it for your own work today.",
      ],
      limits: [
        "Records live in one browser and do not sync. Clearing the browser removes them unless you saved a backup.",
        "It does not send invoices, take payments or work out tax.",
        "The clients and hours you see first are invented.",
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
    tagline: "Teaching a network to tell skin conditions apart, and testing what it really learned.",
    summary:
      "Skin condition classification with DenseNet201 and transfer learning, compared with CNN, ResNet and EfficientNet models. 94.6% test accuracy. Research, not a clinical tool.",
    stack: ["TensorFlow", "Keras", "DenseNet201", "Flutter"],
    status: "Graduation research",
    tone: "#ff9d85",
    visual: "vision",
    repo: "https://github.com/omarelweeshy/AI-Dermatology-DenseNet201",
    study: {
      problem:
        "Several skin conditions look alike in a photo, and the public image sets have far more examples of some than of others. A model can score well by ignoring the rare ones.",
      approach:
        "As a graduation team project we trained several networks on the same images, balanced the classes, and kept the one that held up on pictures it had never seen. A small Flutter app runs it on a phone.",
      steps: [
        { title: "Prepare", body: "HAM10000 images, balanced by class and varied with rotation, flips and zoom." },
        { title: "Compare", body: "A plain CNN, ResNet50, EfficientNetB0, VGG16 and DenseNet201." },
        { title: "Tune", body: "DenseNet201 starts from general image knowledge and is then fine-tuned on skin images." },
        { title: "Test", body: "Accuracy is reported for training, validation and unseen test images." },
      ],
      numbers: [
        { value: "94.6%", label: "accuracy on the test images" },
        { value: "96.4%", label: "accuracy on the validation images" },
        { value: "5", label: "network designs compared" },
      ],
      real: ["The training code and results are in the public repo."],
      limits: [
        "It is research. It must not be used to diagnose anyone.",
        "Accuracy on one public image set says little about other cameras, skin tones or clinics.",
        "The picture on this page is an illustration, not output from the model.",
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
    body: "Intake, routing, approvals and follow-ups that run on their own, with retries, a clear history and a person in the loop where it matters.",
    tools: "n8n / Power Automate / Python / APIs",
  },
  {
    title: "Predictive models",
    body: "Forecasting and classification built on your data, evaluated honestly, and shipped into something your team will open every week.",
    tools: "XGBoost / scikit-learn / TensorFlow",
  },
  {
    title: "Document intelligence",
    body: "Search and question answering over your own documents, with citations you can check and models that can stay on your servers.",
    tools: "RAG / pgvector / Ollama / OpenAI",
  },
  {
    title: "Dashboards & apps",
    body: "Decision-ready dashboards and small internal tools that turn model output into actions for non-technical teams.",
    tools: "Power BI / Next.js / Streamlit",
  },
  {
    title: "Animated websites",
    body: "Cinematic, scroll-driven sites with WebGL scenes, 3D, motion and sound that people remember, built to load fast and work on phones.",
    tools: "WebGL / three.js / GSAP / Web Audio",
  },
];

export const experience = [
  {
    company: "Egyptian Food Bank",
    role: "Digital Applications, BI & AI Specialist",
    period: "2026 – Now",
    note: "Donation forecasting, ML pipelines, internal web apps and dashboards for staff, and Power Automate workflows.",
  },
];

// One quiet line instead of three intern cards: the current role and the projects carry the page.
export const earlierExperience =
  "Earlier: full-stack, web and machine learning internships at Hassan Allam Holding, Universities of Canada in Egypt and Code Samurai (2024 to 2025).";

export const marquee = [
  "AI automation",
  "Predictive models",
  "Document intelligence",
  "Human in the loop",
  "Dashboards",
  "Animated websites",
];
