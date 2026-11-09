import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import fs from "fs";
import path from "path";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");

  const generateServiceWorker = () => ({
    name: "generate-firebase-service-worker",

    configureServer(server) {
      server.middlewares.use(
        "/firebase-messaging-sw.js",
        (req, res) => {
          const sourcePath = path.resolve(
            "src/firebase-messaging-sw.js"
          );

          let content = fs.readFileSync(
            sourcePath,
            "utf-8"
          );

          content = replaceFirebaseConfig(
            content,
            env
          );

          res.statusCode = 200;
          res.setHeader(
            "Content-Type",
            "application/javascript"
          );

          res.end(content);
        }
      );
    },

    closeBundle() {
      const sourcePath = path.resolve(
        "src/firebase-messaging-sw.js"
      );

      const outputDir = path.resolve("dist");

      const outputPath = path.resolve(
        "dist/firebase-messaging-sw.js"
      );

      let content = fs.readFileSync(
        sourcePath,
        "utf-8"
      );

      content = replaceFirebaseConfig(
        content,
        env
      );

      fs.mkdirSync(outputDir, {
        recursive: true,
      });

      fs.writeFileSync(
        outputPath,
        content
      );
    },
  });

  return {
    server: {
      proxy: {
        "/api": {
          target: env.VITE_DJANGO_PROXY_TARGET || "http://127.0.0.1:8000",
          changeOrigin: false,
        },
      },
    },
    plugins: [
      react(),
      generateServiceWorker(),
    ],
  };
});


function replaceFirebaseConfig(content, env) {
  return content
    .replace(
      /__FIREBASE_API_KEY__/g,
      env.VITE_FIREBASE_API_KEY || ""
    )
    .replace(
      /__FIREBASE_AUTH_DOMAIN__/g,
      env.VITE_FIREBASE_AUTH_DOMAIN || ""
    )
    .replace(
      /__FIREBASE_PROJECT_ID__/g,
      env.VITE_FIREBASE_PROJECT_ID || ""
    )
    .replace(
      /__FIREBASE_STORAGE_BUCKET__/g,
      env.VITE_FIREBASE_STORAGE_BUCKET || ""
    )
    .replace(
      /__FIREBASE_MESSAGING_SENDER_ID__/g,
      env.VITE_FIREBASE_MESSAGING_SENDER_ID || ""
    )
    .replace(
      /__FIREBASE_APP_ID__/g,
      env.VITE_FIREBASE_APP_ID || ""
    );
}
