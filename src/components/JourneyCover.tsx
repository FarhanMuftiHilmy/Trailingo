import React, { useState } from 'react';
import {
  BookOpen,
  Code2,
  Compass,
  Lightbulb,
  Music,
  Sparkles,
  Utensils,
} from 'lucide-react';
import { JourneyAccent, LearningCategory } from '../types/learning';

interface JourneyCoverProps {
  title: string;
  category: LearningCategory;
  accent: JourneyAccent;
  coverImage?: string;
  className?: string;
}

const GRADIENT_MAP: Record<JourneyAccent, string> = {
  cobalt: 'from-blue-50 via-indigo-50 to-slate-100 text-blue-700',
  emerald: 'from-emerald-50 via-teal-50 to-slate-100 text-emerald-700',
  amber: 'from-amber-50 via-orange-50 to-stone-100 text-amber-800',
  violet: 'from-violet-50 via-purple-50 to-slate-100 text-violet-700',
  rose: 'from-rose-50 via-red-50 to-stone-100 text-rose-700',
  teal: 'from-teal-50 via-cyan-50 to-slate-100 text-teal-700',
};

function CategoryIcon({ category }: { category: LearningCategory }) {
  const cls = 'w-8 h-8 opacity-80';
  switch (category) {
    case 'Languages':
      return <BookOpen className={cls} />;
    case 'Programming':
      return <Code2 className={cls} />;
    case 'Creative':
      return <Music className={cls} />;
    case 'Practical':
      return <Utensils className={cls} />;
    case 'Professional':
      return <Compass className={cls} />;
    case 'Academic':
      return <Lightbulb className={cls} />;
    default:
      return <Sparkles className={cls} />;
  }
}

export const JourneyCover: React.FC<JourneyCoverProps> = ({
  title,
  category,
  accent,
  coverImage,
  className = 'h-40 w-full',
}) => {
  const [imgError, setImgError] = useState(false);

  if (coverImage && !imgError) {
    return (
      <div className={`relative overflow-hidden bg-slate-100 ${className}`}>
        <img
          src={coverImage}
          alt={title}
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
        />
      </div>
    );
  }

  return (
    <div
      className={`relative overflow-hidden bg-gradient-to-br ${GRADIENT_MAP[accent]} flex items-center justify-center ${className}`}
    >
      <svg
        aria-hidden="true"
        className="absolute inset-0 w-full h-full opacity-25"
        viewBox="0 0 320 180"
        fill="none"
      >
        <circle cx="270" cy="36" r="64" stroke="currentColor" strokeWidth="1" />
        <circle cx="270" cy="36" r="38" stroke="currentColor" strokeWidth="1" strokeDasharray="4 4" />
        <path
          d="M-10 140 C 60 95, 130 165, 210 105 S 300 120, 340 80"
          stroke="currentColor"
          strokeWidth="1.5"
        />
      </svg>
      <div className="relative flex flex-col items-center gap-2 px-4 text-center">
        <div className="w-14 h-14 rounded-2xl bg-white/85 border border-black/5 shadow-xs flex items-center justify-center">
          <CategoryIcon category={category} />
        </div>
        <span className="text-xs font-medium tracking-wide opacity-75">{category}</span>
      </div>
    </div>
  );
};
