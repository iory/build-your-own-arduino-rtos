// 仮想 UNO R4 WiFi（ブラウザ版）
//
// qemu-arduino-uno-r4 の WebAssembly ビルドを、このページの中で動かす。
// code/sim/board.py がやっていること（エミュレータの起動、LED の読み出し、
// シリアルの中継）を、サーバなしでブラウザだけで行う。
//
// QEMU とは wasm のヒープ（SharedArrayBuffer）を通して話す。起動すると
// QEMU が Module.unor4Attach() を呼び、SRAM・ポートの出力ラッチ・シリアルの
// リングの場所を教えてくれる（パッチ 0006 の「WebAssembly host interface」）。

// 実機と同じ RA4M1 のレジスタ／シンボル（code/sim/board.py と同じ値）
const FRAMEBUFFER_SYMBOL = '_ZL11framebuffer';   // Arduino_LED_Matrix の static framebuffer
const FRAMEBUFFER_BYTES = 12;                    // 96 LED = 12 バイト
const LED_D13_PORT = 1;                          // D13 = P102
const LED_D13_BIT = 1 << 2;

const POLL_MS = 16;                  // LED とシリアルを読む間隔
// QEMU が unor4Attach を呼ぶまでの待ち時間。これを過ぎたら、ホスト側の口を
// 持たない（パッチ 0006 より前の）QEMU だと判断して止める
const ATTACH_TIMEOUT_MS = 30000;
const CONSOLE_KEEP = 30000;          // シリアル画面に残す文字数
const CONSOLE_TRIM_AT = 40000;

// 章の一覧。dir は code/ の下のディレクトリ名、ELF は chapters/<dir>.elf に置く。
// note は、ブラウザ版では本文どおりに見えない章に出す注意（全章を
// verify_chapters.py の期待値で確かめた結果による）
const CHAPTERS = [
  { dir: '00_intro', title: '準備: 開発環境の確認' },
  { dir: '01_boot', title: '第1章: ブートシーケンス' },
  { dir: '02_baremetal', title: '第2章: ベアメタルからの出発' },
  { dir: '03_context_switch', title: '第3章: コンテキストスイッチの実装' },
  { dir: '04_scheduler', title: '第4章: プリエンプティブスケジューラ',
    note: 'ブラウザ版の QEMU は命令をインタプリタで実行するため、実機の約 1/10 の速さしか出ません。この章の Heavy タスク（重い計算）はブラウザではほとんど進まず、'
          + '「Heavy task completed」が出ません。プリエンプションの様子は PC のシミュレータか実機で確かめてください。' },
  { dir: '05_shell', title: '第5章: 対話型シェル' },
  { dir: '06_memory_protection', title: '第6章: メモリ保護' },
  { dir: '07_led_matrix', title: '第7章: LEDマトリクス可視化' },
  { dir: '07_led_matrix_v2', title: '第7章 改良版: htop 風の表示と top（書籍未掲載）' },
  { dir: '07_serial_top', title: '第7章 シリアル版: 端末に htop 風の画面（書籍未掲載、Minima 向け）',
    note: 'ブラウザ版の QEMU は命令をインタプリタで実行するため、実機の約 1/10 の速さしか出ません。画面の描き直しは 0.5 秒ごとではなく数秒ごとになり、'
          + '画面を描く Shell の CPU% が 3 割ほどに見えます（実機ではほぼ 0%）。色も出ません。数字は PC のシミュレータか実機で確かめてください。' },
  { dir: '08_interpreter', title: '第8章: 簡易インタプリタ' },
  { dir: '09_integration', title: '第9章: 統合とロボット制御',
    note: 'ブラウザ版の QEMU は命令をインタプリタで実行するため、実機の約 1/10 の速さしか出ません。この章の ps が出す CPU% は、合計が 100% を少し超えることがあります。'
          + 'CPU 使用率の数字は PC のシミュレータか実機で確かめてください。' },
  { dir: '10_freertos', title: '第10章: FreeRTOSで同じことをやってみる' },
  { dir: '11_tiny_python', title: '第11章: TinyPython' },
  { dir: 'adv1_sync', title: '応用編 第1章: ロックと同期' },
  { dir: 'adv2_syscall', title: '応用編 第2章: ユーザー／カーネルモードと SVC' },
  { dir: 'adv3_heap', title: '応用編 第3章: ヒープ自作' },
];
const DEFAULT_CHAPTER = '07_led_matrix_v2';
// 章の代わりに、読者が自分でビルドした ELF を選んで動かす
const CUSTOM = { dir: 'custom', title: '自分でビルドした ELF を動かす…' };

