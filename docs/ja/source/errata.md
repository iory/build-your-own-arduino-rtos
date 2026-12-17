# 正誤表

誤りを見つけた場合は
[GitHub Issues](https://github.com/iory/build-your-own-arduino-rtos/issues)
から報告をお願いします。

| ページ | 誤 | 正 | 反映刷 |
|---|---|---|---|
| p.235 | `hardware_pwm.h` の冒頭に `#include <Arduino.h>` が 2 行ある | 1 行だけでよい（コメントの付いていない 1 行目が不要） | 未定 |
| p.241 | `raw_adc.h` の冒頭に `#include <Arduino.h>` が 2 行ある | 1 行だけでよい（コメントの付いていない 1 行目が不要） | 未定 |

どちらも、書籍のとおりに 2 行書いても正しく動きます。理由は下の
「[`#include <Arduino.h>` の重複](arduino-h-twice)」を参照してください。

## お知らせ: サンプルコードの URL（p.33）

発売直後（2026年9月18日〜19日）、p.33 に載っている
`https://github.com/iory/learning-os-from-arduino` が公開されておらず、
`git clone` が失敗していました（[#20](https://github.com/iory/build-your-own-arduino-rtos/issues/20)）。
ご迷惑をおかけしました。

現在は公開済みで、書籍の手順のまま使えます。

```bash
git clone https://github.com/iory/learning-os-from-arduino.git
cd learning-os-from-arduino/docs/os-on-arduino/code
```

書籍に出てくる `docs/os-on-arduino/code/...` のパスも、そのまま通ります。

## お知らせ: サンプルコードの更新

2026年11月13日、第5章の `05_shell/src/os_kernel.cpp` にある `os_get_stack_used()` から、
計算するだけで使っていなかった変数 `base` の 1 行を削除しました
（[#72](https://github.com/iory/build-your-own-arduino-rtos/issues/72)）。
関数の戻り値と動作は変わりません。書籍の本文に変更はなく、
すでに `git clone` したコードもそのまま使えます。

(arduino-h-twice)=
### `#include <Arduino.h>` の重複（p.235、p.241）

2026年12月17日、第12章の `12_hardware/include/hardware_pwm.h` と
`12_hardware/include/raw_adc.h` で 2 行続けて書いていた `#include <Arduino.h>` を、
1 行にしました
（[#93](https://github.com/iory/build-your-own-arduino-rtos/issues/93)）。
書籍の p.235 と p.241 のコードにも同じ重複があります。

**重複したままでも、ビルドも動作も変わりません。** 書籍のとおりに写したコードや、
すでに `git clone` したコードは、そのまま使えます。

同じヘッダを 2 回インクルードしても問題が起きないのは、`Arduino.h` が
**インクルードガード**で囲まれているからです。UNO R4 用の `Arduino.h` は、
次の形をしています。

```cpp
#ifndef __ARDUINO__H__
#define __ARDUINO__H__

// …… Arduino.h の中身 ……

#endif //__ARDUINO__H__
```

1 回目の `#include` では `__ARDUINO__H__` がまだ定義されていないので、`#ifndef` が
成り立ち、中身が読み込まれます。このとき `#define` で `__ARDUINO__H__` が定義されます。
2 回目の `#include` では `__ARDUINO__H__` が定義済みなので `#ifndef` が成り立たず、
`#endif` までがまるごと読み飛ばされます。つまり、2 行目の `#include <Arduino.h>` は
何もしない行になります。

本書のヘッダも同じ書き方をしています。`hardware_pwm.h` の先頭にある
`#ifndef HARDWARE_PWM_H` と `#define HARDWARE_PWM_H`、末尾の `#endif` が
インクルードガードです。

インクルードガードについて詳しくは、次のページが参考になります。

- [複数ファイルによるプログラム — Programming Place Plus C言語編 第24章](https://programming-place.net/ppp/contents/c/024.html)
  （「インクルードガード」の節。入門向けの解説）
- [PRE06-C. ヘッダファイルはインクルードガードで囲む — JPCERT/CC CERT C コーディングスタンダード](https://www.jpcert.or.jp/sc-rules/c-pre06-c.html)
  （なぜ必要かを、コーディング規約として説明している）
- [Once-Only Headers — The C Preprocessor（GCC のマニュアル、英語）](https://gcc.gnu.org/onlinedocs/cpp/Once-Only-Headers.html)
  （本書のビルドに使う GCC が、この形のヘッダをどう扱うか）

## お知らせ: UNO R4 Minima でもある程度試せます

本書は UNO R4 **WiFi** を前提にしていますが、LED マトリクスと Wi-Fi の無い
UNO R4 **Minima** でも、自作 OS の本体（第1〜12章と発展編）はそのまま動くことを
実機で確かめました（2026年12月16日）。`platformio.ini` の `board` を
`uno_r4_minima` に書き換えるだけです。動かないのは LED マトリクスの表示と、
第13章の Wi-Fi 版・IMU 版です。第7章のマトリクスの代わりに、端末へ `htop` 風の
画面を出す `07_serial_top` も用意しました。

章ごとの対応表と注意点は {doc}`getting-started/minima` にまとめています。
