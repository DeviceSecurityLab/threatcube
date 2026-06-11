import { describe, it, expect } from 'vitest';
import { buildSeedSnapshot } from '@/domain/seedData';
import { exportJson, parseJsonSnapshot } from '@/export/exportJson';
import { exportCsv } from '@/export/exportCsv';
import { exportMarkdown } from '@/export/exportMarkdown';
import { computeSummary } from '@/domain/summary';

const snapshot = buildSeedSnapshot();

describe('seed snapshot', () => {
  it('generates six cells per relation', () => {
    expect(snapshot.cells.length).toBe(snapshot.relations.length * 6);
  });

  it('matches the demo risk distribution targets', () => {
    const s = computeSummary(snapshot.cells);
    expect(s.byRisk.critical).toBe(5);
    expect(s.byRisk.high).toBe(8);
    expect(s.byRisk.medium).toBe(10);
    expect(s.byRisk.low).toBe(6);
  });
});

describe('exportJson', () => {
  it('round-trips through parseJsonSnapshot', () => {
    const json = exportJson(snapshot);
    const parsed = parseJsonSnapshot(json);
    expect(parsed.assets).toHaveLength(snapshot.assets.length);
    expect(parsed.cells).toHaveLength(snapshot.cells.length);
    expect(parsed.meta.name).toBe(snapshot.meta.name);
  });

  it('rejects malformed input', () => {
    expect(() => parseJsonSnapshot('{"foo":1}')).toThrow();
    expect(() => parseJsonSnapshot('not json')).toThrow();
  });
});

describe('exportCsv', () => {
  it('has a header row and one row per cell', () => {
    const csv = exportCsv(snapshot);
    const lines = csv.split('\r\n');
    expect(lines[0]).toContain('Asset,Interface,STRIDE');
    expect(lines.length).toBe(snapshot.cells.length + 1);
  });

  it('escapes commas and quotes', () => {
    const csv = exportCsv({
      ...snapshot,
      cells: [
        {
          ...snapshot.cells[0],
          title: 'has, comma and "quote"',
        },
      ],
    });
    expect(csv).toContain('"has, comma and ""quote"""');
  });
});

describe('exportMarkdown', () => {
  it('includes summary counts and a high/critical table', () => {
    const md = exportMarkdown(snapshot);
    expect(md).toContain('# ThreatCube Report');
    expect(md).toContain(`- Assets: ${snapshot.assets.length}`);
    expect(md).toContain('## High and Critical Risks');
    expect(md).toContain('| Asset | Interface | STRIDE | Risk | Status | Threat |');
  });

  it('renders detailed threat sections for assessed cells', () => {
    const md = exportMarkdown(snapshot);
    expect(md).toContain('## Threat Details');
    expect(md).toMatch(/### .+ × .+ × /);
  });
});
