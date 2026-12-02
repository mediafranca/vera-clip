import { defineConfig } from 'wxt';

export default defineConfig({
  outDir: 'dist',
  zip: {
    artifactTemplate: '{{name}}-{{browser}}.zip',
    sourcesTemplate: '{{name}}-sources.zip',
  },
  manifest: ({ browser }) => ({
    name: '__MSG_extensionName__',
    description: '__MSG_extensionDescription__',
    default_locale: 'es',
    homepage_url: 'https://github.com/mediafranca/vera-clip',
    permissions: ['activeTab', 'contextMenus', 'storage'],
    host_permissions: [
      'http://127.0.0.1:4173/*',
      'http://localhost/*',
      'https://conecta.mediafranca.net/*',
    ],
    ...(browser === 'firefox'
      ? { optional_permissions: ['https://*/*'] }
      : { optional_host_permissions: ['https://*/*'] }),
    action: {
      default_title: '__MSG_captureSelection__',
      default_icon: {
        16: 'icon-16.png',
        32: 'icon-32.png',
        48: 'icon-48.png',
        96: 'icon-96.png',
        128: 'icon-128.png',
      },
    },
    icons: {
      16: 'icon-16.png',
      32: 'icon-32.png',
      48: 'icon-48.png',
      96: 'icon-96.png',
      128: 'icon-128.png',
    },
    ...(browser === 'firefox' ? {
      browser_specific_settings: {
        gecko: {
          id: 'clip@vera.mediafranca.net',
          update_url: 'https://mediafranca.github.io/vera-clip/updates.json',
          data_collection_permissions: {
            required: ['websiteContent', 'websiteActivity'],
          },
        },
      },
    } : {}),
  }),
});
