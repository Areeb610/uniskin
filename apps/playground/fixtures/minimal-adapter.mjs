/* A deliberately partial adapter: only the button's base look is defined,
   so every other vocabulary slot falls back to the default style. Used by
   the adapter-coverage warning tests in tests/skin-1.test.ts. */
export default {
  name: "minimal",
  components: {
    button: { base: { "font-weight": "600" } },
  },
};
