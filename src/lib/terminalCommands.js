// Commands for the terminal easter egg (components/Terminal.jsx). Everything is a playful
// simulation built from data/portfolio.js, except `version`, which reports the real build.
//
// run() returns either an array of lines, or { lines, delay, after } to print the lines one
// by one and then call after({ close, print }). A line is a string or { text, tone }.
import { accomplishments, experience, profile, projects, skills } from '../data/portfolio'

const ok = (text) => ({ text, tone: 'ok' })
const error = (text) => ({ text, tone: 'error' })
const slug = (s) => s.toLowerCase().split(':')[0].replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
const username = profile.name.split(' ')[0].toLowerCase()

// stable, fake 7-character hash for `git log`
const hash = (s) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7).toString(16).padStart(7, '0').slice(0, 7)
const endYear = (period) => Number(period.match(/\d{4}/g)?.at(-1) ?? 0)

function gitLog() {
  const commits = [
    ...experience.map((e) => ({ year: endYear(e.period), when: e.period, text: `${e.title} @ ${e.org}` })),
    ...accomplishments.filter((a) => a.year).map((a) => ({ year: Number(a.year), when: a.year, text: a.title })),
  ].sort((a, b) => b.year - a.year)
  return commits.map((c) => `${hash(c.text)} (${c.when}) ${c.text}`)
}

// close the terminal, bring the desk into view, then ask the 3D scene to knock something off
function unleashMonkey({ close, print }) {
  close()
  window.scrollTo({ top: 0, behavior: 'smooth' })
  setTimeout(() => {
    const detail = {} // the desk scene fills in `item` or `reason`
    window.dispatchEvent(new CustomEvent('desk:chaos', { detail }))
    print(
      detail.item
        ? [error(`incident: ${detail.item} fell off the desk`), ok('self-healing… restored ✓')]
        : [detail.reason ?? 'the desk is not ready yet, try again in a moment']
    )
  }, 1600)
}

export const COMMANDS = {
  help: {
    about: 'list commands',
    run: () => [
      ...Object.entries(COMMANDS)
        .filter(([, c]) => !c.hidden)
        .map(([name, c]) => `${name.padEnd(19)}${c.about}`),
      '…there are a few hidden ones too.',
    ],
  },
  projects: {
    about: 'show my projects',
    run: () => projects.map((p) => `• ${p.title}${p.status ? ` (${p.status})` : ''}`),
  },
  resume: {
    about: 'open my resume',
    run: () => {
      window.open(profile.resumeUrl, '_blank', 'noopener')
      return ['opening resume in a new tab…']
    },
  },
  deploy: {
    about: 'run a (pretend) pipeline',
    run: () => ({
      delay: 600,
      lines: ['starting pipeline…', ok('✓ build'), ok('✓ test'), ok('✓ containerise'), ok('✓ deploy'), 'shipped to production 🚀'],
    }),
  },
  version: {
    about: 'which build is live',
    run: () => [`commit  ${__COMMIT__}`, `built   ${__BUILT_AT__}`],
  },
  'git log': { about: 'my career as commits', run: gitLog },
  'kubectl get pods': {
    about: 'my skills as pods',
    run: () => [
      `${'NAME'.padEnd(16)}READY  STATUS`,
      ...skills.flatMap((g) => g.items).map((s) => `${slug(s).padEnd(16)}1/1    Running`),
    ],
  },
  'docker ps': {
    about: 'my projects as containers',
    run: () => [
      `${'STATUS'.padEnd(10)}NAME`,
      ...projects.map((p) => `${(p.status ? 'building' : 'shipped').padEnd(10)}${slug(p.title)}`),
    ],
  },
  'terraform plan': {
    about: 'plan a new hire',
    run: () => [
      ok(`+ resource "engineer" "${username}" {`),
      ok(`+   name     = "${profile.name}"`),
      ok(`+   role     = "${profile.role}"`),
      ok(`+   location = "${profile.location}"`),
      ok(`+   skills   = [${skills.flatMap((g) => g.items).map((s) => `"${s}"`).join(', ')}]`),
      ok('  }'),
      'Plan: 1 to add, 0 to change, 0 to destroy.',
    ],
  },
  clear: { about: 'clear the screen', run: () => [] },

  /* ── hidden ── */
  'sudo hire-me': {
    hidden: true,
    run: () => ({
      delay: 600,
      lines: [ok('permission granted ✓'), 'opening your email app…'],
      after: () => (window.location.href = `mailto:${profile.email}?subject=${encodeURIComponent("Let's work together")}`),
    }),
  },
  'rm -rf /': {
    hidden: true,
    run: () => ({
      delay: 500,
      lines: [
        error('removing /hero…'),
        error('removing /projects…'),
        error('removing /everything…'),
        error('🚨 ALERT: site is down'),
        'incident detected, rolling back…',
        ok('restored ✓ (nothing was actually deleted)'),
      ],
    }),
  },
  [`ping ${username}`]: {
    hidden: true,
    run: () => [`PING ${username} (${profile.location})`, ok('reply: open to opportunities ✓')],
  },
  exit: {
    hidden: true,
    run: () => ({
      delay: 900,
      lines: ['there is no escape from vim…', 'just kidding. bye 👋'],
      after: ({ close }) => setTimeout(close, 900),
    }),
  },
  chaos: {
    hidden: true,
    run: () => ({ delay: 500, lines: ['releasing the chaos monkey 🐒', 'watch the desk…'], after: unleashMonkey }),
  },
}

const ALIASES = { 'chaos monkey': 'chaos' }

export function findCommand(input) {
  const name = ALIASES[input] ?? input
  return Object.hasOwn(COMMANDS, name) ? COMMANDS[name] : null
}
