import {
  Banknote,
  Briefcase,
  Car,
  CreditCard,
  Gamepad2,
  Gift,
  GraduationCap,
  HeartPulse,
  Home,
  Landmark,
  Laptop,
  PiggyBank,
  Plane,
  PlusCircle,
  Repeat,
  ShoppingBag,
  Tag,
  TrendingUp,
  Utensils,
  Wallet,
  Zap,
  type LucideProps,
} from 'lucide-react'
import type { ComponentType } from 'react'

const ICON_MAP: Record<string, ComponentType<LucideProps>> = {
  wallet: Wallet,
  landmark: Landmark,
  'credit-card': CreditCard,
  banknote: Banknote,
  'piggy-bank': PiggyBank,
  'trending-up': TrendingUp,
  briefcase: Briefcase,
  laptop: Laptop,
  utensils: Utensils,
  home: Home,
  car: Car,
  'heart-pulse': HeartPulse,
  'gamepad-2': Gamepad2,
  'graduation-cap': GraduationCap,
  repeat: Repeat,
  'shopping-bag': ShoppingBag,
  zap: Zap,
  plane: Plane,
  gift: Gift,
  'plus-circle': PlusCircle,
  tag: Tag,
}

interface DynamicIconProps extends LucideProps {
  name: string
}

export function DynamicIcon({ name, ...props }: DynamicIconProps) {
  const IconComponent = ICON_MAP[name] ?? Tag
  return <IconComponent {...props} />
}
