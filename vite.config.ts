import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// Relative paths, so the built folder works at any address.
export default defineConfig({ base: "./", plugins: [react()] });
