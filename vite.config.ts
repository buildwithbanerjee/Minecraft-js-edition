export default {
  // Relative asset URLs are required for GitHub Pages project sites.
  base: './',
  build: {
    target: 'es2019',
    chunkSizeWarningLimit: 1200,
    assetsInlineLimit: 4096,
    sourcemap: false,
    cssCodeSplit: true
  }
}
