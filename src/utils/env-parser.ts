import { readFileSync, writeFileSync, existsSync } from 'fs';
import { join } from 'path';

export interface EnvSection {
  name: string;
  subsections: Map<string, Map<string, string>>;
}

export interface ParsedEnv {
  sections: Map<string, EnvSection>;
}

export class EnvParser {
  private envPath: string;
  private parsed: ParsedEnv | null = null;

  constructor(envPath?: string) {
    this.envPath = envPath || join(process.cwd(), 'env.md');
  }

  parse(): ParsedEnv {
    if (!existsSync(this.envPath)) {
      throw new Error(`env.md not found at ${this.envPath}`);
    }

    const content = readFileSync(this.envPath, 'utf-8');
    const lines = content.split('\n');

    const sections = new Map<string, EnvSection>();
    let currentSection: EnvSection | null = null;
    let currentSubsection: string | null = null;

    for (const line of lines) {
      const trimmed = line.trim();

      // H2 heading - main section
      if (trimmed.startsWith('## ')) {
        const sectionName = trimmed.slice(3).trim();
        currentSection = {
          name: sectionName,
          subsections: new Map()
        };
        sections.set(sectionName, currentSection);
        currentSubsection = null;
        continue;
      }

      // H3 heading - subsection
      if (trimmed.startsWith('### ')) {
        if (currentSection) {
          currentSubsection = trimmed.slice(4).trim();
          currentSection.subsections.set(currentSubsection, new Map());
        }
        continue;
      }

      // List item with key-value
      if (trimmed.startsWith('- ') && currentSection && currentSubsection) {
        const itemContent = trimmed.slice(2);
        const colonIndex = itemContent.indexOf(':');

        if (colonIndex > 0) {
          const key = itemContent.slice(0, colonIndex).trim();
          const value = itemContent.slice(colonIndex + 1).trim();
          currentSection.subsections.get(currentSubsection)?.set(key, value);
        }
      }
    }

    this.parsed = { sections };
    return this.parsed;
  }

  getSection(sectionName: string): EnvSection | undefined {
    if (!this.parsed) {
      this.parse();
    }
    return this.parsed?.sections.get(sectionName);
  }

  getSubsection(sectionName: string, subsectionName: string): Map<string, string> | undefined {
    const section = this.getSection(sectionName);
    return section?.subsections.get(subsectionName);
  }

  getValue(sectionName: string, subsectionName: string, key: string): string | undefined {
    const subsection = this.getSubsection(sectionName, subsectionName);
    return subsection?.get(key);
  }

  getAllSections(): string[] {
    if (!this.parsed) {
      this.parse();
    }
    return Array.from(this.parsed?.sections.keys() || []);
  }

  toJSON(): Record<string, Record<string, Record<string, string>>> {
    if (!this.parsed) {
      this.parse();
    }

    const result: Record<string, Record<string, Record<string, string>>> = {};

    for (const [sectionName, section] of this.parsed?.sections || []) {
      result[sectionName] = {};
      for (const [subsectionName, values] of section.subsections) {
        result[sectionName][subsectionName] = Object.fromEntries(values);
      }
    }

    return result;
  }

  updateValue(sectionName: string, subsectionName: string, key: string, value: string): void {
    if (!existsSync(this.envPath)) {
      throw new Error(`env.md not found at ${this.envPath}`);
    }

    let content = readFileSync(this.envPath, 'utf-8');
    const lines = content.split('\n');
    const newLines: string[] = [];

    let inTargetSection = false;
    let inTargetSubsection = false;
    let keyFound = false;

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      const trimmed = line.trim();

      if (trimmed.startsWith('## ')) {
        inTargetSection = trimmed === `## ${sectionName}`;
        inTargetSubsection = false;
      } else if (trimmed.startsWith('### ')) {
        inTargetSubsection = inTargetSection && trimmed === `### ${subsectionName}`;
      } else if (inTargetSubsection && trimmed.startsWith('- ') && trimmed.includes(':')) {
        const itemKey = trimmed.slice(2, trimmed.indexOf(':')).trim();
        if (itemKey === key) {
          newLines.push(`- ${key}: ${value}`);
          keyFound = true;
          continue;
        }
      }

      newLines.push(line);
    }

    if (!keyFound) {
      throw new Error(`Key "${key}" not found in ${sectionName}/${subsectionName}`);
    }

    writeFileSync(this.envPath, newLines.join('\n'), 'utf-8');
    this.parsed = null; // Clear cache
  }

  getRawContent(): string {
    if (!existsSync(this.envPath)) {
      throw new Error(`env.md not found at ${this.envPath}`);
    }
    return readFileSync(this.envPath, 'utf-8');
  }
}

export const envParser = new EnvParser();