// ELF のヘッダ（ELF32, little endian, 実行形式, ARM）
const ELF_MAGIC = 0x7f454c46;
const ELFCLASS32 = 1;
const ELFDATA2LSB = 1;
const ET_EXEC = 2;
const EM_ARM = 40;
// Serial が USB CDC のビルド（UNO R4 Minima 向けなど）にだけある、USB の起動関数。
// UNO R4 WiFi 向けのビルドは Arduino の boards.txt が -DNO_USB を付けるので含まない
const USB_START_SYMBOL = '_Z10__USBStartv';

const $ = (id) => document.getElementById(id);

// ---- ELF から静的シンボルのアドレスを引く（board.py の find_symbol と同じ） ----
function findSymbol(buf, name) {
  const dv = new DataView(buf.buffer, buf.byteOffset, buf.byteLength);
  if (dv.getUint32(0) !== 0x7f454c46 || buf[4] !== 1) return null;   // ELF32 のみ
  const shoff = dv.getUint32(0x20, true);
  const shentsize = dv.getUint16(0x2e, true);
  const shnum = dv.getUint16(0x30, true);
  const section = (i) => {
    const off = shoff + i * shentsize;
    return {
      type: dv.getUint32(off + 4, true),
      offset: dv.getUint32(off + 0x10, true),
      size: dv.getUint32(off + 0x14, true),
      link: dv.getUint32(off + 0x18, true),
    };
  };
  const SHT_SYMTAB = 2;
  const want = new TextEncoder().encode(name);
  for (let i = 0; i < shnum; i++) {
    const sh = section(i);
    if (sh.type !== SHT_SYMTAB) continue;
    const strtab = section(sh.link).offset;
    for (let off = sh.offset; off < sh.offset + sh.size; off += 16) {
      const nameOff = dv.getUint32(off, true);
      if (nameOff === 0) continue;
      const start = strtab + nameOff;
      let match = buf[start + want.length] === 0;
      for (let k = 0; match && k < want.length; k++) match = buf[start + k] === want[k];
      if (match) return dv.getUint32(off + 4, true);
    }
  }
  return null;
}

// ---- 画面 ----
function setStatus(text, kind = '') {
  const el = $('status');
  el.textContent = text;
  el.dataset.kind = kind;
}

