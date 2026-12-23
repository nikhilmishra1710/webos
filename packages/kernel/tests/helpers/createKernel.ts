// tests/helpers/createKernel.ts

import { Kernel } from "../../src";

export async function createKernel() {
    const kernel = new Kernel();
    await kernel.initialize((s) => {}, { instant: true });
    return kernel;
}
