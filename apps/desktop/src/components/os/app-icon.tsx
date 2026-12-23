import { appIcons } from "./app-icons";

export function AppIcon({
  id,
  size = 20,
}: {
  id: string;
  size?: number;
}) {
  const key = id.startsWith("project:")
    ? "projects"
    : id.startsWith("writing:")
      ? "writing"
      : id;
  const Icon = appIcons[key] ?? appIcons.welcome;
  return <Icon size={size} strokeWidth={1.6} />;
}
