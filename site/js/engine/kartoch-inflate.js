// Для встроенных таблиц fontkit нужен только inflate. В этой сборке
// pdf-lib уже содержит декодер Flate, поэтому отдельный pako.min.js не нужен.
import {PDFContext,PDFRawStream,decodePDFRawStream} from 'pdf-lib';

export default {
  inflate(bytes) {
    const dict=PDFContext.create().obj({Filter:'FlateDecode'});
    return decodePDFRawStream(PDFRawStream.of(dict,new Uint8Array(bytes))).decode();
  }
};
