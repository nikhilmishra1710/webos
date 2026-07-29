import { FileSystemManager } from "./FileSystem";

export class FileSystemAPI {
    private readonly manager: FileSystemManager;

    constructor(manager: FileSystemManager) {
        this.manager = manager;
    }

    async mkdir(path: string) {
        return await this.manager.mkdir(path);
    }

    async touch(path: string) {
        return await this.manager.touch(path);
    }

    async readFile(path: string) {
        return await this.manager.readFile(path);
    }

    async list(path: string) {
        return await this.manager.list(path);
    }

    async getPath(id: string) {
        return await this.manager.getPath(id);
    }
}
