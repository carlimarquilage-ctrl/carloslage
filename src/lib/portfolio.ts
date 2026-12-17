export const github = "https://github.com/carlimarquilage-ctrl";
export const linkedin = "https://www.linkedin.com/in/carlos-lage-vic";

export const projects = [
  {
    id: "skinapse",
    title: "Skinapse",
    category: "COMPUTER VISION · INTERNSHIP",
    description: "Turning skin images into interpretable signals — with careful testing and skin-tone evaluation in mind.",
    tags: ["Python", "NumPy", "OpenCV", "SciPy"],
    details: "At Skinapse Labs, I contributed to five feature-extraction pieces: CIELAB conversion with skin masks, redness relative to a clear-skin reference, pigment and ITA-based skin-tone estimation, visible shine and skin-type classification, and a smoothed severity heatmap that returns PNG bytes alongside its numeric grid (PR #52).",
    outcome: "The latest reported full test run: 158 passed, 1 skipped. Ruff passed. Synthetic images and small arrays checked channel order, masking, score behavior, and exported heatmap pixels.",
    next: "The skin-tone checker was pushed in PR #60. The real Fitzpatrick17k run is pending. Acne-grade analysis (#34) needs the Stage 6 batch pipeline and ACNE04; the fairness report (#39) also depends on held-out human agreement. These are engineering features, not completed clinical validation.",
  },
  {
    id: "missionpulse",
    title: "MissionPulse",
    category: "FULL-STACK · SWAMPHACKS 2026",
    description: "A flight telemetry simulator that makes rocket mission data understandable, from launch to landing.",
    tags: ["FastAPI", "PostgreSQL", "TimescaleDB", "React"],
    details: "I engineered the FastAPI backend and REST APIs for a rocket flight telemetry simulator, delivering time-series mission analytics with configurable intervals and date filtering.",
    outcome: "Integrated the backend with our team's frontend and live simulator, verified end-to-end functionality, and validated inputs with Pydantic.",
  },
  {
    id: "vantage",
    title: "Champions League Prediction",
    category: "MACHINE LEARNING · WEB APPLICATION",
    description: "Where my love of soccer meets machine learning. Historical match data, engineered features, and a call on the outcome.",
    tags: ["scikit-learn", "GraphQL", "MongoDB", "React"],
    details: "Prepared 2,526 cleaned UEFA matches with Pandas and SQLite, engineering leakage-free pre-match features. Trained a home/draw/away classifier on 2,326 examples and measured accuracy, precision, recall, and confusion matrices.",
    outcome: "Developed a GraphQL API with bcrypt/JWT authentication and a React/Vite frontend that retrieves team data. The uploaded Vantage image is a preview of the project interface.",
    url: `${github}/Champions-League-prediction-web-app`,
  },
  {
    id: "plants",
    title: "Plant Disease Classification",
    category: "AI RESEARCH · MIAMI DADE COLLEGE",
    description: "Making plant-disease identification more accessible through image classification and thoughtful model evaluation.",
    tags: ["TensorFlow", "Keras", "Python"],
    details: "Built a convolutional neural network on approximately 40,000 images with an 80/20 split to classify seven plant conditions, reaching approximately 91% validation accuracy.",
    outcome: "Evaluated all seven classes on 8,000 held-out images using precision, recall, and confusion matrices. Presented the findings to more than 260 symposium attendees.",
    url: `${github}/Convolutional-Neural-Network-`,
  },
];

export const experiences = [
  { name: "Skinapse Labs", role: "Software Engineering Intern", text: "Building interpretable computer vision features for personalized dermatology.", type: "ENGINEERING" },
  { name: "SHPE · University of Florida", role: "Software Developer Director", text: "Collaborating on member-facing tools for a community of 300+ members.", type: "LEADERSHIP" },
  { name: "Goals for Tomorrow · SHPE", role: "Corporate Director · 2027 Scholarship Tournament", text: "Supporting the community and corporate partnerships behind SHPE's scholarship tournament.", type: "LEADERSHIP" },
  { name: "Florida Community Innovation", role: "Software Engineering Intern · Tanit XR", text: "Developing a climate risk index for Tunisian cultural heritage preservation.", type: "SOCIAL IMPACT" },
  { name: "Miami Dade College", role: "Data Science Research Intern", text: "Exploring plant disease classification through convolutional neural networks.", type: "RESEARCH" },
  { name: "Florida Rocket Lab", role: "Firmware New Member", text: "Building embedded C sensor drivers and connecting readings to telemetry.", type: "EMBEDDED SYSTEMS" },
];

