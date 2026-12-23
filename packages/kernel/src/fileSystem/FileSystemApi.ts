import { FileSystemManager } from "./FileSystem";

export class FileSystemAPI {
    private readonly manager: FileSystemManager;

    constructor(manager: FileSystemManager) {
        this.manager = manager;
    }

    async exists(path: string) {
        return await this.manager.exists(path);
    }

    async isReadOnly(path: string) {
        return await this.manager.isReadOnly(path);
    }

    async setReadOnly(path: string, readOnly = true) {
        return await this.manager.setReadOnly(path, readOnly);
    }

    async mkdir(path: string) {
        return await this.manager.mkdir(path);
    }

    async touch(path: string) {
        return await this.manager.touch(path);
    }

    async writeFile(path: string, content: string) {
        return await this.manager.writeFile(path, content);
    }

    async readFile(path: string) {
        return await this.manager.readFile(path);
    }

    async rename(path: string, nextName: string) {
        return await this.manager.rename(path, nextName);
    }

    async remove(path: string) {
        return await this.manager.remove(path);
    }

    async list(path: string) {
        return await this.manager.list(path);
    }

    async getPath(id: string) {
        return await this.manager.getPath(id);
    }
}
