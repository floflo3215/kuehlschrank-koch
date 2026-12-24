// Der Android-Build entpackt Dateien mit der Endung .gz und benennt sie um; die App fände sie dann nicht mehr.
// Aufruf: node tests/apk-dateien-test.js
const fs=require('fs'),path=require('path'),W=path.join(__dirname,'..','www');
const alle=d=>fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>e.isDirectory()?alle(path.join(d,e.name)):[path.join(d,e.name)]);
const gz=alle(W).filter(f=>/\.gz$/i.test(f)),app=fs.readFileSync(path.join(W,'app.js'),'utf8');
const F=[];if(gz.length)F.push('.gz in www: '+gz.join(', '));
if(!fs.existsSync(path.join(W,'vendor/tesseract/deu.traineddata')))F.push('Sprachdatei fehlt');
if(!/gzip:false/.test(app))F.push('app.js sucht die Sprachdatei mit .gz');
if(F.length){console.error('Fehler: '+F.join('; '));process.exit(1)}console.log('OK: Dateien überstehen den Android-Build');
