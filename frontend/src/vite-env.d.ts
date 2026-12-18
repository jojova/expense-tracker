/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_FIREBASE_API_KEY: string;
  // add all your other VITE_ vars here
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
