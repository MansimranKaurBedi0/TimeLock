export default function AuthCard({ title, intro, children, footer }) {
  return (
    <main className="auth">
      <p className="brand">⏳ Time Lock</p>
      <section className="card">
        <h1>{title}</h1>
        {intro && <p className="muted">{intro}</p>}
        {children}
      </section>
      {footer && <p className="muted auth-footer">{footer}</p>}
    </main>
  )
}
