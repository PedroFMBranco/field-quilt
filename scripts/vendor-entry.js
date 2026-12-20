// Entry for docs/vendor/hyparquet.js. Rebuild with (hyparquet 1.35.2, hyparquet-compressors 1.1.5):
//   npm i hyparquet hyparquet-compressors esbuild && npx esbuild scripts/vendor-entry.js --bundle --minify --format=esm --outfile=docs/vendor/hyparquet.js
// The files are zstd compressed, so the compressors are needed. Licences are next to the bundle.
export { parquetMetadataAsync, parquetRead, asyncBufferFromUrl, cachedAsyncBuffer } from 'hyparquet'
export { compressors } from 'hyparquet-compressors'
