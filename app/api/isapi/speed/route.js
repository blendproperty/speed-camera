import { createHash, timingSafeEqual } from 'node:crypto';
import { initialize, transaction } from '../../../../lib/db.mjs';
import { saveCapture } from '../../../../lib/ingest.mjs';
import { readIsapiCapture } from '../../../../lib/isapi-capture.mjs';

export const runtime = 'nodejs';

const digest = (value) => createHash('sha256').update(value).digest();

export async function POST(request) {
  const cameraCode = process.env.HIK_ISAPI_CAMERA_CODE;
  const password = process.env.HIK_ISAPI_PASSWORD;
  if (!cameraCode || !password || password.length < 24) return new Response(null, { status: 404 });

  const expected = 'Basic ' + Buffer.from(cameraCode + ':' + password).toString('base64');
  const supplied = request.headers.get('authorization') ?? '';
  if (!timingSafeEqual(digest(supplied), digest(expected))) {
    return new Response(null, { status: 401, headers: { 'WWW-Authenticate': 'Basic realm="Midpoint camera"' } });
  }

  let record;
  try {
    record = await readIsapiCapture(request);
  } catch {
    return new Response(null, { status: 400 });
  }
  if (!record) return new Response(null, { status: 200 });

  await initialize();
  const captured = await transaction(async (client) => {
    const camera = (await client.query('SELECT * FROM cameras WHERE code=$1 AND enabled FOR UPDATE', [cameraCode])).rows[0];
    if (!camera) return false;
    await saveCapture(client, { image: async () => record.image }, camera, record);
    return true;
  });
  return new Response(null, { status: captured ? 200 : 409 });
}
