// Süleyman & Beyza - Google Apps Script web app (V8)
const CHUNK = 4 * 1024 * 1024;
const MAX = 1024 * 1024 * 1024;
const API = 'https://www.googleapis.com/drive/v3';
const UPLOAD = 'https://www.googleapis.com/upload/drive/v3/files';
const FIELDS = 'id,name,size,parents,trashed,mimeType';
const TYPES = {
  jpg:'image/jpeg', jpeg:'image/jpeg', png:'image/png', webp:'image/webp',
  heic:'image/heic', heif:'image/heif', gif:'image/gif', avif:'image/avif',
  dng:'image/x-adobe-dng', tif:'image/tiff', tiff:'image/tiff',
  mp4:'video/mp4', mov:'video/quicktime', m4v:'video/x-m4v', webm:'video/webm',
  '3gp':'video/3gpp', '3g2':'video/3gpp2', avi:'video/x-msvideo', mkv:'video/x-matroska',
  mpg:'video/mpeg', mpeg:'video/mpeg'
};

function doGet(e) {
  const output = HtmlService.createHtmlOutputFromFile('index')
    .setTitle('Beyza & Süleyman | Nişan Hatırası')
    .addMetaTag('viewport','width=device-width, initial-scale=1');
  // Only the explicitly requested embedded version relaxes framing protection.
  if (e && e.parameter && e.parameter.embed === '1') {
    output.setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
  }
  return output;
}

// Run once manually in the Apps Script editor, not callable from the browser.
function setup_() {
  const p = PropertiesService.getScriptProperties();
  if (!p.getProperty('SIGNING_SECRET')) p.setProperty('SIGNING_SECRET', Utilities.getUuid() + Utilities.getUuid());
  if (!p.getProperty('FOLDER_ID')) {
    const folder = json_(request_(API+'/files?fields=id,name','post',
      JSON.stringify({name:'Süleyman & Beyza - Nişan Hatıraları',mimeType:'application/vnd.google-apps.folder'}),
      {}, 'application/json'));
    if (!folder.id) throw new Error('Klasör oluşturulamadı.');
    p.setProperty('FOLDER_ID',folder.id);
  }
  console.log('Drive klasörü: https://drive.google.com/drive/folders/'+p.getProperty('FOLDER_ID'));
}

function getSettings() {
  const p = PropertiesService.getScriptProperties();
  const gallery = p.getProperty('GALLERY_ENABLED') === 'true';
  return {max:MAX,chunk:CHUNK,ready:!!(p.getProperty('FOLDER_ID') && p.getProperty('SIGNING_SECRET')),
    galleryEnabled:gallery};
}

function startUpload(meta) {
  const p = PropertiesService.getScriptProperties();
  const folder = p.getProperty('FOLDER_ID');
  if (!folder || !p.getProperty('SIGNING_SECRET')) throw new Error('Albüm henüz kurulmadı.');
  if (!meta || typeof meta.name !== 'string' || !Number.isSafeInteger(meta.size) ||
      meta.size < 1 || meta.size > MAX) throw new Error('Geçersiz dosya boyutu (en fazla 1 GiB).');
  const ext = meta.name.split('.').pop().toLowerCase();
  if (!Object.prototype.hasOwnProperty.call(TYPES,ext)) throw new Error('Desteklenmeyen dosya uzantısı.');
  const name = meta.name.replace(/[\u0000-\u001f\u007f/\\]/g,'_').slice(0,180) || 'hatira.'+ext;
  const mime = TYPES[ext];
  const ids = json_(request_(API+'/files/generateIds?count=1&space=drive&type=files','get'));
  if (!ids.ids || !ids.ids[0]) throw new Error('Drive dosya kimliği oluşturulamadı.');
  const id = ids.ids[0];
  const response = request_(UPLOAD+'?uploadType=resumable&fields='+encodeURIComponent(FIELDS),'post',
    JSON.stringify({id:id,name:name,mimeType:mime,parents:[folder]}),
    {'X-Upload-Content-Type':mime,'X-Upload-Content-Length':String(meta.size)},'application/json');
  if (![200,201].includes(response.getResponseCode())) throw new Error('Drive yükleme oturumu açılamadı (HTTP '+response.getResponseCode()+').');
  const url = header_(response,'location');
  if (!validUrl_(url)) throw new Error('Drive oturum adresi alınamadı.');
  const state = {id:id,url:url,size:meta.size,mime:mime,folder:folder,expires:Date.now()+7*86400000};
  return {token:sign_(state),offset:0,done:false};
}

