import { readFile } from "node:fs/promises";
import { pool } from "./pool.ts";

const schema = await readFile(new URL("./schema.sql", import.meta.url), "utf8");
const seed = await readFile(new URL("./seed.sql", import.meta.url), "utf8");

try {
  await pool.query(schema);
  await pool.query(seed);
  console.log(
    "База сброшена: таблицы созданы заново, начальные данные загружены",
  );
} catch (error) {
  console.error("Не удалось сбросить базу:", error);
  process.exitCode = 1;
} finally {
  await pool.end();
}