// エスケープシーケンスのうち、画面を描き直す合図だけを解釈し、それ以外
// （色など）は表示せずに捨てる。合図は 3 つ:
//   ESC[2J  画面消去。07_led_matrix_v2 の top が描き直しのたびに出す
//   ESC[H   カーソルを左上へ。07_serial_top は消去せずに、毎回ここから全画面を
//           上書きし（行末を ESC[K で消す）、
//   ESC[J   最後に残りを消す。そこで 1 画面ぶんが揃う
// ブラウザ版は実機の約 1/10 の速さなので、07_serial_top の 1 画面が届くのに数秒
// かかる。ESC[H で消してから描くと、ほとんどの時間が描きかけに見えるので、
// ESC[H から ESC[J までは裏で組み立て、揃ってから差し替える。
// シリアルは細切れに届くので、途中で切れたシーケンスは次の分とつなげて読む。
const CSI_SCREEN = /\x1b\[(2J|H|J)/;
const CSI_ANY = /\x1b\[[0-9;?]*[@-~]/g;
const CSI_PARTIAL = /\x1b(\[[0-9;?]*)?$/;
let consolePending = '';
let consoleFrame = null;   // ESC[H のあと、ESC[J が来るまでの画面（組み立て中）

function appendConsole(text) {
  const el = $('console');
  const atBottom = el.scrollTop + el.clientHeight >= el.scrollHeight - 20;
  text = consolePending + text;
  const partial = text.match(CSI_PARTIAL);
  consolePending = partial ? partial[0] : '';
  if (partial) text = text.slice(0, partial.index);

  // split に捕捉グループがあるので、[文字, 合図, 文字, 合図, ...] の順に並ぶ
  const parts = text.split(new RegExp(CSI_SCREEN, 'g'));
  let shown = el.textContent;
  for (let i = 0; i < parts.length; i++) {
    if (i % 2 === 0) {
      const s = parts[i].replace(CSI_ANY, '');
      if (consoleFrame !== null) consoleFrame += s;
      else shown += s;
    } else if (parts[i] === '2J') {
      consoleFrame = null;
      shown = '';
    } else if (parts[i] === 'H') {
      // 前の画面が ESC[J で閉じられないまま次が始まったら、そこまでを出す
      if (consoleFrame !== null) shown = consoleFrame;
      consoleFrame = '';
    } else if (consoleFrame !== null) {   // ESC[J: 1 画面ぶんが揃った
      shown = consoleFrame;
      consoleFrame = null;
    }
  }
  if (shown.length > CONSOLE_TRIM_AT) shown = shown.slice(-CONSOLE_KEEP);
  if (shown !== el.textContent) el.textContent = shown;
  if (atBottom) el.scrollTop = el.scrollHeight;
}

function showError(message) {
  setStatus('停止', 'error');
  const el = $('error');
  el.textContent = message;
  el.hidden = false;
}

async function placeLeds() {
  const cells = await (await fetch('matrix_cells.json')).json();
  const board = $('board');
  const make = (cls, cell) => {
    const el = document.createElement('div');
    el.className = 'led ' + cls;
    el.style.left = cell.x + '%';
    el.style.top = cell.y + '%';
    board.appendChild(el);
    return el;
  };
  return { pixels: cells.matrix.map((c) => make('px', c)), d13: make('d13', cells.d13) };
}

function selectedChapter() {
  const want = new URLSearchParams(location.search).get('ch') || DEFAULT_CHAPTER;
  if (want === CUSTOM.dir) return CUSTOM;
  return CHAPTERS.find((c) => c.dir === want) || null;
}

// 動かせない ELF なら理由を、動かせるなら null を返す
function elfProblem(buf) {
  if (buf.length < 0x34) return 'ELF ファイルではありません（短すぎます）。';
  const dv = new DataView(buf.buffer, buf.byteOffset, buf.byteLength);
  if (dv.getUint32(0) !== ELF_MAGIC) return 'ELF ファイルではありません。firmware.elf を選んでください（.bin や .hex は使えません）。';
  if (buf[4] !== ELFCLASS32 || buf[5] !== ELFDATA2LSB) return '32 ビット・リトルエンディアンの ELF ではありません。';
  if (dv.getUint16(0x10, true) !== ET_EXEC) return '実行形式の ELF ではありません（.o やライブラリは動かせません）。';
  if (dv.getUint16(0x12, true) !== EM_ARM) return 'ARM 向けの ELF ではありません。UNO R4 向けにビルドしたものを選んでください。';
  return null;
}

function showNote(text) {
  const note = $('chapter-note');
  note.textContent = text;
  note.hidden = false;
}

// ファイルが選ばれる（またはドロップされる）まで待つ
function chooseElf() {
  $('upload').hidden = false;
  const drop = $('drop');
  return new Promise((resolve) => {
    const take = async (file) => {
      if (!file) return;
      const buf = new Uint8Array(await file.arrayBuffer());
      const problem = elfProblem(buf);
      if (problem) {
        $('upload-error').textContent = `${file.name}: ${problem}`;
        $('upload-error').hidden = false;
        return;
      }
      $('upload').hidden = true;
      resolve({ name: file.name, elf: buf });
    };
    $('file').addEventListener('change', (e) => take(e.target.files[0]));
    drop.addEventListener('dragover', (e) => { e.preventDefault(); drop.classList.add('over'); });
    drop.addEventListener('dragleave', () => drop.classList.remove('over'));
    drop.addEventListener('drop', (e) => {
      e.preventDefault();
      drop.classList.remove('over');
      take(e.dataTransfer.files[0]);
    });
  });
}

function fillChapterMenu(current) {
  const sel = $('chapter');
  for (const c of CHAPTERS) {
    const opt = document.createElement('option');
    opt.value = c.dir;
    opt.textContent = c.title;
    opt.selected = current && c.dir === current.dir;
    sel.appendChild(opt);
  }
  const custom = document.createElement('option');
  custom.value = CUSTOM.dir;
  custom.textContent = CUSTOM.title;
  custom.selected = current === CUSTOM;
  sel.appendChild(custom);
  // QEMU は止め直せないので、章を変えるときはページごと読み込み直す
  sel.addEventListener('change', () => {
    const url = new URL(location.href);
    url.searchParams.set('ch', sel.value);
    location.href = url.href;
  });
}

// ---- QEMU とのやり取り ----
function makeLink(info, fbAddr, leds) {
  const heap = info.heap;                     // 呼ぶたびに今の HEAPU8 を返す
  const ringWords = info.rings >>> 2;
  const OUT_HEAD = 0, OUT_TAIL = 1, IN_HEAD = 2, IN_TAIL = 3, OUT_DROPPED = 4;
  const decoder = new TextDecoder('utf-8');
  const encoder = new TextEncoder();
  const words = () => new Int32Array(heap().buffer);
  let dropped = 0;

  function drainSerial() {
    const w = words();
    const head = Atomics.load(w, ringWords + OUT_HEAD) >>> 0;
    let tail = Atomics.load(w, ringWords + OUT_TAIL) >>> 0;
    const n = (head - tail) >>> 0;
    if (n === 0) return;
    // SharedArrayBuffer の上のビューは TextDecoder に渡せないので、普通の配列に写す
    const bytes = new Uint8Array(n);
    const h = heap();
    const base = info.rings + info.outOffset;
    for (let i = 0; i < n; i++, tail++) bytes[i] = h[base + (tail % info.outSize)];
    Atomics.store(w, ringWords + OUT_TAIL, tail | 0);
    appendConsole(decoder.decode(bytes, { stream: true }));

    const lost = Atomics.load(w, ringWords + OUT_DROPPED) >>> 0;
    if (lost !== dropped) {
      dropped = lost;
      $('dropped').textContent = `シリアル出力の取りこぼし: ${lost} バイト`;
      $('dropped').hidden = false;
    }
  }

  function send(text) {
    const bytes = encoder.encode(text);
    const w = words();
    let head = Atomics.load(w, ringWords + IN_HEAD) >>> 0;
    const tail = Atomics.load(w, ringWords + IN_TAIL) >>> 0;
    const room = info.inSize - ((head - tail) >>> 0);
    if (bytes.length > room) {
      appendConsole(`\n[入力が多すぎます: ${bytes.length} バイト中 ${room} バイトしか入りません]\n`);
      return;
    }
    const h = heap();
    const base = info.rings + info.inOffset;
    for (const b of bytes) h[base + (head++ % info.inSize)] = b;
    Atomics.store(w, ringWords + IN_HEAD, head | 0);
  }

  function drawLeds() {
    const h = heap();
    if (fbAddr !== null) {
      const off = info.sram + (fbAddr - info.sramBase);
      for (let p = 0; p < FRAMEBUFFER_BYTES * 8; p++) {
        leds.pixels[p].classList.toggle('on', ((h[off + (p >> 3)] >> (p & 7)) & 1) === 1);
      }
    }
    const podrAddr = info.podr + 2 * LED_D13_PORT;
    const podr = h[podrAddr] | (h[podrAddr + 1] << 8);
    leds.d13.classList.toggle('on', (podr & LED_D13_BIT) !== 0);
  }

  return { drainSerial, drawLeds, send };
}

async function main() {
  const chapter = selectedChapter();
  fillChapterMenu(chapter);
  if (!chapter) {
    showError('その章はブラウザでは動きません。一覧から選んでください。');
    return;
  }
  document.title = `仮想 UNO R4 WiFi — ${chapter.title}`;
  if (chapter.note) showNote(chapter.note);

  if (!self.crossOriginIsolated) {
    // coi-serviceworker が有効になるまでの最初の 1 回は、ここに来てから自動で読み込み直す
    setStatus('準備中…');
    if (!('serviceWorker' in navigator)) {
      showError('このブラウザは Service Worker を使えないため、エミュレータを動かせません'
                + '（SharedArrayBuffer にクロスオリジン分離が必要です）。');
    }
    return;
  }

  const leds = await placeLeds();
  let elf;
  if (chapter === CUSTOM) {
    setStatus('ELF を選んでください');
    const chosen = await chooseElf();
    elf = chosen.elf;
    document.title = `仮想 UNO R4 WiFi — ${chosen.name}`;
    const notes = [];
    if (findSymbol(elf, USB_START_SYMBOL) !== null) {
      notes.push('この ELF は Serial を USB で出すビルド（UNO R4 Minima 向けなど）です。'
                 + 'エミュレータには USB が無いので、シリアルの出力は出ません。'
                 + 'UNO R4 WiFi 向け（board = uno_r4_wifi）にビルドしてください。');
    }
    if (findSymbol(elf, FRAMEBUFFER_SYMBOL) === null) {
      notes.push('この ELF は Arduino_LED_Matrix を使っていないので、LED マトリクスは光りません'
                 + '（L (D13) とシリアルは動きます）。');
    }
    if (notes.length) showNote(notes.join(' '));
  } else {
    setStatus('ファームウェアを読み込み中…');
    const elfRes = await fetch(`chapters/${chapter.dir}.elf`);
    if (!elfRes.ok) {
      showError(`chapters/${chapter.dir}.elf を読み込めませんでした（HTTP ${elfRes.status}）。`);
      return;
    }
    elf = new Uint8Array(await elfRes.arrayBuffer());
  }
  const fbAddr = findSymbol(elf, FRAMEBUFFER_SYMBOL);

  setStatus('QEMU を読み込み中…（初回は約 15 MB）');
  const createModule = (await import('./qemu/qemu-system-arm.js')).default;

  let link = null;
  const form = $('form');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!link) return;
    const input = $('line');
    link.send(input.value + '\n');
    input.value = '';
  });

  const attachTimer = setTimeout(() => {
    if (!link) {
      showError('QEMU がページとつながりませんでした。この QEMU には、ブラウザから'
                + 'シリアルと LED を扱う口（qemu-arduino-uno-r4 のパッチ 0006）が'
                + '入っていない可能性があります。');
    }
  }, ATTACH_TIMEOUT_MS);

  await createModule({
    // -serial none: シリアルは QEMU の中のリング経由（ページが読み書きする）。
    // -icount は付けない。WebAssembly の QEMU は命令をインタプリタで実行するので、
    // shift=4（48 MHz 相当に固定）だと実機の約 1/12 の速さになる。付けなければ
    // タイマと点滅は実時間どおりに進み、重い計算だけが実機より遅くなる。
    arguments: ['-M', 'arduino-uno-r4', '-kernel', '/fw.elf',
                '-display', 'none', '-serial', 'none', '-monitor', 'none'],
    preRun: [(m) => { m.FS.writeFile('/fw.elf', elf); }],
    print: (line) => console.log('[qemu]', line),
    printErr: (line) => {
      if (!line.includes('unsupported syscall')) console.warn('[qemu]', line);
    },
    unor4Attach: (info) => {
      clearTimeout(attachTimer);
      link = makeLink(info, fbAddr, leds);
      setInterval(() => { link.drainSerial(); link.drawLeds(); }, POLL_MS);
      setStatus('動作中', 'ok');
      $('line').disabled = false;
      $('send').disabled = false;
    },
    onAbort: (what) => showError(`QEMU が止まりました: ${what}`),
  });
}

main().catch((err) => {
  console.error(err);
  showError(`起動できませんでした: ${err.message || err}`);
});
