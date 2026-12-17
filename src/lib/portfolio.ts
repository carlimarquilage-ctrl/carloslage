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