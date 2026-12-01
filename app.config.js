// Build iosUrlScheme from Web Client ID for Google Sign-In (iOS)
// EAS Build does not load .env when reading config, so we need a fallback
const webClientId = process.env.EXPO_PUBLIC_GOOGLE_CLIENT_ID || '911980711702-2uoiec7qjhdqumf7ia1noa3u000qpklr.apps.googleusercontent.com';
const clientIdPart = webClientId.replace(/\.apps\.googleusercontent\.com$/, '');
const iosUrlScheme = `com.googleusercontent.apps.${clientIdPart}`;
/** Injected for Android Google MapView (venue detail). Enable Maps SDK for Android on this key. */
const googleMapsApiKey = process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY || '';

module.exports = {
  expo: {
    name: 'Matchpoint',
    slug: 'matchpoint',
    version: '1.0.0',
    orientation: 'portrait',
    icon: './assets/images/icon.png',
    scheme: 'com.miralab.matchpoint',
    userInterfaceStyle: 'automatic',
    splash: {
      image: './assets/images/splash-icon.png',
      resizeMode: 'contain',
      backgroundColor: '#2b2b33',
    },
    ios: {
      supportsTablet: true,
      bundleIdentifier: 'com.miralab.matchpoint',
    },
    android: {
      package: 'com.miralab.matchpoint',
      /** Must stay above the Play Store build to allow `expo run:android` over store installs */
      versionCode: 100,
      intentFilters: [
        {
          action: 'VIEW',
          autoVerify: false,
          data: [
            { scheme: 'com.miralab.matchpoint', pathPrefix: '/' },
            { scheme: 'com.miralab.matchpoint', pathPrefix: '/oauthredirect' },
          ],
          category: ['BROWSABLE', 'DEFAULT'],
        },
        /** HTTPS invite links → native app (requires /.well-known/assetlinks.json + matching SHA256). */
        {
          action: 'VIEW',
          autoVerify: true,
          data: [
            {
              scheme: 'https',
              host: 'matchpoint.miralab.ar',
              pathPrefix: '/t',
            },
          ],
          category: ['BROWSABLE', 'DEFAULT'],
        },
        /**
         * New public domain. Kept in its own filter WITHOUT autoVerify until
         * https://matchpoint.frangipani.dev/.well-known/assetlinks.json is served: on Android 11 and
         * lower an unverifiable autoVerify host would break verification of matchpoint.miralab.ar too.
         * Once DNS + assetlinks are live, move this host into the filter above.
         */
        {
          action: 'VIEW',
          autoVerify: false,
          data: [
            {
              scheme: 'https',
              host: 'matchpoint.frangipani.dev',
              pathPrefix: '/t',
            },
          ],
          category: ['BROWSABLE', 'DEFAULT'],
        },
      ],
      adaptiveIcon: {
        backgroundColor: '#2b2b33',
        foregroundImage: './assets/images/android-icon-foreground.png',
        monochromeImage: './assets/images/android-icon-monochrome.png',
      },
      predictiveBackGestureEnabled: false,
    },
    web: {
      bundler: 'metro',
      /** `single` omits app/+html.tsx from exported index.html — no og:image for WhatsApp. Use static for real <head> + SEO. */
      output: 'static',
      favicon: './assets/images/favicon.png',
    },
    plugins: [
      ['expo-dev-client', { launchMode: 'launcher' }],
      ['expo-router', { origin: 'https://matchpoint.miralab.ar' }],
      [
        'expo-location',
        {
          locationWhenInUsePermission:
            'Matchpoint uses your location for weather on the Feed and to set tournament venues.',
        },
      ],
      ...(googleMapsApiKey
        ? [
            [
              'react-native-maps',
              {
                androidGoogleMapsApiKey: googleMapsApiKey,
              },
            ],
          ]
        : []),
      [
        '@react-native-google-signin/google-signin',
        iosUrlScheme ? { iosUrlScheme } : {},
      ],
      '@sentry/react-native',
    ],
    experiments: { typedRoutes: true },
    extra: { router: {}, eas: { projectId: '404d9b3b-f97e-4bb7-bfd9-401fe830a759' } },
  },
};
