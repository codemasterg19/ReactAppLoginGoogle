# GoogleAuthApp

App Expo (SDK 54) con inicio de sesión de Google en Android.

## Requisitos

- Node.js 18+
- Android Studio (SDK + emulador)
- Java 17
- Expo CLI vía `npx`

## Instalar dependencias

En la raíz del proyecto:

```bash
npm install
```

Dependencias clave (ya usadas en este proyecto):

- `@react-native-google-signin/google-signin`
- `@react-native-async-storage/async-storage`
- `expo-constants`

## Configuración del proyecto

Verifica estas opciones:

- En `app.json`:
  - `expo.plugins` incluye `@react-native-google-signin/google-signin`
  - `expo.newArchEnabled` en `false`
- En `android/gradle.properties`:
  - `newArchEnabled=false`

## Configurar Google Sign-In (Google Cloud)

1. Crea/usa un proyecto en Google Cloud.
2. Habilita Google Sign-In (pantalla de consentimiento + credenciales OAuth).
3. Crea un **OAuth Client ID de Android** con:
   - Package: `com.pjimenez.googleauthapp`
   - SHA-1 del keystore de debug:

```bash
keytool -list -v -alias androiddebugkey -keystore android/app/debug.keystore -storepass android -keypass android
```

4. Crea un **OAuth Client ID Web** y usa ese `client_id` como `webClientId` en `components/Auth.tsx`.

## Ejecutar la app

Compilación limpia Android:

```bash
npm run clean:android
npx expo run:android
```

Solo levantar Metro para el dev build ya instalado:

```bash
npx expo start --dev-client
```

## Importante

- Google Sign-In nativo **no funciona en Expo Go**.
- Usa la app instalada del development build (`com.pjimenez.googleauthapp`).

## Problemas comunes

- Error `DEVELOPER_ERROR`:
  - Revisa Package + SHA-1 en credencial Android de Google Cloud.
  - Revisa `webClientId` en `components/Auth.tsx`.

- Error `IN_PROGRESS`:
  - Ocurre por pulsar varias veces seguidas el botón de login.
  - El componente ya incluye bloqueo mientras inicia sesión.
