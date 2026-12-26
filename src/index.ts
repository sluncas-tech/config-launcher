import { findConfigFiles } from "./config-files.js";

const configFilenameRx = /^spritelab\.local(?:\.[^.]+)?\.json$/;

const currWorkDir = process.cwd();
//const currWorkDir = import.meta.dirname;
const files = findConfigFiles(currWorkDir, configFilenameRx);

//const pom = findConfigFiles("C:\\", configFilenameRx);

for (const file of files) {
    console.log(`name: ${file.name}, fullPath: ${file.fullPath}, location: ${file.location}`);
}


