import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readIsapiCapture } from '../lib/isapi-capture.mjs';

const jpeg = Buffer.from([255, 216, 255, 224, 0, 0, 255, 217]);

function upload({ event = 'speed', picture = true, prefix = '' } = {}) {
  const boundary = 'hikvision-traffic-fixture';
  const xml = prefix + `<EventNotificationAlert xmlns="http://www.isapi.org/ver20/XMLSchema">
    <eventType>TFS</eventType><eventState>active</eventState>
    <dateTime>2026-12-02T13:10:10+02:00</dateTime><UUID>demo-vehicle-1</UUID>
    <TFS><illegalTrafficEvent>${event}</illegalTrafficEvent><VehicleInfo><vehicleSpeed>52</vehicleSpeed></VehicleInfo>
      <PlateInfo><plate>TEST123</plate></PlateInfo></TFS>
    <PictureBinaryInfoList><PictureBinaryInfo><pictureName>detectionPicture</pictureName><pId>scene-1</pId>
    </PictureBinaryInfo></PictureBinaryInfoList>
  </EventNotificationAlert>`;
  const metadata = Buffer.from(`--${boundary}\r\nContent-Disposition: form-data; name="TFS"\r\nContent-Type: text/xml\r\n\r\n${xml}\r\n`);
  const chunks = [metadata];
  if (picture) {
    chunks.push(Buffer.from(`--${boundary}\r\nContent-Disposition: form-data; name="scene-1"\r\nContent-Type: image/pjpeg\r\n\r\n`),
      jpeg, Buffer.from('\r\n'));
  }
  chunks.push(Buffer.from(`--${boundary}--\r\n`));
  return new Request('https://example.test/api/isapi/speed', {
    method: 'POST', headers: { 'content-type': `multipart/form-data; boundary=${boundary}` },
    body: Buffer.concat(chunks)
  });
}

const now = Date.parse('2026-12-02T12:00:00Z');

test('accepts Hikvision TFS speeding XML and matches the original binary scene picture', async () => {
  const capture = await readIsapiCapture(upload(), now);
  assert.equal(capture.plate, 'TEST123');
  assert.equal(capture.speed, 52);
  assert.equal(capture.captured.toISOString(), '2026-12-02T11:10:10.000Z');
  assert.deepEqual(capture.image.bytes, jpeg);
  assert.equal(capture.image.type, 'image/jpeg');
  const incomplete = await readIsapiCapture(upload({ picture: false }), now);
  assert.equal(incomplete.id, capture.id);
  assert.equal(incomplete.pic, null);
});

test('ignores unrelated violations and rejects DTDs and future timestamps', async () => {
  assert.equal(await readIsapiCapture(upload({ event: 'wrongDirection' }), now), null);
  await assert.rejects(readIsapiCapture(upload({ prefix: '<!DOCTYPE EventNotificationAlert>' }), now), /doctype/);
  await assert.rejects(readIsapiCapture(upload(), Date.parse('2026-12-02T10:00:00Z')), /timestamp/);
});
