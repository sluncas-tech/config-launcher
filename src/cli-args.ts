export interface CliArgs {
    config?: string;
}

export function parseCliArgs(args: readonly string[]): CliArgs {
    const ret: CliArgs = {};
    for (let i = 0; i < args.length; i++) {
        const arg = args[i];
        if (arg === "--config") {
            if (ret.config !== undefined) throw new Error("Přepínač --config byl zadán vícekrát");
            const value = args[i + 1];
            if (value === undefined || value.trim() === "" || value.startsWith("--")) throw new Error("Chybí hodnota pro přepínač --config");
            ret.config = value;
            i++;
        }
        else throw new Error(`Neznámý přepínač: ${arg}`);
    }
    return ret;
}
