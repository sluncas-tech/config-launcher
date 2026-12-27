import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, writeFileSync, rmSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { selectConfigPath } from "./config-launcher.js";
import { findConfigFiles } from "./config-files.js";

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
    const nonExistingConfigName = "neexistuje.json";
    assert.rejects(
        selectConfigPath({
            appName: "spritelab",
            directory: process.cwd(),
            args: ["--config", nonExistingConfigName]
        }),
        (error: unknown) => {
            assert.ok(error instanceof Error);
            assert.ok(error.message.includes(nonExistingConfigName));
            assert.match(error.message, /neexistuje$/);
            return true;
        }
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

test("15. Řazení podle složky a v rámci složky podle abecedy.", async () => {
    const tempDir = mkdtempSync(path.join(tmpdir(), "config-launcher-"));

    function createConfigFile(dir: string, name: string) {
        const configPath = path.join(dir, name);
        writeFileSync(configPath, "{}");
    }

    try {
        createConfigFile(tempDir, "spritelab.local.zebra.json");
        createConfigFile(tempDir, "spritelab.local.alpha.json");
        const projectDir = path.join(tempDir, "project");
        mkdirSync(projectDir);
        createConfigFile(projectDir, "spritelab.local.gamma.json");
        createConfigFile(projectDir, "spritelab.local.beta.json");

        const files = findConfigFiles(projectDir, "spritelab");
        const names = files.map(file => file.name);
        assert.deepEqual(
            names,
            [
                "spritelab.local.beta.json",
                "spritelab.local.gamma.json",
                "spritelab.local.alpha.json",
                "spritelab.local.zebra.json"
            ]);
    }
    finally {
        rmSync(tempDir, { recursive: true, force: true });
    }
});

test("16. Řazení podle složky a v rámci složky podle abecedy a velikosti písmen.", async () => {
    const tempDir = mkdtempSync(path.join(tmpdir(), "config-launcher-"));

    function createConfigFile(dir: string, name: string) {
        const configPath = path.join(dir, name);
        writeFileSync(configPath, "{}");
    }

    try {
        createConfigFile(tempDir, "spritelab.local.zebra.json");
        createConfigFile(tempDir, "spritelab.local.Alpha.json");
        createConfigFile(tempDir, "spritelab.local.beta.json");
        const projectDir = path.join(tempDir, "project");
        mkdirSync(projectDir);
        createConfigFile(projectDir, "spritelab.local.gamma.json");
        createConfigFile(projectDir, "spritelab.local.beta.json");

        const files = findConfigFiles(projectDir, "spritelab");
        const names = files.map(file => file.name);
        assert.deepEqual(
            names,
            [
                "spritelab.local.beta.json",
                "spritelab.local.gamma.json",
                "spritelab.local.Alpha.json",
                "spritelab.local.beta.json",
                "spritelab.local.zebra.json"
            ], "nesouhlasí seřazené pořadí podle složky a v rámci složky podle abecedy a velikosti písmen");
    }
    finally {
        rmSync(tempDir, { recursive: true, force: true });
    }
});

test("17. Řazení stejnojmenných konfigurací.", async () => {
    const tempDir = mkdtempSync(path.join(tmpdir(), "config-launcher-"));

    function createConfigFile(dir: string, name: string) {
        const configPath = path.join(dir, name);
        writeFileSync(configPath, "{}");
    }

    try {
        createConfigFile(tempDir, "spritelab.local.json");
        const projectDir = path.join(tempDir, "project");
        mkdirSync(projectDir);
        createConfigFile(projectDir, "spritelab.local.json");

        const files = findConfigFiles(projectDir, "spritelab");
        assert.deepEqual(
            files,
            [
                { name: "spritelab.local.json", fullPath: path.join(projectDir, "spritelab.local.json"), location: "local" },
                { name: "spritelab.local.json", fullPath: path.join(tempDir, "spritelab.local.json"), location: "parent" }
            ]);
    }
    finally {
        rmSync(tempDir, { recursive: true, force: true });
    }
});
