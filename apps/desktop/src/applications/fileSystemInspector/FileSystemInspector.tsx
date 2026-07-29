import { useCallback, useEffect, useState } from "react";
import {
    FileSystemEvents,
    FileType,
    type DirectoryEntry,
    type Node,
} from "@nebula/kernel";

import { useKernel } from "../../app/providers/KernelProvider";
import { useOS } from "../../desktop/ApplicationProvider";

export function FileSystemInspector() {
    const kernel = useKernel();
    const os = useOS();

    const [cwd, setCwd] = useState("/");
    const [nodes, setNodes] = useState<readonly DirectoryEntry[]>([]);
    const [selectedFile, setSelectedFile] = useState<string | null>(null);
    const [content, setContent] = useState("");
    const [newDirectoryName, setNewDirectoryName] = useState("");
    const [newFileName, setNewFileName] = useState("");

    const refresh = useCallback(async () => {
        setNodes(await os.fs.list(cwd));
    }, [cwd, os]);

    useEffect(() => {
        refresh();
    }, [refresh]);

    useEffect(() => {
        return kernel.eventBus.subscribe(FileSystemEvents.Changed, refresh);
    }, [kernel, refresh]);

    async function open(node: DirectoryEntry) {
        if (node.type === FileType.Directory) {
            setSelectedFile(null);
            setContent("");
            setCwd(node.path);
            return;
        }

        setSelectedFile(node.path);
        setContent(await os.fs.readFile(node.path));
    }

    function goUp() {
        if (cwd === "/") {
            return;
        }

        const parts = cwd.split("/").filter(Boolean);

        parts.pop();

        setSelectedFile(null);
        setContent("");

        if (parts.length === 0) {
            setCwd("/");
            return;
        }

        setCwd("/" + parts.join("/"));
    }

    async function createDirectory() {
        if (!newDirectoryName.trim()) {
            return;
        }

        const path =
            cwd === "/" ? `/${newDirectoryName}` : `${cwd}/${newDirectoryName}`;

        await os.fs.mkdir(path);

        setNewDirectoryName("");
    }

    async function createFile() {
        if (!newFileName.trim()) {
            return;
        }

        const path = cwd === "/" ? `/${newFileName}` : `${cwd}/${newFileName}`;

        await os.fs.touch(path);

        setNewFileName("");
    }

    return (
        <div className="flex h-full">
            <div className="w-80 border-r p-3">
                <div className="mb-3 flex items-center gap-2">
                    <button onClick={goUp}>↑</button>
                    <span>{cwd}</span>
                </div>
                <div className="mb-4 flex flex-col gap-3">
                    <div className="flex gap-2">
                        <input
                            className="border px-2 py-1"
                            placeholder="Directory name"
                            value={newDirectoryName}
                            onChange={(e) =>
                                setNewDirectoryName(e.target.value)
                            }
                        />

                        <button
                            className="border px-3"
                            onClick={() => void createDirectory()}
                        >
                            Create Folder
                        </button>
                    </div>

                    <div className="flex gap-2">
                        <input
                            className="border px-2 py-1"
                            placeholder="File name"
                            value={newFileName}
                            onChange={(e) => setNewFileName(e.target.value)}
                        />

                        <button
                            className="border px-3"
                            onClick={() => void createFile()}
                        >
                            Create File
                        </button>
                    </div>
                </div>
                {nodes.length === 0 ? (
                    <div>Empty directory</div>
                ) : (
                    nodes.map((node) => (
                        <div
                            key={node.id}
                            className="cursor-pointer rounded p-2 hover:bg-neutral-200"
                            onClick={() => void open(node)}
                        >
                            {node.type === FileType.Directory ? "📁" : "📄"}{" "}
                            {node.name}
                        </div>
                    ))
                )}
            </div>

            <div className="flex-1 p-3">
                {selectedFile ? (
                    <>
                        <h2 className="mb-2 font-bold">{selectedFile}</h2>

                        <pre className="whitespace-pre-wrap">{content}</pre>
                    </>
                ) : (
                    <div>Select a file.</div>
                )}
            </div>
        </div>
    );
}
