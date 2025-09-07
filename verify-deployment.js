#!/usr/bin/env node

/**
 * Trackaro Backend - Deployment Verification Script
 * This script verifies that the backend is ready for Render deployment
 */

const fs = require("fs");
const path = require("path");

console.log("🚀 Trackaro Backend - Deployment Verification");
console.log("=============================================\n");

// Colors for output
const colors = {
  reset: "\x1b[0m",
  red: "\x1b[31m",
  green: "\x1b[32m",
  yellow: "\x1b[33m",
  blue: "\x1b[34m",
  magenta: "\x1b[35m",
  cyan: "\x1b[36m",
};

function colorLog(color, message) {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

function checkFile(filePath, description) {
  if (fs.existsSync(filePath)) {
    colorLog("green", `✅ ${description}: ${filePath}`);
    return true;
  } else {
    colorLog("red", `❌ ${description}: ${filePath} - NOT FOUND`);
    return false;
  }
}

function checkPackageJson() {
  colorLog("blue", "\n📦 Checking package.json...");

  try {
    const packageJson = JSON.parse(fs.readFileSync("package.json", "utf8"));

    // Check required scripts
    const requiredScripts = ["start", "build"];
    let allScriptsPresent = true;

    requiredScripts.forEach((script) => {
      if (packageJson.scripts && packageJson.scripts[script]) {
        colorLog(
          "green",
          `  ✅ Script '${script}': ${packageJson.scripts[script]}`
        );
      } else {
        colorLog("red", `  ❌ Script '${script}' is missing`);
        allScriptsPresent = false;
      }
    });

    // Check main entry point
    if (packageJson.main === "src/server.js") {
      colorLog("green", `  ✅ Main entry point: ${packageJson.main}`);
    } else {
      colorLog(
        "yellow",
        `  ⚠️  Main entry point: ${packageJson.main} (should be src/server.js)`
      );
    }

    return allScriptsPresent;
  } catch (error) {
    colorLog("red", `  ❌ Error reading package.json: ${error.message}`);
    return false;
  }
}

function checkRenderConfig() {
  colorLog("blue", "\n⚙️  Checking Render configuration...");

  const renderYamlExists = checkFile("render.yaml", "render.yaml");

  if (renderYamlExists) {
    try {
      const renderYaml = fs.readFileSync("render.yaml", "utf8");

      // Check for required configurations
      const requiredConfigs = [
        "buildCommand: npm install && npm run build",
        "startCommand: npm start",
        "healthCheckPath: /health",
      ];

      requiredConfigs.forEach((config) => {
        if (renderYaml.includes(config)) {
          colorLog("green", `  ✅ Found: ${config}`);
        } else {
          colorLog("red", `  ❌ Missing: ${config}`);
        }
      });

      return true;
    } catch (error) {
      colorLog("red", `  ❌ Error reading render.yaml: ${error.message}`);
      return false;
    }
  }

  return false;
}

function checkPrismaSetup() {
  colorLog("blue", "\n🗄️  Checking Prisma setup...");

  const prismaSchemaExists = checkFile("prisma/schema.prisma", "Prisma schema");
  const migrationsExist = fs.existsSync("prisma/migrations");

  if (migrationsExist) {
    const migrations = fs.readdirSync("prisma/migrations");
    colorLog("green", `  ✅ Found ${migrations.length} migration(s)`);
  } else {
    colorLog("red", "  ❌ No migrations found");
  }

  return prismaSchemaExists && migrationsExist;
}

function checkServerFile() {
  colorLog("blue", "\n🖥️  Checking server configuration...");

  const serverExists = checkFile("src/server.js", "Server file");

  if (serverExists) {
    try {
      const serverContent = fs.readFileSync("src/server.js", "utf8");

      // Check for health endpoint
      if (serverContent.includes("app.get('/health'")) {
        colorLog("green", "  ✅ Health endpoint found");
      } else {
        colorLog("red", "  ❌ Health endpoint not found");
      }

      // Check for CORS configuration
      if (serverContent.includes("corsOptions")) {
        colorLog("green", "  ✅ CORS configuration found");
      } else {
        colorLog("red", "  ❌ CORS configuration not found");
      }

      // Check for environment variable usage
      if (serverContent.includes("process.env.PORT")) {
        colorLog("green", "  ✅ Environment variable usage found");
      } else {
        colorLog("red", "  ❌ Environment variable usage not found");
      }

      return true;
    } catch (error) {
      colorLog("red", `  ❌ Error reading server.js: ${error.message}`);
      return false;
    }
  }

  return false;
}

function checkEnvironmentConfig() {
  colorLog("blue", "\n🔧 Checking environment configuration...");

  const envExampleExists = checkFile("env.example", "Environment example file");

  if (envExampleExists) {
    try {
      const envContent = fs.readFileSync("env.example", "utf8");

      const requiredVars = [
        "DATABASE_URL",
        "JWT_SECRET",
        "SESSION_SECRET",
        "GOOGLE_CLIENT_ID",
        "GOOGLE_CLIENT_SECRET",
        "TELEGRAM_BOT_TOKEN",
        "TELEGRAM_BOT_USERNAME",
        "FRONTEND_URL",
        "AI_SERVICE_URL",
      ];

      let allVarsPresent = true;
      requiredVars.forEach((varName) => {
        if (envContent.includes(varName)) {
          colorLog("green", `  ✅ Environment variable: ${varName}`);
        } else {
          colorLog("red", `  ❌ Missing environment variable: ${varName}`);
          allVarsPresent = false;
        }
      });

      return allVarsPresent;
    } catch (error) {
      colorLog("red", `  ❌ Error reading env.example: ${error.message}`);
      return false;
    }
  }

  return false;
}

function checkDeploymentScripts() {
  colorLog("blue", "\n📜 Checking deployment scripts...");

  const shScriptExists = checkFile(
    "deploy-render.sh",
    "Shell deployment script"
  );
  const batScriptExists = checkFile(
    "deploy-render.bat",
    "Windows deployment script"
  );

  return shScriptExists || batScriptExists;
}

function main() {
  let allChecksPassed = true;

  // Run all checks
  allChecksPassed &= checkPackageJson();
  allChecksPassed &= checkRenderConfig();
  allChecksPassed &= checkPrismaSetup();
  allChecksPassed &= checkServerFile();
  allChecksPassed &= checkEnvironmentConfig();
  allChecksPassed &= checkDeploymentScripts();

  // Final result
  console.log("\n" + "=".repeat(50));

  if (allChecksPassed) {
    colorLog(
      "green",
      "🎉 All checks passed! Your backend is ready for Render deployment."
    );
    console.log("\n📋 Next steps:");
    console.log("1. Set up your Render account and project");
    console.log("2. Configure environment variables in Render dashboard");
    console.log("3. Deploy using: render deploy");
    console.log("4. Test your deployment with the health endpoint");
  } else {
    colorLog(
      "red",
      "❌ Some checks failed. Please fix the issues above before deploying."
    );
    console.log("\n🔧 Common fixes:");
    console.log("- Ensure all required files are present");
    console.log("- Check that package.json has correct scripts");
    console.log("- Verify render.yaml configuration");
    console.log("- Make sure environment variables are documented");
  }

  console.log("\n📚 For detailed deployment instructions, see:");
  console.log("- RENDER_DEPLOYMENT.md");
  console.log("- RENDER_DEPLOYMENT_CHECKLIST.md");
}

// Run the verification
main();
