import { Bug, Brain, Compass, Crown, Heart, Infinity as InfinityIcon, Layers, Map, Music, Network, Sparkles, Star, Trees, Trophy, type LucideIcon } from 'lucide-react';

const ICONS: Record<string, LucideIcon> = {
  music: Music,
  sparkles: Sparkles,
  heart: Heart,
  compass: Compass,
  layers: Layers,
  brain: Brain,
  map: Map,
  crown: Crown,
  bug: Bug,
  trees: Trees,
  network: Network,
  infinity: InfinityIcon,
  star: Star,
};

export function AchievementIcon({ name, className }: { name: string; className?: string }) {
  const Icon = ICONS[name] ?? Trophy;
  return <Icon aria-hidden className={className} />;
}
