// The barcode reader used by scan.js. Built from the ZXing library (Apache License 2.0) with only the kind of barcode books have.
// To rebuild: npm i @zxing/library esbuild, then
//   npx esbuild src/barcode-entry.js --bundle --minify --format=iife --global-name=BarcodeReader --outfile=barcode.js
import EAN13Reader from "@zxing/library/esm/core/oned/EAN13Reader";
import BinaryBitmap from "@zxing/library/esm/core/BinaryBitmap";
import RGBLuminanceSource from "@zxing/library/esm/core/RGBLuminanceSource";
import HybridBinarizer from "@zxing/library/esm/core/common/HybridBinarizer";
import GlobalHistogramBinarizer from "@zxing/library/esm/core/common/GlobalHistogramBinarizer";
import DecodeHintType from "@zxing/library/esm/core/DecodeHintType";

const hints = new Map([[DecodeHintType.TRY_HARDER, true]]);

// Looks for a barcode in a picture (ImageData from a canvas). Gives its 13 digits, or "".
export function read({ data, width, height }) {
  const grey = new Uint8ClampedArray(width * height);
  for (let i = 0, j = 0; i < grey.length; i++, j += 4)
    grey[i] = (data[j] * 2 + data[j + 1] * 5 + data[j + 2]) >> 3;
  for (const Way of [GlobalHistogramBinarizer, HybridBinarizer])
    try {
      return new EAN13Reader()
        .decode(new BinaryBitmap(new Way(new RGBLuminanceSource(grey, width, height))), hints)
        .getText();
    } catch (e) {}
  return "";
}
