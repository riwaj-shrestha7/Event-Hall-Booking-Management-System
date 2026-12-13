import bcrypt from "bcryptjs";
import { emitKeypressEvents, createInterface } from "node:readline";
import pool from "../config/db.js";
import { initDb } from "../config/initDb.js";
import { createAuthorizedUser, findByEmail } from "../models/userModel.js";
import { validateRegister } from "../utils/validator.js";

const role = process.argv[2];
const roleLabels = {
  admin: "Admin",
  technician: "Technician",
};

function ask(question) {
  const prompt = createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  return new Promise((resolve) => {
    prompt.question(question, (answer) => {
      prompt.close();
      resolve(answer);
    });
  });
}

function askPassword(question) {
  const input = process.stdin;
  const output = process.stdout;

  if (!input.isTTY || typeof input.setRawMode !== "function") {
    return Promise.reject(
      new Error("Run this command in a terminal to enter the password securely."),
    );
  }

  return new Promise((resolve, reject) => {
    let password = "";

    const cleanup = () => {
      input.off("keypress", handleKeypress);
      input.setRawMode(false);
      input.pause();
      output.write("\n");
    };

    const handleKeypress = (character, key = {}) => {
      if (key.ctrl && key.name === "c") {
        cleanup();
        reject(new Error("Account setup cancelled."));
      } else if (key.name === "return" || key.name === "enter") {
        cleanup();
        resolve(password);
      } else if (key.name === "backspace") {
        if (password.length > 0) {
          password = password.slice(0, -1);
          output.write("\b \b");
        }
      } else if (!key.ctrl && !key.meta && character) {
        password += character;
        output.write("*");
      }
    };

    emitKeypressEvents(input);
    output.write(question);
    input.setRawMode(true);
    input.resume();
    input.on("keypress", handleKeypress);
  });
}

async function main() {
  if (!Object.hasOwn(roleLabels, role)) {
    throw new Error("Choose create-admin or create-technician to select an account type.");
  }

  await initDb();

  const name = (await ask(`${roleLabels[role]} name: `)).trim();
  const email = (await ask(`${roleLabels[role]} email: `)).trim().toLowerCase();
  const password = await askPassword(`${roleLabels[role]} password (hidden): `);
  const validationError = validateRegister({ name, email, password });

  if (validationError) {
    throw new Error(validationError);
  }

  if (name.length > 100 || email.length > 255) {
    throw new Error("Name or email exceeds the maximum supported length.");
  }

  if (Buffer.byteLength(password, "utf8") > 72) {
    throw new Error("Password must be at most 72 bytes for secure hashing.");
  }

  if (await findByEmail(email)) {
    throw new Error(
      "An account with this email already exists. Use a new email for this account.",
    );
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const account = await createAuthorizedUser(name, email, passwordHash, role);
  console.log(`${roleLabels[role]} account created for ${account.email}.`);
}

main()
  .catch((error) => {
    console.error("Account setup failed:", error.message);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
