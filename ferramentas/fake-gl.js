/* WebGL falso compartilhado pelos testes. Só o suficiente para o three.js
   iniciar: não desenha nada, serve para executar o código sem navegador. */
const C = {
  VERSION: 0x1F02, SHADING_LANGUAGE_VERSION: 0x8B8C, VENDOR: 0x1F00, RENDERER: 0x1F01,
  MAX_VIEWPORT_DIMS: 0x0D3A, SCISSOR_BOX: 0x0C10, VIEWPORT: 0x0BA2, COLOR_CLEAR_VALUE: 0x0C22,
  DEPTH_CLEAR_VALUE: 0x0B73, STENCIL_CLEAR_VALUE: 0x0B91, ALIASED_LINE_WIDTH_RANGE: 0x846E,
  ALIASED_POINT_SIZE_RANGE: 0x846D, UNPACK_ALIGNMENT: 0x0CF5, PACK_ALIGNMENT: 0x0D05,
  ACTIVE_UNIFORMS: 0x8B86, ACTIVE_ATTRIBUTES: 0x8B89, ACTIVE_UNIFORM_BLOCKS: 0x8A36,
  MAX_TEXTURE_MAX_ANISOTROPY_EXT: 0x84FF, COMPILE_STATUS: 0x8B81,
};
function param(p) {
  switch (p) {
    case C.VERSION: return 'WebGL 2.0 (harness)';
    case C.SHADING_LANGUAGE_VERSION: return 'WebGL GLSL ES 3.00 (harness)';
    case C.VENDOR: case C.RENDERER: return 'HarnessGL';
    case C.MAX_VIEWPORT_DIMS: return new Int32Array([16384, 16384]);
    case C.SCISSOR_BOX: case C.VIEWPORT: return new Int32Array([0, 0, 1280, 720]);
    case C.COLOR_CLEAR_VALUE: return new Float32Array([0, 0, 0, 1]);
    case C.DEPTH_CLEAR_VALUE: return 1;
    case C.STENCIL_CLEAR_VALUE: return 0;
    case C.ALIASED_LINE_WIDTH_RANGE: case C.ALIASED_POINT_SIZE_RANGE: return new Float32Array([1, 255]);
    case C.UNPACK_ALIGNMENT: case C.PACK_ALIGNMENT: return 4;
    case C.ACTIVE_UNIFORMS: case C.ACTIVE_ATTRIBUTES: case C.ACTIVE_UNIFORM_BLOCKS: return 0;
    default: return 4096;
  }
}
function criarGL(canvas) {
  const alvo = {
    canvas, drawingBufferWidth: 1280, drawingBufferHeight: 720,
    getParameter: param,
    getShaderPrecisionFormat: () => ({rangeMin: 127, rangeMax: 127, precision: 23}),
    getShaderParameter: () => true,
    getProgramParameter: (pr, p) => (p === C.ACTIVE_UNIFORMS || p === C.ACTIVE_ATTRIBUTES || p === C.ACTIVE_UNIFORM_BLOCKS) ? 0 : true,
    getShaderInfoLog: () => '', getProgramInfoLog: () => '', getError: () => 0,
    getExtension: n => /anisotropic/.test(n) ? {MAX_TEXTURE_MAX_ANISOTROPY_EXT: C.MAX_TEXTURE_MAX_ANISOTROPY_EXT} : null,
    getSupportedExtensions: () => ['EXT_texture_filter_anisotropic'],
    getUniformLocation: () => ({}), getAttribLocation: () => 0,
    createShader: () => ({}), createProgram: () => ({}), createBuffer: () => ({}),
    createTexture: () => ({}), createFramebuffer: () => ({}), createRenderbuffer: () => ({}),
    createVertexArray: () => ({}), createQuery: () => ({}), createSampler: () => ({}),
    createProgramPipeline: () => ({}), createTransformFeedback: () => ({}),
    checkFramebufferStatus: () => 0x8CD5, isContextLost: () => false,
    getContextAttributes: () => ({alpha: true, antialias: true, depth: true, stencil: false, powerPreference: 'high-performance'}),
  };
  return new Proxy(alvo, {
    get(t, k) {
      if (k in t) return t[k];
      if (k in C) return C[k];
      if (typeof k === 'string' && /^[A-Z0-9_]+$/.test(k)) return 0;
      return () => undefined;
    },
    has: () => true,
  });
}
/* contexto 2D falso, com o mínimo que os geradores de textura usam */
function criar2D(canvas) {
  return new Proxy({}, {
    get(o, k) {
      if (k === 'canvas') return canvas;
      if (k === 'createImageData' || k === 'getImageData') return (w, h) => ({data: new Uint8ClampedArray(Math.max(4, (w | 0) * (h | 0) * 4)), width: w, height: h});
      if (k === 'createLinearGradient' || k === 'createRadialGradient' || k === 'createPattern') return () => ({addColorStop() {}});
      if (k === 'measureText') return () => ({width: 10});
      return () => undefined;
    },
    set: () => true,
  });
}
module.exports = {criarGL, criar2D, C};
