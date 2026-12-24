# Registon Byudjet Pro — Antigravity MCP Serverni Ulash

Bu MCP server (`mcp-server/server.mjs`) **Antigravity** ni bevosita Registon Byudjet Pro hisob-kitob dvigateli hamda `exports/` papkasidagi byudjet backup fayllari bilan bogʻlaydi. Shunda **Antigravity + EduTizim MCP** birgalikda Boss ning shaxsiy **AI Moliya Maslahatchisi** boʻlib ishlaydi!

## Antigravity MCP sozlamasiga qoʻshish
`~/.gemini/antigravity/mcp_config.json` (yoki MCP sozlamalari) ichiga qoʻshing:

```json
{
  "mcpServers": {
    "registon-byudjet": {
      "command": "node",
      "args": [
        "/Users/nodirbek/Desktop/Nodirjon/Antigravity /Dasturlar/registon-byudjet-pro/mcp-server/server.mjs"
      ]
    }
  }
}
```

## Qanday ishlatasiz?
1. Ilovada **Arxiv → Backup JSON** bosib yuklangan faylni `registon-byudjet-pro/exports/` papkasiga qoʻying.
2. Antigravity ga yozing: *«Exports dagi noyabr byudjetimni EduTizim Dangʻara faktlari bilan solishtirib analiz qilib ber!»*
3. Antigravity `registon-byudjet` MCP va `edutizim_edutizim` MCP orqali reja-fakt farqlarini hisoblab beradi.

> **Eslatma:** Telefon/brauzerdagi oddiy foydalanuvchilar MCP ga ulana olmaydi — ular uchun ilova ichidagi **AI Maslahatchi** (`js/ai.js`, $0 lokal analiz + ixtiyoriy Gemini API / Worker) ishlaydi.