function uploadChunk(token, offset, data) {
  const s = read_(token);
  if (!Number.isSafeInteger(offset) || offset < 0 || offset >= s.size || typeof data !== 'string' ||
      data.length > Math.ceil(CHUNK/3)*4) throw new Error('Geçersiz dosya parçası.');
  const bytes = Utilities.base64Decode(data);
  const expected = Math.min(CHUNK,s.size-offset);
  if (bytes.length !== expected || offset % (256*1024) !== 0) throw new Error('Geçersiz parça boyutu.');
  const response = request_(s.url,'put',bytes,{'Content-Range':'bytes '+offset+'-'+(offset+bytes.length-1)+'/'+s.size},s.mime);
  return result_(s,response);
}

function uploadStatus(token) {
  const s = read_(token);
  const response = request_(s.url,'put','',{'Content-Range':'bytes */'+s.size},s.mime);
  return result_(s,response);
}

function result_(s,response) {
  const status = response.getResponseCode();
  if (status === 308) {
    const range = header_(response,'range');
    const match = /^bytes=0-(\d+)$/.exec(range || '');
    if (range && !match) throw new Error('Drive geçersiz ilerleme yanıtı verdi.');
    const offset = match ? Number(match[1])+1 : 0;
    if (!Number.isSafeInteger(offset) || offset < 0 || offset >= s.size) throw new Error('Drive ilerlemesi doğrulanamadı.');
    return {done:false,offset:offset};
  }
  if (status === 200 || status === 201) {
    let file;
    try { file = JSON.parse(response.getContentText()); } catch (_) {}
    if (matches_(s,file)) return {done:true,offset:s.size,id:s.id};
    return verify_(s,false);
  }
  // A lost final response can leave the session closed although the file exists.
  if (status === 404 || status === 410) return verify_(s,true);
  throw new Error('Drive yükleme hatası (HTTP '+status+').');
}

function verify_(s,allowExpired) {
  const r = request_(API+'/files/'+encodeURIComponent(s.id)+'?fields='+encodeURIComponent(FIELDS),'get');
  if (r.getResponseCode() === 200 && matches_(s,JSON.parse(r.getContentText()))) {
    return {done:true,offset:s.size,id:s.id};
  }
  if (allowExpired && r.getResponseCode() === 404) return {done:false,expired:true,offset:0};
  throw new Error('Drive dosyayı tam olarak doğrulayamadı (HTTP '+r.getResponseCode()+').');
}