export const achievementGroups = [
  {
    title: "Academic",
    items: [
      { name: "The Perfect Semester", detail: "4.00 GPA — straight As across all four courses in my first UF semester." },
      { name: "Ahead of the Game", detail: "Completed my Associate of Arts degree before beginning at UF." },
      { name: "Academic Excellence", detail: "Graduated from the School for Advanced Studies with a 5.00 weighted GPA." },
      { name: "Bright Futures Scholar", detail: "Earned the Florida Academic Scholars award." },
    ],
  },
  {
    title: "Technical",
    items: [
      { name: "AI for Agriculture", detail: "Approximately 91% validation accuracy with a research team, using about 40,000 images across seven classes." },
      { name: "Mission Control", detail: "Built MissionPulse, a full-stack rocket telemetry simulation and analytics project." },
      { name: "Football Meets AI", detail: "Developed a Champions League prediction model with historical data, feature engineering, and machine learning." },
      { name: "Engineering for Impact", detail: "Contributed Skinapse computer-vision feature extraction, including pigmentation and color analysis." },
      { name: "Code in Place", detail: "Completed Stanford's six-week Python programming program." },
    ],
  },
  {
    title: "Leadership",
    items: [
      { name: "Goals for Tomorrow", detail: "Selected as Corporate Director for SHPE's 2027 scholarship tournament." },
      { name: "Building for the Community", detail: "Selected as Software Developer Director for SHPE at UF." },
      { name: "Technology for Social Good", detail: "Contributed to a climate risk index for Tunisian cultural heritage through Florida Community Innovation." },
    ],
  },
  {
    title: "Personal milestones",
    items: [
      { name: "A New Beginning", detail: "Immigrated from Cuba on August 1, 2019." },
      { name: "Breaking Barriers", detail: "Became a first-generation university student." },
      { name: "Becoming a Gator", detail: "Earned admission to the University of Florida for Computer Science." },
      { name: "Beyond the Classroom", detail: "Played varsity soccer while pursuing my academic goals." },
    ],
  },
];

export const rootsTitle = "From finding my community to building one.";

export const rootsChapters = [
  {
    number: "I", place: "Cuba", title: "Mi Grupito",
    intro: "When I think of growing up in Cuba, I think of my friends. I called them “mi grupito” — my little group.",
    memories: [
      { label: "Soccer ball", title: "Who I played with", text: "I loved playing soccer, snorkeling, playing chess and spending time outside. Those are very different ways to spend a day. What I loved most about all of them was being with my friends." },
      { label: "Cuban flag", title: "What I took with me", text: "Cuba is where I was born and where my values took shape. Long before I had a word for community, I knew what it felt like to belong to mi grupito. I still look for that feeling, and I want other people to feel it too." },
    ],
  },
  {
    number: "II", place: "Miami", title: "Starting Over",
    intro: "On August 1, 2019, I immigrated to the United States. In Miami, my family and I had to learn how to start over.",
    memories: [
      { label: "Suitcase", title: "Watching my mother", text: "While I was finding my way in a new country, I watched my mother adjust to working in one. Seeing her keep going taught me something I still practice. When I want an opportunity, I have to take the first step and look for it." },
      { label: "Graduation cap", title: "Two schools in Miami", text: "I graduated from the School for Advanced Studies and earned my associate degree at Miami Dade College. As I learned to seek out opportunities for myself, I began to notice how differently they’re distributed. Talent is everywhere. Access isn’t." },
    ],
  },
  {
    number: "III", place: "Gainesville", title: "Creating Opportunities",
    intro: "In my application to the First Year Leadership Program (FYLP) at the University of Florida, I wrote about the kind of leader I hoped to become. I was accepted. I’m still working on the person I described in that essay.",
    memories: [
      { label: "Laptop", title: "Building for people I know", text: "I’m a first-generation computer science student at UF, exploring software engineering and artificial intelligence. In the Society of Hispanic Professional Engineers (SHPE), I found a community again. Now, as Software Developer Director, I get to work on tools for our members." },
      { label: "Scholarship trophy", title: "Back to the pitch", text: "Soccer used to be a way to spend time with mi grupito. Now it’s also a way I can help other Hispanic engineering students. As Corporate Director for Goals for Tomorrow, I’m working on partnerships for SHPE’s scholarship tournament. I want more students to have the chance to pursue their education." },
    ],
  },
] as const;

export const rootsMessage = "Cuba taught me the importance of community. Moving to the United States taught me the importance of seeking opportunities. Today, I want to create those opportunities for others.";
export const rootsEnding = "The journey is just beginning.";
