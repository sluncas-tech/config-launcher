import { type ConfigFile } from "./config-files.js";
import * as readline from "node:readline/promises";

export async function promptConfigSelection(
    files: ConfigFile[]
): Promise<ConfigFile | undefined> {
    // 1. Zobraz nabídku pomocí showConfigMenu(files)
    showConfigMenu(files);
    // 2. Vrať výsledek await selectConfig(files)
    return await selectConfig(files);
}


export function showConfigMenu(files: ConfigFile[], writeLine: (text: string) => void = console.log): void {

    writeLine("Dostupné konfigurace:\n\n");
    files.forEach((file, index) => {
        writeLine(`${index + 1}. ${file.name} [${file.location}]`);
        writeLine(`   ${file.fullPath}`);
    });
    writeLine("\n\n0. Zrušit");
}

export async function selectConfig(files: ConfigFile[]): Promise<ConfigFile | undefined> {
    const rl = readline.createInterface({
        input: process.stdin,
        output: process.stdout
    });
    try {
        while (true) {
            const input = await rl.question("Vyber číslo konfigurace: ");
            const testNumber = Number(input);
            if (Number.isInteger(testNumber)) {
                if (testNumber === 0) return undefined;
                if (testNumber >= 1 && testNumber <= files.length) return files[testNumber - 1];
            }
            console.log("Neplatný vstup. Zadej celé číslo mezi 0 a " + files.length);
        }
    }
    finally {
        rl.close();
    }
}
