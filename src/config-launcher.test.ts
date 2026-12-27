import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { selectConfigPath } from "./config-launcher.js";

test("Výběr konfigurace pomocí --config", async () => {
    const tempDir = mkdtempSync(path.join(tmpdir(), "config-launcher-"));

    try {
        const configPath = path.join(tempDir, "test.json");
        writeFileSync(configPath, "{}");
        const result = await selectConfigPath({ 
            appName: "spritelab", 
            directory: tempDir, 
            args: ["--config", "test.json"] 
        });
        assert.strictEqual(result, configPath);
    }
    finally {
        rmSync(tempDir, { recursive: true, force: true });
    }
});

test("Neexistující konfigurace zadaná pomocí --config", async () => {
    assert.rejects(
        selectConfigPath({
            appName: "spritelab",
            directory: process.cwd(),
            args: ["--config", "neexistuje.json"]
        }),
        /neexistuje/
    );
});

test("Automatický výběr konfigurace", async () => {
    const tempDir = mkdtempSync(path.join(tmpdir(), "config-launcher-"));

    try {
        const configPath = path.join(tempDir, "spritelab.local.json");
        writeFileSync(configPath, "{}");
        const result = await selectConfigPath({ 
            appName: "spritelab", 
            directory: tempDir, 
            args: [],
            selector: async (files) => files[0]
        });
        assert.strictEqual(result, configPath);
    }
    finally {
        rmSync(tempDir, { recursive: true, force: true });
    }
});
