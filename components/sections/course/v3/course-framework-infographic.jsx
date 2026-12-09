import { Layers, Package, RefreshCw, TriangleAlert } from "lucide-react";

/**
 * One framework's infographic (`course_frameworks.items[]`), as in the
 * course design: header badge, title and problem, the diagram, the outcome
 * column, then the continuity line and the core-philosophy band.
 *
 * Styled by `course-frameworks.module.css`, which scopes the design's class
 * names under its `.fw` root. That root sits on `CourseFrameworks`, so this
 * component only renders inside it. Server Component: the markup reaches
 * the browser as HTML, never as client JS.
 *
 * Icon fields are inline SVG markup (like the CMS's `svg_image`), injected
 * with the element that owns them so the design's `> svg` selectors still
 * match. Text that shares an element with an icon is escaped first.
 */
export default function CourseFrameworkInfographic({ item }) {
  const d = item.diagram ?? {};
  const Diagram = DIAGRAMS[d.type];

  return (
    <figure className={`nx-fwi is-gen${d.type === "loop" ? " is-loop" : ""}`} id={item.id} aria-label={`${item.title} infographic`}>
      <div className="nx-fwi-canvas">
        <header className="nx-fwi-top">
          <img className="nx-fwi-logo" src="/course/frameworks/edstellar-logo.svg" alt="Edstellar" title="Edstellar" width={318} height={111} />
          <div className="nx-fwi-badge">
            <span className="nx-fwi-badge-id">
              <b>Edstellar Framework</b> <b>{item.code}</b> <i>|</i> {item.version}
            </span>
            {item.module_label && (
              <span className="nx-fwi-badge-mod">
                <Layers aria-hidden="true" />
                {item.module_label}
              </span>
            )}
          </div>
        </header>

        <div className="nx-fwi-intro">
          <h3 className="nx-fwi-title">
            {item.title_lines?.map((line, i) => (
              <span key={line}>
                {i > 0 && " "}
                {line}
              </span>
            ))}
          </h3>
          <svg className="nx-fwi-swoosh" viewBox="0 0 200 14" aria-hidden="true">
            <path d="M3 11 Q100 0 197 6" stroke="var(--color-lime)" strokeWidth="6" fill="none" strokeLinecap="round" />
          </svg>
          <p className="nx-fwi-desc">{item.description}</p>
          {item.problem?.text && (
            <div className="nx-fwi-facts">
              <div className="is-problem">
                <span>
                  <TriangleAlert aria-hidden="true" />
                  {item.problem.heading}
                </span>
                <p>{item.problem.text}</p>
              </div>
            </div>
          )}
          {item.scene && <Raw as="div" className="nx-fwi-scene" html={item.scene} />}
        </div>

        {Diagram && <Diagram d={d} />}

        {item.outcome && (
          <aside className="nx-fwi-outcome">
            <p className="nx-fwi-outcome-h">{item.outcome.heading}</p>
            {item.outcome.items?.map((o) => (
              <div className="nx-fwi-oc" key={o.title}>
                <Raw html={o.icon} />
                <p>
                  <b>{o.title}</b> {o.text}
                </p>
              </div>
            ))}
            {item.outcome.asset && (
              <div className="nx-fwi-asset">
                <span>
                  <Package aria-hidden="true" />
                  {item.outcome.asset_heading}
                </span>
                <p>{item.outcome.asset}</p>
              </div>
            )}
          </aside>
        )}

        {item.continuity?.title && (
          <p className="nx-fwi-cont">
            <span>
              <RefreshCw aria-hidden="true" />
            </span>
            <span className="nx-fwi-cont-t">
              <b>{item.continuity.title}</b> {item.continuity.text}
            </span>
          </p>
        )}
        {item.philosophy?.title && (
          <p className="nx-fwi-band">
            <i aria-hidden="true" />
            <span>
              <b>{item.philosophy.title}</b> {item.philosophy.text}
            </span>
            <i aria-hidden="true" />
          </p>
        )}
      </div>
    </figure>
  );
}

const esc = (text = "") => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** An element whose content is trusted SVG markup from the data (plus escaped text). */
function Raw({ as: Tag = "span", html, ...rest }) {
  if (!html) return null;
  return <Tag {...rest} dangerouslySetInnerHTML={{ __html: html }} />;
}

/** Icon, number + name, text: the step cell most diagrams share. */
function StepBits({ s, number = true }) {
  return (
    <>
      <Raw className="nx-d-ic" html={s.icon} />
      <span className="nx-d-name">
        {number && s.number && <small>{s.number}</small>}
        <b>{s.title}</b>
      </span>
      <span className="nx-d-txt">{s.text}</span>
    </>
  );
}

function Output({ s }) {
  if (!s.output) return null;
  return <Raw className="nx-d-out" html={(s.output_icon ?? "") + esc(s.output)} />;
}

