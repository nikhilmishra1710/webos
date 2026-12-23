import { appIcons } from "./app-icons";

export function AppIcon({
  id,
  size = 20,
}: {
  id: string;
  size?: number;
}) {
  const Icon = appIcons[id.startsWith("project:") ? "projects" : id] ?? appIcons.welcome;
  return <Icon size={size} strokeWidth={1.6} />;
}
