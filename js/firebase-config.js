/**
 * RESENHA DO LUKINHAS — Configuração do Firebase (Firestore + Auth)
 * --------------------------------------------------------------------------
 * 1. Crie um projeto em https://console.firebase.google.com/
 * 2. Adicione um aplicativo Web (</>) e copie o objeto `firebaseConfig`.
 * 3. Cole os valores nos campos abaixo.
 *
 * Enquanto `apiKey` e `projectId` estiverem vazios, o site principal continua
 * usando os dados de exemplo de `js/config.js` sem erros no console.
 */
(function (global) {
  "use strict";

  global.RESENHA_FIREBASE_SDK_VERSION = "11.0.2";

  global.RESENHA_FIREBASE_CONFIG = {
    apiKey: "AIzaSyAoR48NeNnyQOaLDV5l3D-xEKAh_iOc5EU",
    authDomain: "lukinhas-d015a.firebaseapp.com",
    projectId: "lukinhas-d015a",
    storageBucket: "lukinhas-d015a.firebasestorage.app",
    messagingSenderId: "61829301691",
    appId: "1:61829301691:web:750cacef97c790abcbb09e"
  };

  global.isResenhaFirebaseConfigured = function () {
    const cfg = global.RESENHA_FIREBASE_CONFIG;
    if (!cfg || typeof cfg !== "object") return false;
    const apiKey = typeof cfg.apiKey === "string" ? cfg.apiKey.trim() : "";
    const projectId = typeof cfg.projectId === "string" ? cfg.projectId.trim() : "";
    return Boolean(
      apiKey &&
        projectId &&
        !apiKey.startsWith("COLE_") &&
        !projectId.startsWith("COLE_")
    );
  };
})(window);
