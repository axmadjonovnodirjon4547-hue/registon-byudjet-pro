#!/usr/bin/env node
/**
 * REGISTON BYUDJET PRO — MCP SERVER (stdio JSON-RPC 2.0)
 * Antigravity agentini Registon Byudjet Pro hisob-kitoblari va
 * saqlangan byudjet fayllari (Backup JSON / Excel eksportlar) bilan bog'laydi.
 *
 * Hech qanday tashqi npm kutubxona talab qilmaydi (pure Node.js v22).
 */

import fs from 'node:fs';
import path from 'node:path';
import readline from 'node:readline';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const eng = require(path.join(rootDir, 'js', 'engine.js'));
const exportsDir = path.join(rootDir, 'exports');

const TOOLS = [
  {
    name: 'registon_analyze_budget',
    description: 'Byudjet raqamlarini Registon meʼyorlari boʻyicha hisoblaydi, status (Yashil/Sariq/Qizil), ortiqcha guruhlar va ogohlantirishlarni qaytaradi.',
    inputSchema: {
      type: 'object',
      properties: {
        budget: {
          type: 'object',
          description: 'Byudjet obyekt maydonlari (oy, oquvchilar, tolov, oqituvchi_oylik, arenda va h.k.)'
        },
        customMeyorlar: { type: 'object', description: 'Ixtiyoriy maxsus guruh meʼyorlari (%)' }
      },
      required: ['budget']
    }
  },
  {
    name: 'registon_list_backups',
    description: 'exports/ papkasidagi saqlangan Registon Byudjet Pro JSON backup fayllarini roʻyxatini beradi.',
    inputSchema: { type: 'object', properties: {} }
  },
  {
    name: 'registon_read_backup_summary',
    description: 'exports/ papkasidagi JSON backup faylni oʻqib, barcha oylar va yuborilgan hisobotlarni tahlil qilib beradi.',
    inputSchema: {
      type: 'object',
      properties: {
        filename: { type: 'string', description: 'Fayl nomi (exports/ ichidan)' }
      },
      required: ['filename']
    }
  }
];

function respond(id, result) {
  process.stdout.write(JSON.stringify({ jsonrpc: '2.0', id, result }) + '\n');
}

function respondError(id, code, message) {
  process.stdout.write(JSON.stringify({ jsonrpc: '2.0', id, error: { code, message } }) + '\n');
}

async function handleToolCall(name, args) {
  if (name === 'registon_analyze_budget') {
    const res = eng.hisobla(args.budget || {}, args.customMeyorlar || null);
    return {
      content: [{
        type: 'text',
        text: JSON.stringify({
          status: res.status,
          xulosa: res.xulosa,
          tushum: res.tushum,
          jamiXarajat: res.jami,
          sofFoyda: res.foyda,
          marjaFoiz: res.marja,
          oqituvchiUlush: res.oqituvchiUlush,
          oshganGuruhlar: res.amallar.map((g) => eng.amalMatni(g)),
          ogohlantirishlar: res.ogohlar,
          tavsiyalar: res.tavsiyalar,
          keyingiQadam: eng.keyingiQadamMatni(res)
        }, null, 2)
      }]
    };
  }

  if (name === 'registon_list_backups') {
    fs.mkdirSync(exportsDir, { recursive: true });
    const files = fs.readdirSync(exportsDir).filter((f) => f.endsWith('.json') || f.endsWith('.xlsx'));
    return { content: [{ type: 'text', text: JSON.stringify({ exportsDir, files }, null, 2) }] };
  }

  if (name === 'registon_read_backup_summary') {
    const safeName = path.basename(String(args.filename || ''));
    const full = path.join(exportsDir, safeName);
    if (!fs.existsSync(full)) {
      return { content: [{ type: 'text', text: `Fayl topilmadi: ${safeName}` }], isError: true };
    }
    const data = JSON.parse(fs.readFileSync(full, 'utf8'));
    const analyzeList = (arr) => (arr || []).map((rec) => {
      const calc = eng.hisobla(rec.javob, rec.meyorlar || data.meyorlar, rec.customItems || data.customItems);
      return {
        korxona: rec.lid?.korxona || '',
        filial: rec.lid?.filial,
        oy: rec.javob?.oy,
        masul: rec.lid?.ism,
        status: calc.status,
        tushum: calc.tushum,
        jamiXarajat: calc.jami,
        foyda: calc.foyda,
        marja: calc.marja,
        ogohlar: calc.ogohlar
      };
    });
    return {
      content: [{
        type: 'text',
        text: JSON.stringify({
          arxiv: analyzeList(data.archive),
          kelganHisobotlar: analyzeList(data.submissions)
        }, null, 2)
      }]
    };
  }

  throw new Error(`Nomaʼlum tool: ${name}`);
}

const rl = readline.createInterface({ input: process.stdin, crlfDelay: Infinity });
rl.on('line', async (line) => {
  if (!line.trim()) return;
  let req;
  try { req = JSON.parse(line); } catch (_) { return; }
  const { id, method, params } = req;

  try {
    if (method === 'initialize') {
      return respond(id, {
        protocolVersion: '2024-11-05',
        capabilities: { tools: {} },
        serverInfo: { name: 'registon-byudjet-mcp', version: '1.0.0' }
      });
    }
    if (method === 'notifications/initialized') return;
    if (method === 'tools/list') return respond(id, { tools: TOOLS });
    if (method === 'tools/call') {
      const res = await handleToolCall(params?.name, params?.arguments || {});
      return respond(id, res);
    }
    if (id !== undefined) respondError(id, -32601, `Unsupported method: ${method}`);
  } catch (err) {
    if (id !== undefined) respondError(id, -32000, err.message);
  }
});
