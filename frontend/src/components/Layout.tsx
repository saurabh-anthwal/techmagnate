import { NavLink, Outlet, useNavigate } from 'react-router-dom'

export function Layout() {
  const navigate = useNavigate()
  const link = ({ isActive }: { isActive: boolean }) =>
    `rounded-full px-3 py-1.5 text-sm font-medium ${
      isActive ? 'bg-brand' : 'text-black/60 hover:bg-black/5'
    }`

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-10 flex flex-wrap items-center justify-between gap-3 border-b border-black/10 bg-white px-5 py-3">
        <p className="font-semibold">
          <span className="text-brand cursor-pointer hover:opacity-80" onClick={() => navigate('/')}>Techmagnate</span>
        </p>
        <nav className="flex gap-1">
          <NavLink to="/" className={link}>
            Dashboard
          </NavLink>
          <NavLink to="/create" className={link}>
            Create Task
          </NavLink>
          <NavLink to="/bulk" className={link}>
            Bulk Upload
          </NavLink>
        </nav>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-6">
        <Outlet />
      </main>
    </div>
  )
}
