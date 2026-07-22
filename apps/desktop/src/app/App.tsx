import { Kernel } from "@nebula/kernel";
import { BootLoader } from "../boot/BootLoader";

interface AppProps {
  kernel: Kernel;
}

export default function App({ kernel }: AppProps) {
  return <BootLoader kernel={kernel} />;
}