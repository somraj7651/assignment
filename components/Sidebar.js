import Link from 'next/link';
import LogoutButton from './LogoutButton';

const NAV = {
  admin: [
    { href: '/dashboard', label: 'Overview', code: '01' },
    { href: '/dashboard/students', label: 'Students', code: '02' },
    { href: '/dashboard/teachers', label: 'Faculty', code: '03' },
    { href: '/dashboard/courses', label: 'Courses', code: '04' },
    { href: '/dashboard/attendance', label: 'Attendance', code: '05' },
    { href: '/dashboard/notices', label: 'Notices', code: '06' },
    { href: '/dashboard/profile', label: 'Profile', code: '07' },
  ],
  teacher: [
    { href: '/dashboard', label: 'Overview', code: '01' },
    { href: '/dashboard/courses', label: 'My courses', code: '02' },
    { href: '/dashboard/attendance', label: 'Attendance', code: '03' },
    { href: '/dashboard/notices', label: 'Notices', code: '04' },
    { href: '/dashboard/profile', label: 'Profile', code: '05' },
  ],
  student: [
    { href: '/dashboard', label: 'Overview', code: '01' },
    { href: '/dashboard/courses', label: 'My courses', code: '02' },
    { href: '/dashboard/attendance', label: 'Attendance', code: '03' },
    { href: '/dashboard/notices', label: 'Notices', code: '04' },
    { href: '/dashboard/profile', label: 'Profile', code: '05' },
  ],
};

const ROLE_LABEL = {
  admin: 'Registrar',
  teacher: 'Faculty',
  student: 'Student',
};

export default function Sidebar({ user }) {
  const items = NAV[user.role] || [];

  return (
    <aside className="w-64 bg-ink text-parchment flex flex-col shrink-0">
      <div className="p-6 border-b border-parchment/10">
        <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-brasslight">Est. 1894</p>
        <p className="font-display text-lg mt-1">Ridgeway College</p>
      </div>

      <nav className="flex-1 py-4">
        {items.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="flex items-center gap-3 px-6 py-2.5 text-sm text-parchment/80 hover:text-parchment hover:bg-white/5 transition-colors"
          >
            <span className="font-mono text-[10px] text-brass">{item.code}</span>
            {item.label}
          </Link>
        ))}
      </nav>

      <div className="p-6 border-t border-parchment/10">
        <p className="text-sm font-medium">{user.name}</p>
        <p className="text-xs text-slate uppercase tracking-wide mt-0.5">{ROLE_LABEL[user.role]}</p>
        {user.registryId && (
          <p className="font-mono text-[11px] text-brasslight mt-1">{user.registryId}</p>
        )}
        <div className="mt-3">
          <LogoutButton />
        </div>
      </div>
    </aside>
  );
}
