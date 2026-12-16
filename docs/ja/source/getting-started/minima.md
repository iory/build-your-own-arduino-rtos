(minima)=

# UNO R4 Minima で読む（WiFi 版との対応表）

本書は UNO R4 **WiFi** を前提に書いています。でも、自作 OS の本体が使うのは
マイコン（Renesas RA4M1）だけなので、同じマイコンを載せた UNO R4 **Minima** でも
大部分を試せます。このページは、Minima の実機に全章を書き込んで確かめた結果です
（2026 年 12 月、Arduino コア 1.6.0 / PlatformIO renesas-ra 1.9.0）。

```{figure} ../_static/uno_r4_minima.jpg
:name: fig-minima-board
:width: 60%
:alt: UNO R4 Minima の実物。基板に「UNO R4 MINIMA」と書かれ、LED マトリクスは無い

UNO R4 Minima。基板に「UNO R4 MINIMA」と書いてあり、LED マトリクスはありません。
WiFi 版の写真との見比べは {ref}`準備するもの <fig-materials-uno-r4-wifi>` にあります
```

## まとめ

- **第1〜12章と発展編（adv1〜4）は、Minima でもそのまま動きます。** コンテキスト
  スイッチ、プリエンプティブなスケジューラ、シェル、フォルトからの回復、FreeRTOS、
  TinyPython まで、本文と同じ出力になりました。
- **見えないのは LED マトリクスだけです。** Minima にはマトリクスが無いので、
  第7章の表示は光りません。代わりに端末へ `htop` 風の画面を出す
  {ref}`07_serial_top <ch07-serial-top>` を使えます。
- **第13章の WiFi 版と IMU 版は Minima では動きません。** Wi-Fi のモジュールと
  Qwiic コネクタが無いためです。USB で指令を送る版はビルドできます。

## Minima 向けに書き込む

各章の `platformio.ini` の `board` を書き換えます。env の名前（`uno_r4_wifi`）は
そのままで構いません。

```ini
[env:uno_r4_wifi]
platform = renesas-ra
board = uno_r4_minima        ; ← uno_r4_wifi から書き換える
framework = arduino
```

`build_flags` の `-D ARDUINO_UNOR4_WIFI` は残しても害はありません（サンプルコードに
このマクロで分岐している所はありません）。Arduino IDE なら、ボードに
「Arduino UNO R4 Minima」を選ぶだけです。

## 章ごとの対応表

| 章 | UNO R4 WiFi | UNO R4 Minima | Minima で確かめたこと |
|---|:-:|:-:|---|
| 第1章 ブート | ✅ | ✅ | `bss_var` が 0、`data_var` が 12345、VTOR が RAM（0x20007F00） |
| 第2章 ベアメタル | ✅ | ✅ | 時刻を見てタスクを順に呼ぶループが回り続ける |
| 第3章 コンテキストスイッチ | ✅ | ✅ | Task1〜3 が順に yield し続ける |
| 第4章 スケジューラ | ✅ | ✅ | Heavy がいても 1 秒ごとの表示が遅れない |
| 第5章 シェル | ✅ | ✅ | `help` / `ps` / `info` |
| 第6章 メモリ保護 | ✅ | ✅ | ゼロ除算・不正アドレスとも、落ちたタスクだけ終わり、USB も含めて他は動き続ける |
| 第7章 LED マトリクス | ✅ | △ | OS とシェルは動く。マトリクスが無いので表示は見えない → `07_serial_top` |
| 第8章 インタプリタ | ✅ | ✅ | シェルとスクリプト。サーボはコアの `Servo` を使うのでピンの違いを吸収する |
| 第9章 統合 | ✅ | ✅ | `ps` / `kill` / `info` |
| 第10章 FreeRTOS | ✅ | ✅ | `10_freertos`、`10_freertos_real` の integrated / semaphore / queue |
| 第11章 TinyPython | ✅ | △ | 式・`for`・`millis()` は動く。`matrix.*` は表示されない |
| 第12章 ハードウェア PWM / ADC | ✅ | ✅ | ADC を読んでサーボ角を計算するところまで。D9 はどちらの基板も同じポート（P303） |
| 発展編 adv1〜4 | ✅ | ✅ | 哲学者の食事、SVC、ヒープ、データフラッシュ上の LittleFS |
| 第13章 四脚（USB 版） | ✅ | △ | ビルドは通る。サーボをつないだ実機では確かめていない |
| 第13章 四脚（WiFi / UDP 版） | ✅ | ❌ | Wi-Fi のモジュール（ESP32-S3）が無い |
| 第13章 四脚（IMU 版） | ✅ | ❌ | Qwiic コネクタ（`Wire1`）が無く、ビルドできない |

