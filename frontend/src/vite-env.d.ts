/// <reference types="vite/client" />

/** Variables d'environnement lues par l'application (fichiers .env de Vite). */
interface ImportMetaEnv {
  readonly VITE_API_URL?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
