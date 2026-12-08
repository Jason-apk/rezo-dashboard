import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { fileURLToPath } from "node:url";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
});




//import { defineConfig } from "vite";
//import react from "@vitejs/plugin-react";
//import tailwindcss from "@tailwindcss/vite";
//import path from "node:path";

//export default defineConfig({
 // plugins: [react(), tailwindcss()],
 // resolve: {
  //  alias: {
 //     "@": path.resolve(__dirname, "./src"),
 //   },
 // },
//});