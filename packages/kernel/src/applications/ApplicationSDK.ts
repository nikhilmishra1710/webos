import { FileSystemAPI } from "../fileSystem";
import type { ApplicationAPI } from "../runtime/RuntimeApi";

export class ApplicationSDK {
    public readonly fs: FileSystemAPI;
    public readonly application: ApplicationAPI;
    constructor(fs: FileSystemAPI, runtime: ApplicationAPI) {
        this.fs = fs;
        this.application = runtime;
    }
}
