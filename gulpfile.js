import gulp from "gulp";
import zip from "gulp-zip";
import fs from "fs";
import { execSync } from "child_process";

const BUNDLE = "package/";

function getPackage() {
  return JSON.parse(fs.readFileSync("package.json"));
}

/**
 * Delete files using shell rm
 */
function pdel(patterns) {
  return async () => {
    for (const pattern of patterns) {
      try {
        execSync(`rm -rf ${pattern}`, { stdio: "pipe" });
      } catch (e) {
        // Ignore errors
      }
    }
  };
}

/**
 * Copy module.json with version from package.json
 */
function prepareModuleJson() {
  return async () => {
    const PACKAGE = getPackage();
    const moduleJson = JSON.parse(fs.readFileSync("module.json", "utf8"));
    moduleJson.version = PACKAGE.version;

    // Ensure package directory exists
    if (!fs.existsSync(BUNDLE)) {
      fs.mkdirSync(BUNDLE, { recursive: true });
    }

    fs.writeFileSync(BUNDLE + "module.json", JSON.stringify(moduleJson, null, 2));
    console.log(`Version set to ${PACKAGE.version}`);
  };
}

/**
 * Compress module files into ZIP
 */
function compressDistribution() {
  const PACKAGE = getPackage();
  const moduleName = PACKAGE.name;

  // Files to include in the zip
  const sourceFiles = [
    "module.json",
    "scripts/**/*",
    "styles/**/*",
    "templates/**/*",
    "lang/**/*",
    "tours/**/*"
  ];

  return gulp.series(
    // Prepare module.json with version
    prepareModuleJson(),
    // Create zip with files in a subfolder matching module name
    () => gulp.src(sourceFiles, { base: "." })
      .pipe(gulp.dest(BUNDLE + moduleName)),
    // Update module.json in the temp folder with version
    async () => {
      const moduleJson = JSON.parse(fs.readFileSync("module.json", "utf8"));
      moduleJson.version = PACKAGE.version;
      fs.writeFileSync(BUNDLE + moduleName + "/module.json", JSON.stringify(moduleJson, null, 2));
    },
    // Create the zip
    () => gulp.src(BUNDLE + moduleName + "/**/*", { base: BUNDLE })
      .pipe(zip(moduleName + ".zip"))
      .pipe(gulp.dest(BUNDLE)),
    // Cleanup temp folder
    pdel([BUNDLE + moduleName])
  );
}

/**
 * Simple clean command
 */
const clean = pdel([BUNDLE]);
export { clean };

/**
 * Build ZIP for release
 */
const zipTask = gulp.series(
  pdel([BUNDLE]),
  compressDistribution()
);
export { zipTask as zip };

/**
 * Full release: create zip, commit, tag, and push
 */
function doRelease() {
  return async () => {
    const PACKAGE = getPackage();
    const version = PACKAGE.version;
    const tagName = `v${version}`;

    console.log(`\nReleasing ${PACKAGE.name} ${tagName}`);
    console.log("");

    // Git add
    console.log("1. Adding changes to git...");
    execSync("git add -A", { stdio: "inherit" });

    // Git commit
    console.log(`2. Committing as "Release ${tagName}"...`);
    try {
      execSync(`git commit -m "Release ${tagName}"`, { stdio: "inherit" });
    } catch (e) {
      console.log("   (no changes to commit or already committed)");
    }

    // Git tag
    console.log(`3. Creating tag ${tagName}...`);
    try {
      execSync(`git tag ${tagName}`, { stdio: "inherit" });
    } catch (e) {
      console.log(`   (tag ${tagName} may already exist)`);
    }

    // Git push
    console.log("4. Pushing to remote...");
    execSync("git push origin master --tags", { stdio: "inherit" });

    console.log("");
    console.log("Release complete!");
    console.log(`  Tag: ${tagName}`);
    console.log(`  URL: https://github.com/tposney/midi-qol-setup-wizard/releases/tag/${tagName}`);
  };
}

const tags = gulp.series(
  zipTask,
  doRelease()
);
export { tags };
