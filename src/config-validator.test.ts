import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { validateConfigFile } from "./config-validator.js";

test("Neexistující konfigurační soubor", () => {
    assert.throws(
        () => validateConfigFile("neexistujici-konfigurace-12345.json"),
        /Konfigurační soubor '.*\.json' neexistuje$/
    );
});

test("Adresář místo konfiguračního souboru", () => {
    assert.throws(
        () => validateConfigFile(process.cwd()),
        /není soubor/
    );
});

test("Existující konfigurační soubor", () => {
    const tempDir = mkdtempSync(path.join(tmpdir(), "config-launcher-"));
    
    try {
        const configPath = path.join(tempDir, "test.json");
        writeFileSync(configPath, "{}");

        assert.doesNotThrow(() => validateConfigFile(configPath));
    }
    finally {
        rmSync(tempDir, { recursive: true, force: true });
    }
});
