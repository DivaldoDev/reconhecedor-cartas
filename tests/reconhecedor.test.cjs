const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { setImmediate } = require('node:timers/promises');
const { test } = require('node:test');
const { runInNewContext } = require('node:vm');

const htmlPath = process.env.RECONHECEDOR_HTML ?? `${__dirname}/../index.html`;
const html = readFileSync(htmlPath, 'utf8');
const script = html.match(/<script>([\s\S]*?)<\/script>/)[1];
const labels = ['Espadas', 'Copas', 'Ouros', 'Paus', 'Fundo'];
const modelo = {
  getClassLabels: () => labels,
  getTotalClasses: () => labels.length,
  async predict() {
    return labels.map((className, indice) => ({
      className,
      probability: [0.04, 0.84, 0.04, 0.04, 0.04][indice],
    }));
  },
};

function abrirPagina({ modeloInicial = Promise.resolve(modelo), falharCamera = false } = {}) {
  const elementos = new Map();
  for (const [, id] of html.matchAll(/\bid="([^"]+)"/g)) {
    elementos.set(id, { textContent: '', innerHTML: '', value: '', checked: false });
  }
  const obter = id => elementos.get(id);
  const carregamentos = [];
  const arquivosCarregados = [];
  const quadros = [];
  const camera = obter('camera');
  camera.prepend = canvas => { camera.canvas = canvas; };
  obter('limite').value = html.match(/id="limite"[^>]*\bvalue="([^"]+)"/)[1];
  obter('toast').hidden = true;

  let webcam;
  runInNewContext(script, {
    document: { getElementById: obter },
    navigator: {
      onLine: true,
      mediaDevices: { enumerateDevices: async () => [{ kind: 'videoinput' }] },
      permissions: { query: async () => ({ state: 'denied' }) },
    },
    console: { error() {} },
    tf: {},
    tmImage: {
      load(...urls) {
        carregamentos.push(urls);
        if (carregamentos.length === 1) return modeloInicial;
        return Promise.reject(new Error('Modelo remoto indisponível'));
      },
      async loadFromFiles(...arquivos) {
        arquivosCarregados.push(arquivos);
        return { ...modelo, getClassLabels: () => ['Coringa'], getTotalClasses: () => 1 };
      },
      Webcam: class {
        constructor(largura, altura, espelhar) {
          this.dimensoes = [largura, altura];
          this.espelhar = espelhar;
          this.canvas = { remove() { delete camera.canvas; } };
          webcam = this;
        }
        async setup({ facingMode }) {
          this.cameraSelecionada = facingMode;
          if (falharCamera) throw new Error('Permissão negada');
        }
        async play() { this.ativa = true; }
        stop() { this.ativa = false; }
        update() {}
      },
    },
    requestAnimationFrame: callback => quadros.push(callback),
    setTimeout: () => 1,
    clearTimeout() {},
  }, { filename: htmlPath });

  return { obter, carregamentos, arquivosCarregados, quadros, webcam: () => webcam };
}

test('carrega o modelo local e exibe os quatro naipes com zero de confiança', async () => {
  const { obter, carregamentos } = abrirPagina();
  await setImmediate();

  assert.deepEqual(carregamentos, [['./model/model.json', './model/metadata.json']]);
  assert.match(obter('status').textContent, /Total de classes: 5/);
  for (const naipe of labels.slice(0, 4)) {
    assert.ok(obter('top').innerHTML.includes(`${naipe}<br>0%`));
  }
});

test('aguarda o modelo antes de abrir a câmera', async () => {
  const { obter, webcam } = abrirPagina({ modeloInicial: new Promise(() => {}) });
  await obter('btnCam').onclick();

  assert.equal(webcam(), undefined);
  assert.equal(obter('toast').hidden, false);
  assert.match(obter('toastTitulo').textContent, /carregando/i);
});

test('completa o link e mantém o modelo em uso se o carregamento remoto falhar', async () => {
  const { obter, carregamentos } = abrirPagina();
  await setImmediate();
  obter('url').value = ' https://example.test/cartas ';
  obter('btnUrl').onclick();
  await setImmediate();

  assert.deepEqual(carregamentos[1], [
    'https://example.test/cartas/model.json',
    'https://example.test/cartas/metadata.json',
  ]);
  assert.match(obter('status').textContent, /modelo anterior continua em uso/i);
  assert.equal(obter('toast').hidden, false);
  obter('toastFechar').onclick();
  assert.equal(obter('toast').hidden, true);
});

test('rejeita uma seleção incompleta e aceita os três arquivos do modelo', async () => {
  const { obter, arquivosCarregados } = abrirPagina();
  await setImmediate();
  const entrada = obter('arquivos');
  const arquivos = ['model.json', 'weights.bin', 'metadata.json'].map(name => ({ name }));
  entrada.files = arquivos.slice(0, 2);
  entrada.value = 'seleção incompleta';
  entrada.onchange({ target: entrada });
  assert.equal(entrada.value, '');
  assert.equal(arquivosCarregados.length, 0);
  assert.equal(obter('toast').hidden, false);

  entrada.files = arquivos;
  entrada.onchange({ target: entrada });
  await setImmediate();
  assert.deepEqual(arquivosCarregados, [arquivos]);
  assert.equal(obter('toast').hidden, true);
  assert.match(obter('top').innerHTML, /Coringa/);
});

test('inicia a webcam, aplica o limite de confiança e desliga a captura', async () => {
  const { obter, quadros, webcam } = abrirPagina();
  await setImmediate();
  obter('espelhar').checked = true;
  await obter('btnCam').onclick();

  assert.equal(webcam().ativa, true);
  assert.equal(webcam().espelhar, true);
  assert.equal(webcam().cameraSelecionada, 'environment');
  assert.equal(obter('camera').canvas, webcam().canvas);
  await quadros.shift()();
  assert.equal(obter('resultado').textContent, 'Copas (84%)');

  obter('limite').value = '90';
  obter('limite').oninput();
  await quadros.shift()();
  assert.equal(obter('limiteTxt').textContent, '90');
  assert.match(obter('resultado').textContent, /carta não identificada/i);

  await obter('btnCam').onclick();
  assert.equal(webcam().ativa, false);
  assert.equal(obter('camera').canvas, undefined);
  await quadros.shift()();
  assert.equal(quadros.length, 0);
});

test('explica a permissão bloqueada quando a câmera falha', async () => {
  const { obter, quadros } = abrirPagina({ falharCamera: true });
  await setImmediate();
  await obter('btnCam').onclick();

  assert.equal(obter('toast').hidden, false);
  assert.match(obter('toastTitulo').textContent, /câmera.*bloqueada/i);
  assert.equal(obter('camera').canvas, undefined);
  assert.equal(quadros.length, 0);
});
