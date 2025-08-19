// api/lt-check.ts
import type { VercelRequest, VercelResponse } from '@vercel/node';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    // Forward as x-www-form-urlencoded
    const url = 'https://api.languagetool.org/v2/check';
    const body = new URLSearchParams();
    body.set('text', String(req.body?.text ?? ''));
    body.set('language', String(req.body?.language ?? 'en-US'));

    const lt = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8', 'Accept': 'application/json' },
      body
    });

    const text = await lt.text();
    res.setHeader('Access-Control-Allow-Origin', '*'); // umožní volání z vašich stránek
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    res.status(lt.status).send(text);
  } catch (e: any) {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.status(500).json({ error: 'Proxy failed', detail: String(e?.message || e) });
  }
}
