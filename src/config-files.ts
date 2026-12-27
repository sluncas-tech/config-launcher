import { readdirSync } from "node:fs";
import path from "node:path";

export interface ConfigFile {
    name: string;
    fullPath: string;
    location: "local" | "parent";
}

function isConfigFilename(filename: string, pattern: RegExp): boolean {
    return pattern.test(filename);
}

function listConfigFiles(directory: string, location: ConfigFile["location"], pattern: RegExp): ConfigFile[] {
    const files = readdirSync(directory, { withFileTypes: true });
    const out: ConfigFile[] = [];
    for (const file of files) {

        if (!file.isFile()) continue;

        const isConfig = isConfigFilename(file.name, pattern);
        if (!isConfig) continue;

        out.push({ name: file.name, fullPath: path.join(directory, file.name), location });
    }
    return out.sort((a, b) => {
        const nameA = a.name.toLowerCase();
        const nameB = b.name.toLowerCase();

        if (nameA < nameB) return -1;
        if (nameA > nameB) return 1;

        if (a.name < b.name) return -1;
        if (a.name > b.name) return 1;
        return 0;
    });
}

function createConfigPattern(appName: string): RegExp {
    const escapedAppName = RegExp.escape(appName);
    return new RegExp(`^${escapedAppName}\\.local(?:\\.[^.]+)?\\.json$`, "i");
}

export function findConfigFiles(directory: string, appName: string): ConfigFile[] {
    const pattern = createConfigPattern(appName);

    const resolvedDir = path.resolve(directory);
    const givenDirFiles = listConfigFiles(resolvedDir, "local", pattern);

    const parentDir = path.dirname(resolvedDir);
    if (parentDir === resolvedDir) return givenDirFiles;

    const parentDirFiles = listConfigFiles(parentDir, "parent", pattern);
    return [...givenDirFiles, ...parentDirFiles];
}
