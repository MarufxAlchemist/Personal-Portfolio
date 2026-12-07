import type { IconType } from "react-icons";
import {
  SiAmazonwebservices,
  SiApachekafka,
  SiCplusplus,
  SiDocker,
  SiFastapi,
  SiGit,
  SiGooglecloud,
  SiHuggingface,
  SiMongodb,
  SiMysql,
  SiNextdotjs,
  SiNodedotjs,
  SiNumpy,
  SiPandas,
  SiPostgresql,
  SiPython,
  SiPytorch,
  SiReact,
  SiScikitlearn,
  SiTableau,
  SiTailwindcss,
  SiTensorflow,
  SiTypescript,
} from "react-icons/si";
import { BrainCircuit, ChartLine, Database } from "lucide-react";

/*
 * Logos for the skills in the Toolkit cabinet, keyed by the names used in
 * `skills` (content/portfolio.ts). Brand marks come from Simple Icons via
 * react-icons. Where a brand colour is too dark to read on the dark oak it is
 * lightened, or the mark is shown in ivory.
 *
 * "LLMs" and "SQL" are not products, and Matplotlib has no mark in the icon
 * set, so those three get a plain neutral glyph instead of a borrowed logo.
 */

type Logo = { icon: IconType | typeof Database; color: string };

const IVORY = "#ede4d3";
const GOLD = "#c9a96a";

export const skillLogos: Record<string, Logo> = {
  Python: { icon: SiPython, color: "#5a9fd4" },
  SQL: { icon: Database, color: GOLD },
  "C++": { icon: SiCplusplus, color: "#7fb0e6" },
  TypeScript: { icon: SiTypescript, color: "#5a9be0" },
  LLMs: { icon: BrainCircuit, color: GOLD },
  PyTorch: { icon: SiPytorch, color: "#ee4c2c" },
  TensorFlow: { icon: SiTensorflow, color: "#ff8f00" },
  "Scikit-learn": { icon: SiScikitlearn, color: "#f7931e" },
  HuggingFace: { icon: SiHuggingface, color: "#ffd21e" },
  Pandas: { icon: SiPandas, color: IVORY },
  NumPy: { icon: SiNumpy, color: "#4dabcf" },
  Matplotlib: { icon: ChartLine, color: GOLD },
  FastAPI: { icon: SiFastapi, color: "#05a99a" },
  "Apache Kafka": { icon: SiApachekafka, color: IVORY },
  "Node.js": { icon: SiNodedotjs, color: "#6cc24a" },
  PostgreSQL: { icon: SiPostgresql, color: "#8fadf2" },
  MongoDB: { icon: SiMongodb, color: "#4faa41" },
  MySQL: { icon: SiMysql, color: "#86bde0" },
  "React 18": { icon: SiReact, color: "#61dafb" },
  "Next.js": { icon: SiNextdotjs, color: IVORY },
  "Tailwind CSS": { icon: SiTailwindcss, color: "#38bdf8" },
  Docker: { icon: SiDocker, color: "#4fb0f5" },
  AWS: { icon: SiAmazonwebservices, color: "#ff9900" },
  GCP: { icon: SiGooglecloud, color: "#7aa7f7" },
  Git: { icon: SiGit, color: "#f05032" },
  Tableau: { icon: SiTableau, color: "#f39a4f" },
};
