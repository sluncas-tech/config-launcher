import { findConfigFiles } from "./config-files.js";
import { showConfigMenu, selectConfig } from "./config-selector.js";
import { parseCliArgs } from "./cli-args.js";
import path from "node:path";
import { validateConfigFile } from "./config-validator.js";

export async function selectConfigPath(appName: string, directory: string, args: string[]): Promise<string | undefined> {
    const cliArgs = parseCliArgs(args);
    let configPath = cliArgs.config;
    if (configPath === undefined) {
        const files = findConfigFiles(directory, appName);

        if (files.length > 0) {
            showConfigMenu(files);
            const selectedConfig = await selectConfig(files);
            if (selectedConfig) {
                configPath = selectedConfig.fullPath;
            }
        }
    }
    if (configPath !== undefined) {
        configPath = path.resolve(directory, configPath);
        validateConfigFile(configPath);
        console.log(`Použitý config: ${configPath}`);
    }
    return configPath;
}