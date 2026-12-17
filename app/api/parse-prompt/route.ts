import { GoogleGenAI, Type } from '@google/genai';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const prompt = typeof body?.prompt === 'string' ? body.prompt.trim() : '';
    const items = Array.isArray(body?.items) ? body.items : [];
    const warehouses = Array.isArray(body?.warehouses) ? body.warehouses : [];

    if (!prompt) {
      return NextResponse.json({ error: 'Prompt kosong' }, { status: 400 });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
      return NextResponse.json({ fallback: true });
    }

    const ai = new GoogleGenAI({ apiKey });
    const catalogSummary = items
      .slice(0, 30)
      .map(
        (it: { id: string; sku: string; name: string; unit: string; warehouse: string }) =>
          `${it.id} | ${it.sku} | ${it.name} (${it.unit}) @ ${it.warehouse}`
      )
      .join('\n');

    const warehouseList = warehouses
      .map((w: { name: string; alias: string }) => `${w.name} (${w.alias})`)
      .join(', ');

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Ubah instruksi gudang berbahasa Indonesia berikut menjadi draf transaksi ERP terstruktur.
Instruksi user: "${prompt}"
Daftar gudang tersedia: ${warehouseList}
Daftar SKU tersedia:\n${catalogSummary}`,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            type: {
              type: Type.STRING,
              description: 'One of: inbound, outbound, transfer, opname',
            },
            itemId: { type: Type.STRING },
            quantity: { type: Type.INTEGER },
            warehouse: { type: Type.STRING },
            targetWarehouse: { type: Type.STRING },
            note: { type: Type.STRING },
          },
          required: ['type', 'itemId', 'quantity', 'warehouse', 'note'],
        },
      },
    });

    const parsed = JSON.parse(response.text || '{}');
    return NextResponse.json({ fallback: false, parsed });
  } catch {
    return NextResponse.json({ fallback: true });
  }
}
