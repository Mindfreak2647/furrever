import './About.css'

const Paw = () => (
  <svg viewBox="0 0 64 64" fill="currentColor" aria-hidden="true">
    <ellipse cx="11" cy="28" rx="7" ry="9" /><ellipse cx="24" cy="13" rx="7" ry="10" />
    <ellipse cx="42" cy="13" rx="7" ry="10" /><ellipse cx="55" cy="28" rx="7" ry="9" />
    <path d="M32 27c10 0 20 14 20 23 0 12-14 5-20 5s-20 7-20-5c0-9 10-23 20-23z" />
  </svg>
)

const Icon = ({ d }: { d: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"
    strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>
)

const FEATURES = [
  { tone: 'violet', title: 'Care with confidence', text: 'Keep track of health records, appointments and treatments.',
    icon: 'M12 21S3 15 3 8.8A4.8 4.8 0 0 1 12 6a4.8 4.8 0 0 1 9 2.8C21 15 12 21 12 21zM12 9v6M9 12h6' },
  { tone: 'gold', title: 'Smarter pet care', text: 'Get AI-powered assistance for better decisions and care.',
    icon: 'M5 9h14v10H5zM12 9V5M12 4h.01M9 13h.01M15 13h.01M9 16h6M2 13v3M22 13v3' },
  { tone: 'blush', title: 'Memories that last', text: 'Capture and cherish every special moment together.',
    icon: 'M4 4h16v16H4zM4 17l5-5 4 4 3-3 4 4M9 8.5h.01' },
]

export default function About({ onHome }: { onHome: () => void }) {
  return (
    <section className="page about">
      <div className="crumbs"><button onClick={onHome}>🏠 Home</button> / <span>About Us</span></div>

      <div className="about-title">
        <span className="about-logo"><Paw /><i>♥</i></span>
        <div><h1>About Furrever</h1><p>Because love lasts forever.</p></div>
      </div>

      <div className="about-banner">
        <div className="about-quote">
          <h2>Every bond has a story.<br />Every story deserves to be treasured.</h2>
          <p>At Furrever, we believe the love you share with your pets deserves to be remembered, understood and cared for at every stage of their lives.</p>
        </div>
        <img src="/images/about-hero.png" alt="A man sitting with his dog and cat, watching the sunset" />
      </div>

      <h2 className="about-heading"><Paw /> Our Story</h2>
      <p><b>Furrever</b> was born from a simple belief: that pet care should be as meaningful as the bond we share with our furry family. We bring together pet health, daily care and cherished memories in one thoughtful, easy-to-use platform.</p>

      <div className="about-cards">
        {FEATURES.map((f) => (
          <div className={`about-card ${f.tone}`} key={f.title}>
            <span><Icon d={f.icon} /></span>
            <div><h3>{f.title}</h3><p>{f.text}</p></div>
          </div>
        ))}
      </div>

      <div className="about-mission">
        <Icon d="M12 3a9 9 0 1 0 9 9M12 7a5 5 0 1 0 5 5M12 12l7-7M16 4v4h4" />
        <div>
          <h3>Our Mission</h3>
          <p>To make pet care more connected, intelligent and meaningful through technology, helping pet parents spend less time managing and more time enjoying the companionship they cherish.</p>
        </div>
      </div>

      <div className="about-sign"><Paw /> Furrever, because love lasts forever.</div>
      <small>Furrever gives general guidance and is not a replacement for a vet.</small>
    </section>
  )
}
