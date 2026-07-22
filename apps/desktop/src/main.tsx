import ReactDOM from "react-dom/client";

import App from "./app/App";
import { Kernel } from "@nebula/kernel";
import { registerApplications } from "./applications/registerApplications";

const kernel = new Kernel();

registerApplications(kernel);

ReactDOM.createRoot(document.getElementById("root")!).render(
  <App kernel={kernel} />
);