import { FileSystemAPI } from "../fileSystem";

export class ApplicationSDK {
    public readonly fs: FileSystemAPI;
    constructor(fs: FileSystemAPI) {
        this.fs = fs;
    }
}
