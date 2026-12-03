// Brand logos for the skills section (simple-icons). Keys match the names in data/portfolio.js;
// a skill without an entry here simply shows no icon.
import {
  siDocker,
  siFastapi,
  siGit,
  siGooglecloud,
  siJavascript,
  siKubernetes,
  siMysql,
  siOpenjdk,
  siPostgresql,
  siPython,
  siReact,
  siTensorflow,
} from 'simple-icons'

const brand = (icon, color = `#${icon.hex}`) => ({ path: icon.path, color })

export const skillIcons = {
  Python: brand(siPython),
  Java: brand(siOpenjdk, '#e2e8f0'), // official colour is black: invisible on this background
  JS: brand(siJavascript),
  FastAPI: brand(siFastapi),
  TensorFlow: brand(siTensorflow),
  React: brand(siReact),
  GCP: brand(siGooglecloud),
  Docker: brand(siDocker),
  Kubernetes: brand(siKubernetes),
  'Git/OSS': brand(siGit),
  MySQL: brand(siMysql),
  Postgres: brand(siPostgresql),
}
