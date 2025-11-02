import { config as dotenvConfig } from "dotenv";
import path from "path";

dotenvConfig({
  path: path.resolve(__dirname, "..", "..", ".env"),
});

export class Configuration {
  private static instance: Configuration;
  private config: Map<string, string> = new Map();

  private constructor() {}

  public static getInstance(): Configuration {
    if (!Configuration.instance) {
      const instance = new Configuration();
      instance.config.set("TABLE_NAME", process.env.TABLE_NAME || "");
      instance.config.set(
        "AWS_ACCESS_KEY_ID",
        process.env.AWS_ACCESS_KEY_ID as string
      );
      instance.config.set(
        "AWS_SECRET_ACCESS_KEY",
        process.env.AWS_SECRET_ACCESS_KEY as string
      );
      instance.config.set("AWS_REGION", process.env.AWS_REGION as string);
      Configuration.instance = instance;
    }
    return Configuration.instance;
  }

  public get(key: string): string {
    if (this.config.has(key)) {
      return this.config.get(key)!;
    }
    throw new Error(`Config key "${key}" not found`);
  }
}

export const config = Configuration.getInstance();
