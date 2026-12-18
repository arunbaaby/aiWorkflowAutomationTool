import { ICON_REGISTRY, FALLBACK_ICON } from './iconRegistry';

interface NodeIconProps {
  icon?: string | null;
  nodeType?: string | null;
  className?: string;
}

export function NodeIcon({ icon, nodeType, className = 'w-5 h-5' }: NodeIconProps) {
  const IconComponent =
    (icon && ICON_REGISTRY[icon]) ||
    (nodeType && ICON_REGISTRY[nodeType.toLowerCase()]) ||
    FALLBACK_ICON;

  return <IconComponent className={className} />;
}
