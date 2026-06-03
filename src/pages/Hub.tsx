import { Link } from 'react-router-dom'
import { AppHeader } from '@/components/layout/AppHeader'
import s from './Hub.module.css'

const cards = [
  {
    num: '01',
    title: 'Component library',
    desc: 'Tokens, 12 field components with every state, buttons, validation, and form chrome — live and accessible.',
    link: '/components',
    cta: 'Open the library',
    feature: false,
  },
  {
    num: '02',
    title: 'The worked form',
    desc: 'The Lifetime ISA transfer, assembled entirely from the library. Multi-step, conditional, validated, with save-and-resume and a recap.',
    link: '/form/lisa-transfer',
    cta: 'Try the form',
    feature: true,
  },
  {
    num: '03',
    title: 'Embed launcher',
    desc: 'Launch the form from any existing HL page with a small standalone script. Zero dependencies.',
    link: '/embed',
    cta: 'See embed demo',
    feature: false,
  },
]

const pillars = [
  { key: 'SCHEMA',     title: 'A form is data',       desc: 'Sections, fields, rules, and copy live in one schema file. New forms are authored, not engineered.' },
  { key: 'COMPONENTS', title: "Assemble, don't draw",  desc: '12 field types cover the vast majority of 170 paper forms. New types are added to the library once, for everyone.' },
  { key: 'TOKENS',     title: 'Reskin in one file',    desc: 'Colour, type, spacing, and radius are tokens. A brand refresh — or a sub-brand — reflows everywhere at once.' },
  { key: 'COPY',       title: 'Versioned regulation',  desc: 'Declarations and notices are reusable content blocks. Legal edits the wording once; every citing form updates.' },
  { key: 'EMBED',      title: 'Launch from anywhere',  desc: 'One parameterised snippet opens any form from any existing HL page, in a modal or full page.' },
  { key: 'ACCESS',     title: 'AA, inherited',         desc: 'WCAG 2.2 AA is solved inside the components — labels, focus order, keyboard nav, announced errors — so every form gets it free.' },
]

export default function Hub() {
  return (
    <div className={s.page}>
      <AppHeader right={<span className={s.tag}>migrating 170 forms · 1 of 170 worked</span>} />

      <main>
        <div className={s.wrap}>
          <section className={s.hero}>
            <p className={s.eyebrow}>Hargreaves Lansdown · digital onboarding</p>
            <h1 className={s.h1}>A single framework for every form HL sends.</h1>
            <p className={s.lede}>
              We're turning ~170 paper and PDF forms into one digital journey. This proof of
              concept builds the reusable foundation — tokens, components, an embed pattern — and
              demonstrates it end-to-end on the Lifetime ISA transfer form. Every decision is
              judged by one question: will it scale to 170?
            </p>
            <dl className={s.meta}>
              <div className={s.metaItem}><dt>Worked form</dt><dd>ISA → Lifetime ISA transfer</dd></div>
              <div className={s.metaItem}><dt>Components</dt><dd>12 field types, fully AA</dd></div>
              <div className={s.metaItem}><dt>End state</dt><dd>1 page per form</dd></div>
            </dl>
          </section>

          <p className={s.phaseLabel}>The deliverables</p>
          <div className={s.cards}>
            {cards.map((card) => (
              <Link key={card.link} to={card.link} className={`${s.card} ${card.feature ? s.feature : ''}`}>
                <span className={s.num}>{card.num}</span>
                <h2 className={s.cardTitle}>{card.title}</h2>
                <p className={s.cardDesc}>{card.desc}</p>
                <span className={s.go}>
                  {card.cta}
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
                </span>
              </Link>
            ))}
          </div>

          <section className={s.scale}>
            <h2 className={s.scaleTitle}>Why this carries the other 169</h2>
            <div className={s.pillars}>
              {pillars.map((p) => (
                <div key={p.key} className={s.pillar}>
                  <span className={s.pillarKey}>{p.key}</span>
                  <div>
                    <h3 className={s.pillarTitle}>{p.title}</h3>
                    <p className={s.pillarDesc}>{p.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      </main>

      <footer className={s.footer}>
        <div className={s.wrap}>
          <span>HL Forms framework · proof of concept · phases 1–3 complete</span>
          <span className={s.flag}>⚑ Placeholder teal palette — swap real HL brand tokens in src/styles/tokens.css</span>
        </div>
      </footer>
    </div>
  )
}