✅ = 動く、△ = 一部だけ、❌ = 動かない。WiFi の列は本書が対象にしているボードです。

## 基板の違い

| | UNO R4 WiFi | UNO R4 Minima |
|---|---|---|
| マイコン | RA4M1（Flash 256 KB / SRAM 32 KB） | 同じ |
| 12×8 LED マトリクス | あり | なし |
| Wi-Fi / Bluetooth | ESP32-S3 | なし |
| Qwiic コネクタ（`Wire1`） | あり | なし |
| `Serial` の経路 | RA4M1 の UART → ESP32-S3 → USB | RA4M1 に内蔵の USB |
| L の LED（`LED_BUILTIN` = D13） | P102 | P111 |

`LED_BUILTIN` や `Servo` のようにピン番号（D0〜D13）で書いたコードは、どちらの
基板でも同じように動きます。ピン番号とマイコンのポートの対応は基板ごとに違い、
たとえば D5 は WiFi では P107、Minima では P102 です
（[WiFi の対応表](https://github.com/arduino/ArduinoCore-renesas/blob/1.6.0/variants/UNOWIFIR4/variant.cpp#L28-L41)、
[Minima の対応表](https://github.com/arduino/ArduinoCore-renesas/blob/1.6.0/variants/MINIMA/variant.cpp#L28-L41)）。
第12章の `hardware_pwm.h` のピンと GPT チャネルの表は WiFi のポートを前提に
しているので、本文で使う D9（両方とも P303）以外のピンは、Minima では
意図どおりに出るとは限りません（確かめていません）。

### `Serial` が USB に直結している

いちばん大きな違いは `Serial` の経路です。Arduino のコアは UNO R4 WiFi に
`-DNO_USB` を付けていて（[boards.txt](https://github.com/arduino/ArduinoCore-renesas/blob/1.6.0/boards.txt#L122)）、
`Serial` はハードウェア UART になり、ESP32-S3 が USB に変換します。Minima では
`Serial` は RA4M1 自身の USB です
（[Arduino.h](https://github.com/arduino/ArduinoCore-renesas/blob/1.6.0/cores/arduino/Arduino.h#L105-L114)）。

USB の処理はマイコンの USB 割り込みの中で動くので、本書のカーネルが SysTick と
PendSV を乗っ取っても、第6章でタスクをフォルトさせても、USB は止まりません
でした。シリアルを開くまで `setup()` の `while (!Serial)` で待つのは、
どちらの基板でも同じです。

## 書き込みがうまくいかないとき（Minima）

Minima は、書き込みのときに USB 経由でマイコンをリセットし、ブートローダに
切り替えます。本書の OS を動かしたまま書き込むと、次のエラーで失敗することが
ありました。

```text
dfu-util: Lost device after RESET?
*** [upload] Error 74
```

そのときは、基板のリセットボタンを素早く 2 回押してブートローダに入れてから、
もう一度書き込みます。オレンジの LED がゆっくり明滅していればブートローダです
（[Arduino ヘルプセンター: dfu-util errors when uploading (exit status 74)](https://support.arduino.cc/hc/en-us/articles/11011849739804-dfu-util-errors-when-uploading-exit-status-74)）。

```{note}
原因はたぶんこうです（確かめきってはいません）。コアは書き込み要求を受けると、
ウォッチドッグタイマでリセットをかけます。このタイマはマイコンがスリープしている
間は止まる設定になっていて
（[SerialUSB.cpp](https://github.com/arduino/ArduinoCore-renesas/blob/1.6.0/cores/arduino/usb/SerialUSB.cpp#L162-L186)）、
本書の idle タスクは `__WFI()` でほとんど眠っています。そのためリセットまでに
時間がかかり、書き込みツールが待ちきれずに諦めることがあります。実際、失敗した
あと少しすると、基板はブートローダに入っていました。
```

## シミュレータとの関係

{doc}`ブラウザ版・PC 版のシミュレータ <simulator>` は UNO R4 WiFi 向けのビルドを動かします。
Minima 向けにビルドした ELF は `Serial` が USB を使うので、シミュレータでは
シリアルが出ません。シミュレータで試すときは、`board` を書き換えずにビルドします。
