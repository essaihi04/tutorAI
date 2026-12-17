import { BookOpen, FileCheck2, FlaskConical, Home, MessageCircle, PencilLine } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import type { StudentNavKey } from './StudentNavigation';

const ITEMS = [
  { key: 'today' as const, icon: Home, label: "Aujourd'hui", path: '/dashboard' },
  { key: 'courses' as const, icon: BookOpen, label: 'Cours', path: '/courses' },
  { key: 'exercices' as const, icon: PencilLine, label: 'Exercices', path: '/exercices' },
  { key: 'labo' as const, icon: FlaskConical, label: 'Labo', path: '/laboratoire' },
  { key: 'tutor' as const, icon: MessageCircle, label: 'Tuteur', path: '/tutor' },
  { key: 'exam' as const, icon: FileCheck2, label: 'Examens', path: '/exam' },
];

export default function MobileBottomNav({ active }: { active: StudentNavKey }) {
  const navigate = useNavigate();

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-40 border-t border-white/[0.07] bg-[#070718]/92 backdrop-blur-2xl md:hidden"
      style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
      aria-label="Navigation principale"
    >
      <div className="mx-auto grid max-w-md px-1 py-1.5 court:max-w-2xl court:py-0.5" style={{ gridTemplateColumns: `repeat(${ITEMS.length}, minmax(0, 1fr))` }}>
        {ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = item.key === active;
          return (
            <button
              key={item.key}
              onClick={() => navigate(item.path)}
              className={`relative flex min-w-0 flex-col items-center justify-center gap-1 rounded-xl px-1 py-2 transition-colors court:flex-row court:gap-1.5 court:py-1.5 ${
                isActive ? 'text-cyan-300' : 'text-white/40 hover:text-white/70'
              }`}
              aria-current={isActive ? 'page' : undefined}
            >
              {isActive && <span className="absolute -top-1.5 court:-top-0.5 h-0.5 w-10 rounded-full bg-gradient-to-r from-indigo-400 to-cyan-300" />}
              <Icon className="h-5 w-5 court:h-4 court:w-4 shrink-0" />
              <span className="max-w-full whitespace-nowrap text-[10px] tracking-tight court:text-[12px] court:tracking-normal font-bold">{item.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
