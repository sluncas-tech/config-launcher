import { findConfigFiles } from "./config-files.js";
import { showConfigMenu, selectConfig } from "./config-selector.js";
import { parseCliArgs } from "./cli-args.js";
import path from "node:path";
import { validateConfigFile } from "./config-validator.js";

const appName = "spritelab";
const currentWorkDir = process.cwd();

async function selectConfigPath(): Promise<string | undefined> {
    const cliArgs = parseCliArgs(process.argv.slice(2));
    let configPath = cliArgs.config;
    if (configPath === undefined) {
        const files = findConfigFiles(currentWorkDir, appName);

        if (files.length > 0) {
            showConfigMenu(files);
            const selectedConfig = await selectConfig(files);
            if (selectedConfig) {
                configPath = selectedConfig.fullPath;
            }
        }
    }
    if (configPath !== undefined) {
        configPath = path.resolve(currentWorkDir, configPath);
        validateConfigFile(configPath);
        console.log(`Použitý config: ${configPath}`);
    }
    return configPath;
}

try {
    await selectConfigPath();
}
catch (error) {
    if (error instanceof Error) {
        console.error(`Chyba: ${error.message}`);
    } else {
        console.error("Nastala neznámá chyba:", error);
    }
    process.exitCode = 1;
}