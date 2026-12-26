import { statSync } from "node:fs";

export function validateConfigFile(configPath: string): void {
    const stats = statSync(configPath, { throwIfNoEntry: false });
    if (stats === undefined) throw new Error(`Konfigurační soubor '${configPath}' neexistuje`);
    if (!stats.isFile()) throw new Error(`Zadaná cesta '${configPath}' není soubor`);
}