function LoopDiagram({ d }) {
  return (
    <div className="nx-fwi-loop">
      <div className="nx-fwi-loop-c">
        <span className="nx-fwi-glow" aria-hidden="true" />
        <Raw className="nx-fwi-core" aria-hidden="true" html={d.core_icon} />
        {/* The wrapper takes the arrows' class too, so it fills the ring like the bare SVG did. */}
        <Raw className="nx-fwi-arrows" aria-hidden="true" html={d.arrows} />
        <ol className="nx-fwi-stages">
          {d.stages?.map((s) => (
            <li
              key={s.title}
              className="nx-fwi-card"
              style={{ "--x": s.box.x, "--y": s.box.y, "--w": s.box.w, "--h": s.box.h }}
            >
              <Raw className="nx-fwi-ic" html={s.icon} />
              <span className="nx-fwi-head">
                <small>{s.number}</small>
                <b>{s.title}</b>
              </span>
              <p>{s.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}

function FunnelDiagram({ d }) {
  const dec = d.decide ?? {};
  return (
    <div className="nx-fwi-dia nx-d-funnel">
      <div className="nx-dfun">
        <Raw className="nx-dfun-in" html={(d.input_icon ?? "") + esc(d.input)} />
        {d.steps?.map((s, k) => (
          <div className="nx-dfun-row" key={s.title} style={{ "--k": k }}>
            <StepBits s={s} />
          </div>
        ))}
        <Raw className="nx-dfun-arrow" html={d.arrow} />
        <div className="nx-dfun-decide">
          <p>
            <small>{dec.number}</small>
            <b>{dec.title}</b> {dec.text}
          </p>
          <div className="nx-dfun-chips">
            {dec.chips?.map((c) => (
              <Raw key={c.label} className={c.ok ? "is-ok" : undefined} html={c.icon + esc(c.label)} />
            ))}
          </div>
          <Output s={dec} />
        </div>
      </div>
    </div>
  );
}

function LanesDiagram({ d }) {
  const [decides, enforces] = d.lanes ?? [];
  return (
    <div className="nx-fwi-dia nx-d-lanes">
      <div className="nx-dlane">
        {decides && <Raw className="nx-dlane-h is-h" html={decides.icon + esc(decides.label)} />}
        {enforces && <Raw className="nx-dlane-h is-a" html={enforces.icon + esc(enforces.label)} />}
        <span className="nx-dlane-bg is-h" />
        <span className="nx-dlane-bg is-a" />
        <span className="nx-dlane-fence">
          <i>{d.boundary}</i>
        </span>
        {d.steps?.map((s, k) => (
          <div
            className="nx-dlane-card"
            key={s.title}
            style={{ gridRow: d.steps_rows?.[k] ?? k + 2, "--o": d.steps_order?.[k] ?? 2 * k + 1 }}
          >
            <StepBits s={s} />
          </div>
        ))}
        {d.crossings?.map((x) => (
          <Raw
            key={`${x.row}-${x.back}`}
            className={`nx-dlane-x${x.back ? " is-back" : ""}`}
            style={{ gridRow: x.row }}
            html={x.icon}
          />
        ))}
        {d.agent_steps?.map((s) => (
          <div className="nx-dlane-agent" key={s.title} style={{ gridRow: s.row, "--o": 8 }}>
            <StepBits s={s} number={false} />
          </div>
        ))}
      </div>
    </div>
  );
}

function PlaybookDiagram({ d }) {
  return (
    <div className="nx-fwi-dia nx-d-play">
      <div className="nx-dplay">
        {d.steps?.map((s) => (
          <div className="nx-dplay-card" key={s.title} style={{ gridRow: s.row, gridColumn: s.col }}>
            <span className={`nx-dplay-st is-${s.status_tone}`}>{s.status}</span>
            <StepBits s={s} />
            <Output s={s} />
          </div>
        ))}
        {d.arrows?.map((a) => (
          <Raw
            key={`${a.row}-${a.col}`}
            className={`nx-dplay-a${a.down ? " is-d" : ""}`}
            style={{ gridRow: a.row, gridColumn: a.col }}
            html={a.icon}
          />
        ))}
      </div>
    </div>
  );
}

function CanvasDiagram({ d }) {
  return (
    <div className="nx-fwi-dia nx-d-canvas">
      <div className="nx-dcan">
        <p className="nx-dcan-h">
          <b>{d.title}</b>
          {d.fields?.map((f) => (
            <span key={f}>{f}</span>
          ))}
        </p>
        <div className="nx-dcan-grid">
          {d.cells?.map((c) => (
            <div className={`nx-dcan-cell${c.decide ? " is-decide" : ""}`} key={c.title}>
              <span className="nx-dcan-top">
                <Raw className="nx-d-ic" html={c.icon} />
                <small>{c.number}</small>
              </span>
              <b>{c.title}</b>
              <span className="nx-d-txt">{c.text}</span>
              <Raw className="nx-dcan-viz" aria-hidden="true" html={c.viz} />
              <Output s={c} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function StairsDiagram({ d }) {
  return (
    <div className="nx-fwi-dia nx-d-stairs">
      <div className="nx-dstair">
        <div className="nx-dstair-steps">
          {d.levels?.map((l, k) => (
            <div className="nx-dstair-col" key={l.title} style={{ "--lv": k }}>
              <div className="nx-dstair-card">
                <Raw className="nx-d-ic" html={l.icon} />
                <small>{l.level}</small>
                <b>{l.title}</b>
                <span className="nx-d-txt">{l.text}</span>
              </div>
              <span className="nx-dstair-riser">
                <i>{k + 1}</i>
              </span>
            </div>
          ))}
        </div>
        <div className="nx-dstair-dims">
          <span className="nx-dstair-k">{d.dimensions_label}</span>
          {d.dimensions?.map((x) => (
            <Raw key={x.label} className="nx-dstair-dim" html={x.icon + esc(x.label)} />
          ))}
        </div>
      </div>
    </div>
  );
}

const DIAGRAMS = {
  loop: LoopDiagram,
  funnel: FunnelDiagram,
  lanes: LanesDiagram,
  playbook: PlaybookDiagram,
  canvas: CanvasDiagram,
  stairs: StairsDiagram,
};
