import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, writeFileSync, rmSync, mkdirSync } from "node:fs";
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
        assert.equal(result, configPath);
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
        assert.equal(result, configPath);
    }
    finally {
        rmSync(tempDir, { recursive: true, force: true });
    }
});

test("Pokud jsou dostupné konfigurace a uživatel nabídnutý výběr zruší, launcher vrátí undefined bez vyvolání výjimky.", async () => {
    const tempDir = mkdtempSync(path.join(tmpdir(), "config-launcher-"));

    try {
        const configPath = path.join(tempDir, "spritelab.local.json");
        writeFileSync(configPath, "{}");

        let selectorCalled = false;

        const result = await selectConfigPath({ 
            appName: "spritelab", 
            directory: tempDir, 
            args: [],
            selector: async () => { selectorCalled = true; return undefined; }
        });
        assert.equal(result, undefined);
        assert.equal(selectorCalled, true);
    }
    finally {
        rmSync(tempDir, { recursive: true, force: true });
    }
});

test("Bez dostupných konfigurací se selector nevolá.", async () => {
    const tempDir = mkdtempSync(path.join(tmpdir(), "config-launcher-"));

    try {
        const projectDir = path.join(tempDir, "project");
        mkdirSync(projectDir);
    
        let selectorCalled = false;

        const result = await selectConfigPath({ 
            appName: "spritelab", 
            directory: projectDir, 
            args: [],
            selector: async () => { selectorCalled = true; return undefined; }
        });
        assert.equal(result, undefined);
        assert.equal(selectorCalled, false);
    }
    finally {
        rmSync(tempDir, { recursive: true, force: true });
    }
});
