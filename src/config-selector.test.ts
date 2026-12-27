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

    const localIx = output.findIndex(line => line.includes("spritelab.local.json [local]"));
    assert.notEqual(localIx, -1);

    const nextLocalLine = output[localIx + 1];
    assert.ok(nextLocalLine !== undefined);
    assert.ok(nextLocalLine.includes("/project/spritelab.local.json"));

    const parentIx = output.findIndex(line => line.includes("spritelab.local.json [parent]"));
    assert.notEqual(parentIx, -1);

    const nextParentLine = output[parentIx + 1];
    assert.ok(nextParentLine !== undefined);
    assert.ok(nextParentLine.includes("/spritelab.local.json"));
});
