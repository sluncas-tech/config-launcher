import { findConfigFiles, type ConfigFile } from "./config-files.js";
import { showConfigMenu, selectConfig, } from "./config-selector.js";
import { parseCliArgs } from "./cli-args.js";
import path from "node:path";
import { validateConfigFile } from "./config-validator.js";

export interface ConfigLauncherOptions {
    readonly appName: string;
    readonly directory: string;
    readonly args?: readonly string[];
    readonly selector?: (files: ConfigFile[]) => Promise<ConfigFile | undefined>;
}

export async function selectConfigPath(
    { 
        appName, 
        directory, 
        args = [], 
        selector = selectConfig 
    }: ConfigLauncherOptions): Promise<string | undefined> {

    const cliArgs = parseCliArgs(args);
    let configPath = cliArgs.config;
    if (configPath === undefined) {
        const files = findConfigFiles(directory, appName);

        if (files.length > 0) {
            showConfigMenu(files);
            const selectedConfig = await selector(files);
            if (selectedConfig) configPath = selectedConfig.fullPath;
        }
    }

    if (configPath !== undefined) {
        configPath = path.resolve(directory, configPath);
        validateConfigFile(configPath);
    }

    return configPath;
}