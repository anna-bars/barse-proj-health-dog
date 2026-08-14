import { useState, useEffect, useRef } from 'react'
import { useRive, useStateMachineInput, Layout, Fit, Alignment } from '@rive-app/react-webgl2'
import dogRiv from './assets/health-dog.riv'

// Verified byte-for-byte in the .riv file — renamed from the Rive default
// to "Dog Controller".
const STATE_MACHINE = 'Dog Controller'

const BLINK = [
  { name: 'trg_blink', label: 'Blink' },
  { name: 'trg_slow_blink', label: 'Slow Blink' },
]
const IDLE_VARIATIONS = [
  { name: 'trg_idle_b', label: 'Sitting Idle B' },
  { name: 'trg_idle_c', label: 'Sitting Idle C' },
]
const MAIN_TRIGGERS = [
  { name: 'trg_onboarding', label: 'Onboarding' },
  { name: 'trg_stand_up', label: 'Stand Up' },
  { name: 'trg_sit_down', label: 'Sit Down' },
  { name: 'trg_sleep', label: 'Sleep' },
  { name: 'trg_wake_up', label: 'Wake Up' },
  { name: 'trg_celebrate', label: 'Happy / Celebrate' },
  { name: 'trg_concern', label: 'Gentle Concern' },
]

export default function App() {
  const [blinkFeed, setBlinkFeed] = useState({ count: 0, lastAt: null })
  const [lastFired, setLastFired] = useState('—')
  const [currentState, setCurrentState] = useState('—')
  const currentStateRef = useRef('—')

  const { rive, RiveComponent } = useRive({
    src: dogRiv,
    stateMachines: STATE_MACHINE,
    autoplay: true,
    layout: new Layout({ fit: Fit.Contain, alignment: Alignment.Center }),
    onStateChange: (event) => {
      if (!event?.data?.length) return
      const name = event.data.join(', ')
      setCurrentState(name)
      currentStateRef.current = name
    },
  })

  // 11 fixed triggers — bound explicitly (hooks can't be called in a loop).
  const trg_blink = useStateMachineInput(rive, STATE_MACHINE, 'trg_blink')
  const trg_slow_blink = useStateMachineInput(rive, STATE_MACHINE, 'trg_slow_blink')
  const trg_idle_b = useStateMachineInput(rive, STATE_MACHINE, 'trg_idle_b')
  const trg_idle_c = useStateMachineInput(rive, STATE_MACHINE, 'trg_idle_c')
  const trg_onboarding = useStateMachineInput(rive, STATE_MACHINE, 'trg_onboarding')
  const trg_stand_up = useStateMachineInput(rive, STATE_MACHINE, 'trg_stand_up')
  const trg_sit_down = useStateMachineInput(rive, STATE_MACHINE, 'trg_sit_down')
  const trg_sleep = useStateMachineInput(rive, STATE_MACHINE, 'trg_sleep')
  const trg_wake_up = useStateMachineInput(rive, STATE_MACHINE, 'trg_wake_up')
  const trg_celebrate = useStateMachineInput(rive, STATE_MACHINE, 'trg_celebrate')
  const trg_concern = useStateMachineInput(rive, STATE_MACHINE, 'trg_concern')

  const inputs = {
    trg_blink, trg_slow_blink, trg_idle_b, trg_idle_c, trg_onboarding,
    trg_stand_up, trg_sit_down, trg_sleep, trg_wake_up, trg_celebrate, trg_concern,
  }

  const fire = (name, label) => {
    inputs[name]?.fire()
    setLastFired(label)
    if (name === 'trg_blink' || name === 'trg_slow_blink') {
      setBlinkFeed((f) => ({ count: f.count + 1, lastAt: Date.now() }))
    }
  }

  // Match canvas backing resolution to its displayed size (+ devicePixelRatio)
  useEffect(() => {
    if (!rive) return
    const resize = () => rive.resizeDrawingSurfaceToCanvas()
    resize()
    window.addEventListener('resize', resize)
    return () => window.removeEventListener('resize', resize)
  }, [rive])

  // Auto Blink — the one explicit random-timing requirement from the
  // client's Animation Brief: "randomized blinks (3–6s)". Suppressed
  // entirely while asleep — the dog doesn't blink during Sleep Loop.
  const blinkTimeout = useRef(null)
  useEffect(() => {
    if (!trg_blink) return
    const schedule = () => {
      const delay = 3000 + Math.random() * 3000
      blinkTimeout.current = setTimeout(() => {
        const asleep = currentStateRef.current.includes('Sleep')
        if (!asleep) {
          trg_blink.fire()
          setBlinkFeed((f) => ({ count: f.count + 1, lastAt: Date.now() }))
        }
        schedule()
      }, delay)
    }
    schedule()
    return () => clearTimeout(blinkTimeout.current)
  }, [trg_blink])

  return (
    <>
      <div className="bg-glow">
        <div className="glow-terracotta" />
        <div className="glow-sage" />
        <div className="glow-rose" />
      </div>

      {/* ================= HERO — LIVE DEMO ================= */}
      <div className="layout-wrap">
        <div className="layout">
          <div className="stage">
            <div className="canvas-wrap">
              <RiveComponent />
            </div>
          </div>

          <div className="panel">
            <div className="top-tag">
              <span className="pulse" />
              Live State Machine
            </div>
            <h1>Health Dog</h1>
            <p className="sub">
              11 triggers, all one-shot — tap anything below to test it live
              on the canvas.
            </p>

            <TriggerGroup title="Blink" colorVar="--sage" items={BLINK} onFire={fire} />
            <TriggerGroup title="Idle Variations" colorVar="--terracotta" items={IDLE_VARIATIONS} onFire={fire} />
            <TriggerGroup title="Main Triggers" colorVar="--rose" items={MAIN_TRIGGERS} onFire={fire} />

            <div className="state-readout">
              <span className="live-dot" />
              last fired: <b>{lastFired}</b> · state: <b>{currentState}</b>
            </div>

            <a className="scroll-cue" href="#docs">
              <span>Integration docs</span>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                <path d="M6 9l6 6 6-6" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </a>
          </div>
        </div>
      </div>

      {/* ================= DOCUMENTATION ================= */}
      <div id="docs" className="docs">
        <DocsNav />

        <div className="docs-body">

          <DocSection id="overview" eyebrow="Overview" title="A loyal companion, entirely trigger-driven">
            <p>
              Health Dog runs on a single Rive <b>State Machine</b> — named{' '}
              <code>Dog Controller</code> (renamed from Rive's default,
              verified in the file). All 11 inputs are Triggers —
              there are no Number or Boolean inputs to manage; every
              behavior is a one-shot fire-and-forget call.
            </p>
            <div className="badge-row">
              <span className="badge">JavaScript</span>
              <span className="badge">React Native</span>
              <span className="badge">Rive Runtime</span>
            </div>
          </DocSection>

          <DocSection id="architecture" eyebrow="Architecture" title="Three base poses, not one rig">
            <p>
              Sitting, standing, and sleeping are three independently rigged
              pose groups on the same artboard —{' '}
              <code>sit_base</code>, <code>stand_base</code>,{' '}
              <code>sleep_base</code> — not one skeleton bent between poses.
              The transition triggers (<code>trg_stand_up</code>,{' '}
              <code>trg_sit_down</code>, <code>trg_sleep</code>,{' '}
              <code>trg_wake_up</code>) play hand-keyed in-between animation
              that blends from one pose group into the other.
            </p>
            <p>
              Practically, this just means: fire the transition trigger and
              wait for it to play through — there's no intermediate value to
              drive or hold, the same as every other trigger here.
            </p>
          </DocSection>

          <DocSection id="inputs" eyebrow="Inputs" title="All 11 triggers, grouped exactly as in the editor">
            <div className="group-block">
              <div className="group-block-title" style={{ '--gc': 'var(--sage)' }}>Blink</div>
              <div className="inputs-grid">
                <InputCard name="trg_blink" desc="Standard blink." />
                <InputCard name="trg_slow_blink" desc="Slower, softer blink — used for calmer moments (e.g. Gentle Concern, Sleep)." />
              </div>
            </div>
            <div className="group-block">
              <div className="group-block-title" style={{ '--gc': 'var(--terracotta)' }}>Idle Variation Triggers</div>
              <div className="inputs-grid">
                <InputCard name="trg_idle_b" desc="Switches to the Sitting Idle B variation." />
                <InputCard name="trg_idle_c" desc="Switches to the Sitting Idle C variation." />
              </div>
            </div>
            <div className="group-block">
              <div className="group-block-title" style={{ '--gc': 'var(--rose)' }}>Main Triggers</div>
              <div className="inputs-grid">
                <InputCard name="trg_onboarding" desc="Sitting pose → curiosity look → tail wag/happy → settles into looping happy idle." />
                <InputCard name="trg_stand_up" desc="Sit Base → Stand Base. Home → Companion screen transition." />
                <InputCard name="trg_sit_down" desc="Stand Base → Sit Base. Companion → Home screen transition." />
                <InputCard name="trg_sleep" desc="Sit Base → Sleep Base. Very low companion health, or nighttime." />
                <InputCard name="trg_wake_up" desc="Sleep Base → Sit Base. Opens eyes, stretches, yawns, returns to sitting." />
                <InputCard name="trg_celebrate" desc="Starts and ends in the sitting pose. Small jump, happy bark, tail wag. Milestones / goals / reward screens." />
                <InputCard name="trg_concern" desc="Head slightly lowered, softer eyes, slower blinking, little/no tail movement. Shown while the user is struggling (cravings / logged pouches) — never disappointed or judgmental." />
              </div>
            </div>
          </DocSection>

          <DocSection id="js" eyebrow="JavaScript" title="JavaScript example">
            <CodeBlock code={JS_EXAMPLE} />
          </DocSection>

          <DocSection id="rn" eyebrow="React Native" title="React Native example">
            <CodeBlock code={RN_EXAMPLE} />
          </DocSection>

          <DocSection id="auto-blink" eyebrow="Automatic Blink" title="The one explicit timing requirement">
            <p>
              The Animation Brief specifies exactly one random-timing rule,
              for Idle: <i>"randomized blinks (3–6s)"</i>. Everything else
              (including the sword/shield-style "occasional" language that
              doesn't apply here) is a judgment call, not a client spec —
              this one is not.
            </p>
            <p>
              <b>Suppressed entirely during Sleep Loop</b> — the dog doesn't
              blink while asleep. The auto-scheduler checks the live state
              (via <code>onStateChange</code>) before every fire and skips
              it silently if the current state is Sleep Loop, then keeps
              the timer running so blinking resumes the moment the dog
              wakes up. The manual Blink buttons above are left
              unrestricted, since they're a testing tool, not production
              behavior.
            </p>
            <LiveFeed
              label="Live on the canvas above"
              count={blinkFeed.count}
              lastAt={blinkFeed.lastAt}
              noun="blink"
            />
            <CodeBlock code={AUTO_BLINK} />
          </DocSection>

          <DocSection id="best-practices" eyebrow="Best Practices" title="Style direction, in the client's own words">
            <ul className="check-list">
              <li>"Calm, soft, warm, expressive — never overly energetic/cartoonish."</li>
              <li>"Slow, soft easing, no sudden/snappy motion."</li>
              <li>"Emotion mainly through eyes/head/body language, not exaggerated movement."</li>
              <li>"Tail movement usually small, bigger only in happy moments."</li>
              <li>"Concern should be very subtle and empathetic, never disappointed or judgmental."</li>
              <li>Don't fire two Main Triggers back-to-back without letting the first play through — each one assumes it's starting from a settled pose.</li>
            </ul>
          </DocSection>

          <DocSection id="checklist" eyebrow="Integration Checklist" title="Ship it">
            <ul className="check-list boxes">
              <li>Import the <code>.riv</code> file</li>
              <li>Load <code>Dog Controller</code> (renamed from the Rive default)</li>
              <li>Wire the 7 Main Triggers to their app events</li>
              <li>Schedule <code>trg_blink</code> on a random 3–6s interval, skipped during Sleep Loop</li>
              <li>Decide when (if ever) the app calls <code>trg_slow_blink</code> / <code>trg_idle_b</code> / <code>trg_idle_c</code> directly, vs. leaving them automatic</li>
              <li>Done</li>
            </ul>
          </DocSection>

          <footer className="docs-footer">
            Health Dog · Dog Controller · Rive integration docs
          </footer>
        </div>
      </div>
    </>
  )
}

function TriggerGroup({ title, colorVar, items, onFire }) {
  return (
    <div className="trigger-group" style={{ '--group-color': `var(${colorVar})` }}>
      <div className="group-label">{title}</div>
      <div className="trigger-grid">
        {items.map((item) => (
          <button key={item.name} className="chip-btn" onClick={() => onFire(item.name, item.label)}>
            <span className="chip-dot" />
            {item.label}
          </button>
        ))}
      </div>
    </div>
  )
}

function DocsNav() {
  const items = [
    ['overview', 'Overview'],
    ['architecture', 'Architecture'],
    ['inputs', 'Inputs'],
    ['js', 'JavaScript'],
    ['rn', 'React Native'],
    ['auto-blink', 'Auto Blink'],
    ['best-practices', 'Best Practices'],
    ['checklist', 'Checklist'],
  ]
  return (
    <nav className="docs-nav">
      {items.map(([id, label]) => (
        <a key={id} href={`#${id}`}>{label}</a>
      ))}
    </nav>
  )
}

function DocSection({ id, eyebrow, title, children }) {
  return (
    <section id={id} className="doc-section">
      <div className="doc-eyebrow">{eyebrow}</div>
      <h2>{title}</h2>
      {children}
    </section>
  )
}

function InputCard({ name, desc }) {
  return (
    <div className="input-card">
      <div className="input-kind">Trigger</div>
      <code>{name}</code>
      <p>{desc}</p>
    </div>
  )
}

function LiveFeed({ label, count, lastAt, noun }) {
  const [, forceTick] = useState(0)
  useEffect(() => {
    const id = setInterval(() => forceTick((n) => n + 1), 1000)
    return () => clearInterval(id)
  }, [])
  const secondsAgo = lastAt ? Math.max(0, Math.round((Date.now() - lastAt) / 1000)) : null
  return (
    <div className="live-feed">
      <span className="live-feed-dot" />
      <span className="live-feed-label">{label}</span>
      <span className="live-feed-value">
        {count === 0 ? `waiting for first ${noun}…` : `${count} fired · last ${secondsAgo}s ago`}
      </span>
    </div>
  )
}

function CodeBlock({ code }) {
  return <pre className="code-block"><code>{code}</code></pre>
}

const JS_EXAMPLE = `import { Rive, Fit, Alignment, Layout } from '@rive-app/canvas'

const r = new Rive({
  src: 'health-dog.riv',
  canvas: document.getElementById('dog-canvas'),
  autoplay: true,
  stateMachines: 'Dog Controller',
  layout: new Layout({ fit: Fit.Contain, alignment: Alignment.Center }),
  onLoad: () => {
    const inputs = r.stateMachineInputs('Dog Controller')
    const standUp = inputs.find(i => i.name === 'trg_stand_up')
    const celebrate = inputs.find(i => i.name === 'trg_celebrate')

    standUp.fire()   // Home → Companion transition
    celebrate.fire() // milestone / reward moment
  },
})`

const RN_EXAMPLE = `import Rive from 'rive-react-native'

const SM = 'Dog Controller'

export function HealthDog() {
  const riveRef = useRef(null)
  const fire = (name) => riveRef.current?.fireState(SM, name)

  const onGoalHit = () => fire('trg_celebrate')
  const onCravingLogged = () => fire('trg_concern')
  const goToCompanionScreen = () => fire('trg_stand_up')
  const goToHomeScreen = () => fire('trg_sit_down')

  return (
    <Rive
      ref={riveRef}
      resourceName="health_dog"
      stateMachineName={SM}
      autoplay
      style={{ width: '100%', height: 320 }}
    />
  )
}`

const AUTO_BLINK = `function scheduleBlink(trg_blink, getCurrentState) {
  const next = 3000 + Math.random() * 3000 // 3–6s, per the Animation Brief
  setTimeout(() => {
    const asleep = getCurrentState().includes('Sleep')
    if (!asleep) trg_blink?.fire()
    scheduleBlink(trg_blink, getCurrentState)
  }, next)
}

// getCurrentState() reads the live state name — e.g. tracked from the
// onStateChange event (web) or onStateChanged callback (React Native)
scheduleBlink(trg_blink, getCurrentState)`
