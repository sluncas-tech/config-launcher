import { test } from "node:test";
import assert from "node:assert/strict";
import { showConfigMenu } from "./config-selector.js";
import type { ConfigFile } from "./config-files.js";

test("Výpis nabídky rozlišuje umístění konfigurací", () => {
    const files: ConfigFile[] = [
        {
            name: "spritelab.local.json",
            fullPath: "/project/spritelab.local.json",
            location: "local"
        },
        {
            name: "spritelab.local.json",
            fullPath: "/spritelab.local.json",
            location: "parent"
        }
    ];

    const output: string[] = [];

    showConfigMenu(files, (text) => {
        output.push(text);
    });

    let nextLine : string | undefined = "";
    
    const localIx = output.findIndex(line => line.includes("spritelab.local.json [local]"));
    assert.notEqual(localIx, -1);
    
    nextLine = output[localIx + 1];
    assert.ok(nextLine !== undefined);
    assert.ok(nextLine.includes("/project/spritelab.local.json"));

    const parentIx = output.findIndex(line => line.includes("spritelab.local.json [parent]"));
    assert.notEqual(parentIx, -1);
    
    nextLine = output[parentIx + 1];
    assert.ok(nextLine !== undefined);
    assert.ok(nextLine.includes("/spritelab.local.json"));
});
