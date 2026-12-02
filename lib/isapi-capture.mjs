import { createHash } from 'node:crypto';
import { isMultipartRequest, parseMultipartRequest } from '@mjackson/multipart-parser';
import { SaxesParser } from 'saxes';

const maxBody = 10_000_000;
const maxImage = 5_000_000;
const root = 'EventNotificationAlert';
const textPaths = new Set([
  root + '/dateTime', root + '/eventType', root + '/eventState', root + '/UUID',
  root + '/TFS/illegalTrafficEvent', root + '/TFS/VehicleInfo/vehicleSpeed',
  root + '/TFS/PlateInfo/plate', root + '/isAlert'
]);

function readEvent(xml) {
  if (xml.length > 65_536) throw new Error('ISAPI metadata exceeds size limit');
  const fields = new Map();
  const pictures = new Map();
  const path = [];
  let value = '';
  let picture;
  const parser = new SaxesParser({ xmlns: true });
  parser.on('doctype', () => { throw new Error('ISAPI metadata cannot contain a doctype'); });
  parser.on('opentag', (tag) => {
    path.push(tag.local);
    value = '';
    if (path.length === 1 && (tag.local !== root || tag.uri !== 'http://www.isapi.org/ver20/XMLSchema')) {
      throw new Error('Unsupported ISAPI event document');
    }
    if (path.join('/') === root + '/PictureBinaryInfoList/PictureBinaryInfo') picture = {};
  });
  parser.on('text', (text) => { value += text; });
  parser.on('closetag', () => {
    const field = path.join('/');
    if (textPaths.has(field)) {
      if (fields.has(field)) throw new Error('Duplicate ISAPI event field');
      fields.set(field, value.trim());
    }
    if (picture && field.startsWith(root + '/PictureBinaryInfoList/PictureBinaryInfo/')) {
      const key = path.at(-1);
      if (key === 'pictureName' || key === 'pId') picture[key] = value.trim();
    }
    if (field === root + '/PictureBinaryInfoList/PictureBinaryInfo') {
      if (picture?.pictureName && picture.pId) pictures.set(picture.pictureName, picture.pId);
      picture = undefined;
    }
    path.pop();
    value = '';
  });
  parser.write(xml).close();
  return { fields, pictures };
}

export async function readIsapiCapture(request, now = Date.now()) {
  const contentLength = Number(request.headers.get('content-length'));
  if (contentLength > maxBody) throw new Error('ISAPI request exceeds size limit');
  if (!isMultipartRequest(request)) throw new Error('Expected an ISAPI multipart upload');
  let xml;
  let size = 0;
  let count = 0;
  const images = new Map();
  for await (const part of parseMultipartRequest(request, { maxFileSize: maxImage, maxHeaderSize: 4096 })) {
    const bytes = Buffer.from(part.bytes);
    size += bytes.length;
    if (++count > 12 || size > maxBody) throw new Error('ISAPI request exceeds size limit');
    if (['application/xml', 'text/xml'].includes(part.mediaType)) {
      if (xml) throw new Error('Duplicate ISAPI metadata');
      xml = bytes.toString('utf8');
    } else if (['image/jpeg', 'image/pjpeg', 'application/octet-stream'].includes(part.mediaType) &&
        bytes.length > 4 && bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255 &&
        bytes.at(-2) === 255 && bytes.at(-1) === 217) {
      for (const key of [part.name, part.filename, part.headers.get('content-id')?.replace(/^<|>$/g, '')]) {
        if (!key) continue;
        if (images.has(key) && images.get(key) !== bytes) throw new Error('Duplicate ISAPI picture name');
        images.set(key, bytes);
      }
    }
  }
  if (!xml) throw new Error('ISAPI metadata is missing');
  const { fields, pictures } = readEvent(xml);
  const field = (name) => fields.get(root + '/' + name);
  if (field('eventType') !== 'TFS' || field('eventState') !== 'active' ||
      field('TFS/illegalTrafficEvent') !== 'speed' || field('isAlert') === 'true') return null;

  const timestamp = field('dateTime');
  const captured = new Date(timestamp);
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/.test(timestamp ?? '') ||
      !Number.isFinite(captured.valueOf()) || captured.valueOf() > now + 300_000) {
    throw new Error('Invalid ISAPI capture timestamp');
  }
  const plateText = field('TFS/PlateInfo/plate') ?? '';
  const plate = /^[A-Z0-9 -]{2,32}$/i.test(plateText) && !/^(unknown|noplate)$/i.test(plateText)
    ? plateText.toUpperCase() : null;
  const speedText = field('TFS/VehicleInfo/vehicleSpeed') ?? '';
  const speed = /^\d{1,3}$/.test(speedText) && Number(speedText) > 0 && Number(speedText) <= 255
    ? Number(speedText) : null;
  const id = 'isapi:' + createHash('sha256').update(JSON.stringify([captured.toISOString(), field('UUID') ?? '', plate])).digest('hex');
  const bytes = ['compositePicture', 'detectionPicture', 'contentIDSence1'].map(
    (name) => images.get(pictures.get(name)) ?? images.get(name)
  ).find(Boolean);
  const image = bytes && {
    bytes, type: 'image/jpeg', hash: createHash('sha256').update(bytes).digest('hex')
  };
  return { id, captured, plate, speed, pic: image ? id : null, image };
}
