import { selectConfigPath } from "./config-launcher.js";

try {
    const configPath = await selectConfigPath({
        appName: "spritelab",
        directory: process.cwd(),
        args: process.argv.slice(2)
    });
    console.log("Výsledek:", configPath ?? "žádná konfigurace");
}
catch (error) {
    if (error instanceof Error) {
        console.error(`Chyba: ${error.message}`);
    } else {
        console.error("Nastala neznámá chyba:", error);
    }
    process.exitCode = 1;
}