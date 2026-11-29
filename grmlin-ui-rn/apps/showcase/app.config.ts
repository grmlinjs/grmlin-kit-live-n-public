import { ExpoConfig, ConfigContext } from 'expo/config';

export default ({ config }: ConfigContext): ExpoConfig => {
  const { NAME, SLUG } = getConfig();

  return {
    ...config,
    name: NAME,
    slug: SLUG,
    version: '0.0.3',
    orientation: 'portrait',
    icon: './assets/images/icon.png',
    userInterfaceStyle: 'automatic',
    runtimeVersion: {
      policy: 'appVersion',
    },
    // Expo updates and EAS: run `eas init` to create Grmlin's own Expo project, then add
    // updates: { url: 'https://u.expo.dev/<project id>' } here (the upstream app's was removed).
    splash: {
      image: './assets/images/splash.png',
      resizeMode: 'contain',
      backgroundColor: '#18181B',
    },
    assetBundlePatterns: ['**/*'],
    ios: {
      scheme: SLUG,
      supportsTablet: true,
      bundleIdentifier: 'org.grmlin.reactnative',
      associatedDomains: ['applinks:react-native.grmlin.org'],
      infoPlist: {
        ITSAppUsesNonExemptEncryption: false,
      },
    },
    android: {
      scheme: `${SLUG}android`,
      adaptiveIcon: {
        foregroundImage: './assets/images/adaptive-icon.png',
        backgroundColor: '#18181B',
      },
      package: 'org.grmlin.reactnative',
      intentFilters: [
        {
          action: 'VIEW',
          autoVerify: true,
          data: [
            {
              scheme: 'https',
              host: 'react-native.grmlin.org',
              pathPrefix: '/showcase/links',
            },
          ],
          category: ['BROWSABLE', 'DEFAULT'],
        },
      ],
    },
    web: {
      bundler: 'metro',
      output: 'static',
      favicon: './assets/images/favicon.png',
    },
    plugins: [
      'expo-router',
      [
        'expo-font',
        {
          fonts: [
            '../../node_modules/@expo-google-fonts/geist/900Black/Geist_900Black.ttf',
            '../../node_modules/@expo-google-fonts/geist/800ExtraBold/Geist_800ExtraBold.ttf',
            '../../node_modules/@expo-google-fonts/geist/700Bold/Geist_700Bold.ttf',
            '../../node_modules/@expo-google-fonts/geist/600SemiBold/Geist_600SemiBold.ttf',
            '../../node_modules/@expo-google-fonts/geist/500Medium/Geist_500Medium.ttf',
            '../../node_modules/@expo-google-fonts/geist/400Regular/Geist_400Regular.ttf',
            '../../node_modules/@expo-google-fonts/geist/300Light/Geist_300Light.ttf',
            '../../node_modules/@expo-google-fonts/geist/200ExtraLight/Geist_200ExtraLight.ttf',
            '../../node_modules/@expo-google-fonts/geist/100Thin/Geist_100Thin.ttf',
          ],
        },
      ],
    ],
    experiments: {
      typedRoutes: true,
    },
    extra: {
      router: {
        origin: false,
      },
      // eas: { projectId: '<from eas init>' },
    },
  };
};

function getConfig() {
  const IS_DEV = process.env.ENV === 'development';

  const NAME = IS_DEV ? 'Dev Grmlin React Native' : 'Grmlin React Native';
  const SLUG = IS_DEV ? 'devgrmlinreactnative' : 'grmlinreactnative';

  return { NAME, SLUG };
}
