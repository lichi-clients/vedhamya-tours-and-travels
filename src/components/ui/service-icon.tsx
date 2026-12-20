import {
  Briefcase,
  Bus,
  Car,
  Compass,
  HeartHandshake,
  MapPin,
  Plane,
  Sparkles,
  Users,
} from "lucide-react";

const ICON_MAP = {
  Car,
  Compass,
  Plane,
  Sparkles,
  Users,
  Briefcase,
  HeartHandshake,
  Bus,
  MapPin,
};

export function ServiceIcon({
  name,
  className,
}: {
  name: string;
  className?: string;
}) {
  const Icon = ICON_MAP[name as keyof typeof ICON_MAP] ?? Car;
  return <Icon className={className} />;
}
