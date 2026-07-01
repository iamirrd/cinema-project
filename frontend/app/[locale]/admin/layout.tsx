import { Link } from '@/i18n/navigation';

const NAV_ITEMS = [
  { href: '/admin/movies',    label: 'Movies'       },
  { href: '/admin/showtimes', label: 'Showtimes'    },
  { href: '/admin/halls',     label: 'Cinema Halls' },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div>
      {/* Admin sub-nav */}
      <div className="bg-zinc-900 border-b border-zinc-800">
        <div className="max-w-6xl mx-auto px-4 h-11 flex items-center gap-1">
          <span className="text-xs text-zinc-600 uppercase tracking-widest me-3">Admin</span>
          {NAV_ITEMS.map(item => (
            <Link
              key={item.href}
              href={item.href}
              className="text-sm text-zinc-400 hover:text-amber-400 px-3 py-1 rounded transition-colors"
            >
              {item.label}
            </Link>
          ))}
        </div>
      </div>
      {children}
    </div>
  );
}
