import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";
import { Proxy } from "@domoinc/ryuu-proxy";
import manifest from "./public/manifest.json";
import type { ServerResponse } from "http";
 
type RyuuResponse = ServerResponse & {
  status: (code: number) => RyuuResponse;
  send: (body: unknown) => void;
};
 
const proxy = new Proxy({ manifest });
 
export default defineConfig({
  plugins: [
    react(),
    {
      name: "ryuu-proxy",
      configureServer(server) {
        server.middlewares.use((_req, res, next) => {
          const ryuuRes = res as RyuuResponse;
 
          ryuuRes.status = function (code: number) {
            this.statusCode = code;
            return this;
          };
 
          ryuuRes.send = function (body: unknown) {
            this.setHeader("Content-Type", "text/plain");
            this.end(String(body));
          };
 
          next();
        });
 
        server.middlewares.use(proxy.express());
      },
    },
  ],
 
  define: {
    "process.env": {},
  },
 
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
});
 