function matches_(s,f) {
  return !!(f && f.id===s.id && Number(f.size)===s.size && !f.trashed &&
    f.mimeType===s.mime && Array.isArray(f.parents) && f.parents.includes(s.folder));
}
function request_(url,method,payload,headers,contentType) {
  const options = {method:method,headers:Object.assign({Authorization:'Bearer '+ScriptApp.getOAuthToken()},headers||{}),
    muteHttpExceptions:true,followRedirects:false};
  if (payload!==undefined) options.payload=payload;
  if (contentType) options.contentType=contentType;
  return UrlFetchApp.fetch(url,options);
}
function json_(r) {
  if (r.getResponseCode()<200 || r.getResponseCode()>=300) throw new Error('Google Drive API hatası (HTTP '+r.getResponseCode()+').');
  return JSON.parse(r.getContentText());
}
function header_(r,name) {
  const h=r.getAllHeaders();
  const k=Object.keys(h).find(x=>x.toLowerCase()===name.toLowerCase());
  return k ? String(Array.isArray(h[k])?h[k][0]:h[k]) : '';
}
function validUrl_(url) {
  return typeof url==='string' && /^https:\/\/(?:www|content|upload|drive)\.googleapis\.com\/upload\/drive\/v3\/files(?:\?|$)/.test(url);
}
function sign_(s) {
  const body=Utilities.base64EncodeWebSafe(JSON.stringify(s),Utilities.Charset.UTF_8);
  return body+'.'+Utilities.base64EncodeWebSafe(Utilities.computeHmacSha256Signature(body,PropertiesService.getScriptProperties().getProperty('SIGNING_SECRET')));
}
function read_(token) {
  if (typeof token!=='string' || token.length>5000) throw new Error('Geçersiz yükleme oturumu.');
  const parts=token.split('.');
  const p=PropertiesService.getScriptProperties();
  if (parts.length!==2 || !p.getProperty('SIGNING_SECRET')) throw new Error('Geçersiz yükleme oturumu.');
  const expected=Utilities.base64EncodeWebSafe(Utilities.computeHmacSha256Signature(parts[0],p.getProperty('SIGNING_SECRET')));
  if (expected.length!==parts[1].length) throw new Error('Geçersiz yükleme oturumu.');
  let diff=0;
  for(let i=0;i<expected.length;i++) diff|=expected.charCodeAt(i)^parts[1].charCodeAt(i);
  if(diff) throw new Error('Geçersiz yükleme oturumu.');
  const s=JSON.parse(Utilities.newBlob(Utilities.base64DecodeWebSafe(parts[0])).getDataAsString('UTF-8'));
  if (!validUrl_(s.url) || s.folder!==p.getProperty('FOLDER_ID') || !Number.isSafeInteger(s.size) ||
      s.size<1 || s.size>MAX || Date.now()>s.expires) throw new Error('Yükleme oturumu geçersiz veya süresi doldu.');
  return s;
}


// Gallery is opt-in; never read any folder other than this event's folder.
function getGalleryPage(pageToken) {
  const p=PropertiesService.getScriptProperties();
  if(p.getProperty('GALLERY_ENABLED')!=='true') throw new Error('Albüm henüz paylaşıma açılmadı.');
  const folder=p.getProperty('FOLDER_ID');
  if(!folder||!/^[A-Za-z0-9_-]+$/.test(folder)) throw new Error('Albüm klasörü bulunamadı.');
  if(pageToken!=null&&(typeof pageToken!=='string'||pageToken.length>4096)) throw new Error('Geçersiz sayfa.');
  const q="'"+folder+"' in parents and trashed = false and (mimeType contains 'image/' or mimeType contains 'video/')";
  const query='?q='+encodeURIComponent(q)+'&pageSize=12&orderBy='+encodeURIComponent('createdTime desc')+
    '&fields='+encodeURIComponent('nextPageToken,files(id,name,mimeType,thumbnailLink,webViewLink)')+
    (pageToken?'&pageToken='+encodeURIComponent(pageToken):'');
  const page=json_(request_(API+'/files'+query,'get'));
  const items=(page.files||[]).filter(f=>/^[A-Za-z0-9_-]+$/.test(f.id)&&/^(image|video)\//.test(f.mimeType||'')).map(f=>({
    id:f.id,name:f.name,video:f.mimeType.startsWith('video/'),
    url:'https://drive.google.com/file/d/'+f.id+'/view',
    thumbnail:galleryThumbnail_(f.thumbnailLink)
  }));
  return {items:items,next:page.nextPageToken||null,folderUrl:'https://drive.google.com/drive/folders/'+folder};
}
function galleryThumbnail_(url){
  // Only Google-owned thumbnail hosts. Do not forward credentials on redirects.
  if(typeof url!=='string'||!/^https:\/\/(?:[a-z0-9-]+\.)?(?:googleusercontent\.com|googleapis\.com)\/[^ ]+$/i.test(url)) return '';
  try {
    const r=request_(url,'get');
    if(r.getResponseCode()!==200) return '';
    const mime=header_(r,'content-type').split(';')[0].trim().toLowerCase();
    if(!/^image\/(?:jpeg|png|webp|gif)$/.test(mime)) return '';
    const bytes=r.getContent();
    if(bytes.length>512*1024) return '';
    return 'data:'+mime+';base64,'+Utilities.base64Encode(bytes);
  }catch(_){return '';}
}
