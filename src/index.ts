import { findConfigFiles } from "./config-files.js";

const currWorkDir = process.cwd();
//const currWorkDir = import.meta.dirname;

function testFindConfigFiles(appName: string) {
    const files = findConfigFiles(currWorkDir, appName);
    console.log(`AppName: ${appName} - Found ${files.length} config files":`);
    for (const file of files) {
        console.log(`name: ${file.name}, fullPath: ${file.fullPath}, location: ${file.location}`);
    }
    console.log("--------------------------------------------------");
}

//const pom = findConfigFiles("C:\\", "spritelab");
testFindConfigFiles("spritelab");
testFindConfigFiles("spriteLab");
testFindConfigFiles("SpriteLab");
testFindConfigFiles("maplab");
