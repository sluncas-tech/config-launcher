import { test } from "node:test";
import assert from "node:assert/strict";
import { parseCliArgs } from "./cli-args.js";

test("Nebyl zadaný parametr --config", () => {
    const result = parseCliArgs([]);
    assert.equal(result.config, undefined);
});

test("Načtení parametru --config", () => {
    const result = parseCliArgs(["--config", "test.json"]);
    assert.equal(result.config, "test.json");
});

test("Chybí hodnota pro přepínač --config", () => {
    assert.throws(
        () => parseCliArgs(["--config"]), 
        /Chybí hodnota pro přepínač --config/
    );
});

test("Prázdná hodnota pro přepínač --config", () => {
    assert.throws(
        () => parseCliArgs(["--config", ""]), 
        /Chybí hodnota pro přepínač --config/
    );
});

test("Neznámý přepínač", () => {
    assert.throws(
        () => parseCliArgs(["--unknown"]), 
        /Neznámý přepínač/
    );
});

test("Přepínač --config byl zadán vícekrát", () => {
    assert.throws(
        () => parseCliArgs(["--config", "a.json", "--config", "b.json"]), 
        /Přepínač --config byl zadán vícekrát/
    );
});