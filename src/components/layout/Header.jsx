// The top nav changes with the account type: guest, client, or admin.
const LINKS = {
  guest: [['home', 'Home'], ['menu', 'Menu & Rates'], ['login', 'Login']],
  client: [['home', 'Home'], ['menu', 'Menu & Rates'], ['calendar', 'Book'], ['my-bookings', 'My Bookings'], ['payments', 'Payments']],
  admin: [['home', 'Home'], ['dashboard', 'Dashboard'], ['bookings', 'Bookings'], ['admin-payments', 'Payments']]
}

export default function Header({ user, page, onLogout, theme, onToggleTheme }) {
  const on = k => page === k || (k === 'calendar' && ['book', 'confirm'].includes(page))
  return (
    <header>
      <div className="nav">
        <a className="brand" href="#home"><img className="logo-img" src="/images/logo/logo.png" alt="" />Pastora’s Catering</a>
        {LINKS[user ? user.role : 'guest'].map(([k, n]) => <a key={k} className={`l ${on(k) ? 'on' : ''}`} href={`#${k}`}>{n}</a>)}
        <button className="theme" onClick={onToggleTheme} aria-label="Toggle night mode">{theme === 'dark' ? '☀ Light mode' : '☾ Night mode'}</button>
        {user && <><span className="chip">{user.name}</span><a className="l" href="#home" onClick={onLogout}>Log out</a></>}
      </div>
    </header>
  )
}
