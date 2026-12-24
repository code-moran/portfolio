import { promises as fs } from "fs";
import path from "path";
import { cacheLife, cacheTag, revalidateTag } from "next/cache";
import { getPrisma } from "@/lib/db";
import type { PortfolioContent } from "@/types/portfolio";

const contentPath = path.join(process.cwd(), "content", "portfolio-content.json");
const contentTag = "portfolio-content";

export async function getPortfolioContent(): Promise<PortfolioContent> {
  "use cache";

  cacheTag(contentTag);
  cacheLife("hours");

  const prisma = getPrisma();

  if (prisma) {
    try {
      const content = await prisma.portfolioContent.findUnique({
        where: { id: "singleton" },
      });

      if (content) {
        return content.data as PortfolioContent;
      }
    } catch {
      // Fall back to the checked-in JSON file if the DB is unavailable or not yet migrated.
      return readFileContent();
    }
  }

  const fileContent = await readFileContent();

  if (prisma) {
    try {
      await prisma.portfolioContent.upsert({
        where: { id: "singleton" },
        update: { data: fileContent },
        create: {
          id: "singleton",
          data: fileContent,
        },
      });
    } catch {
      // Ignore seed write failures when the DB is unavailable or not yet migrated.
    }
  }

  return fileContent;
}

export async function getPortfolioLastModified(): Promise<Date> {
  "use cache";

  cacheTag(contentTag);
  cacheLife("hours");

  const prisma = getPrisma();

  if (prisma) {
    try {
      const content = await prisma.portfolioContent.findUnique({
        where: { id: "singleton" },
        select: { updatedAt: true },
      });

      if (content?.updatedAt) {
        return content.updatedAt;
      }
    } catch {
      // Fall back to file mtime if the DB is unavailable or not yet migrated.
    }
  }

  try {
    const stats = await fs.stat(contentPath);
    return stats.mtime;
  } catch {
    return new Date("2026-01-01T00:00:00.000Z");
  }
}

export async function savePortfolioContent(content: PortfolioContent) {
  const prisma = getPrisma();

  if (prisma) {
    await prisma.portfolioContent.upsert({
      where: { id: "singleton" },
      update: { data: content },
      create: {
        id: "singleton",
        data: content,
      },
    });
  }

  try {
    await writeFileContent(content);
  } catch (error) {
    // On serverless platforms (e.g. Vercel), the filesystem is read-only.
    // Only fail if no database was configured to persist the update.
    if (!prisma) {
      throw error;
    }
  }

  revalidateTag(contentTag, "max");
}

async function readFileContent() {
  const file = await fs.readFile(contentPath, "utf8");
  return JSON.parse(file) as PortfolioContent;
}

async function writeFileContent(content: PortfolioContent) {
  await fs.mkdir(path.dirname(contentPath), { recursive: true });
  await fs.writeFile(contentPath, `${JSON.stringify(content, null, 2)}\n`, "utf8");
}
