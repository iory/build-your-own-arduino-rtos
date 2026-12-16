# 準備するもの

## 必須

:::{sidebar} 余談: Arduino という名前
:class: yodan

Arduino は、マイコンを載せた基板と、それに手軽に書き込むための開発環境を
ひとまとめにしたものです。2005 年、イタリアのイヴレーアにあったデザインの学校
（Interaction Design Institute Ivrea）で、学生向けの安い基板として生まれました。
当時学生が使えたのは、1 枚 50 ドルほどする BASIC Stamp くらいだったそうです。

名前は、創設メンバーが通っていたイヴレーアのバー「Bar di Re Arduino」
（アルドゥイーノ王のバー）から来ています。そのアルドゥイーノ王は、1002 年に
イタリア王になった実在の人物です。僕たちは、バーの名前の、そのまた元になった
王様の名前の基板で OS を作っていることになります。

出典: Wikipedia
[「Arduino」](https://ja.wikipedia.org/wiki/Arduino)・
[Arduin of Ivrea](https://en.wikipedia.org/wiki/Arduin_of_Ivrea)
:::

| 品目 | 数量 | 備考 |
|---|---|---|
| Arduino UNO R4 **WiFi** | 1 | Minima ではなく WiFi 版（LED マトリクス搭載） |
| USB-C ケーブル | 1 | データ通信対応のもの |
| PC | 1 | Windows / macOS / Linux いずれも可 |

```{warning}
UNO R4 には **Minima** と **WiFi** の 2 種類があります。本書で使うのは
LED マトリクスを搭載した **WiFi 版**です。購入時にご注意ください。
すでに Minima をお持ちなら、どこまで試せるかを {doc}`minima` にまとめています。
```

```{figure} ../_static/uno_r4_minima_vs_wifi.png
:name: fig-materials-minima-vs-wifi
:width: 90%

左が Minima、右が WiFi 版。WiFi 版には 12×8 の LED マトリクス（右下）と、Wi-Fi 用の
ESP32-S3 モジュール（左の大きな四角）があります。
出典: Arduino, docs.arduino.cc の製品画像
（[UNO R4 Minima](https://github.com/arduino/docs-content/blob/dab66ecbd6ad52cd742da6c19c5b6330a7f2caae/content/hardware/uno/boards/uno-r4-minima/image.svg) / [UNO R4 WiFi](https://github.com/arduino/docs-content/blob/dab66ecbd6ad52cd742da6c19c5b6330a7f2caae/content/hardware/uno/boards/uno-r4-wifi/image.svg)）を並べて名前を付けたもの。
[CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)
```

実物で見分けるなら、基板の白い文字（「UNO R4 **WIFI**」か「UNO R4 **MINIMA**」か）と、
LED マトリクスの有無を見ます。

::::{grid} 1 2 2 2
:gutter: 2

:::{grid-item}

```{figure} ../_static/uno_r4_minima.jpg
:name: fig-materials-uno-r4-minima
:alt: UNO R4 Minima の実物。LED マトリクスも ESP32-S3 も無く、中央にマイコンだけが載っている

**UNO R4 Minima**。LED マトリクスも ESP32-S3 も無く、真ん中のマイコン（RA4M1）が
目立ちます。マイコンは WiFi 版と同じです
```

:::

:::{grid-item}

```{figure} ../_static/uno_r4_wifi_os.jpg
:name: fig-materials-uno-r4-wifi
:alt: UNO R4 WiFi の実物。基板の右下の LED マトリクスに「OS」と表示している

**UNO R4 WiFi**（本書で使う方）。右下の 12×8 の LED マトリクスと、左の大きな
金属の四角（ESP32-S3）が目印です（写真は LED マトリクスに「OS」と表示したところ）
```

:::

::::

### Arduino UNO R4 WiFi の購入先

:::{sidebar} 余談: UNO って？
:class: yodan

UNO はイタリア語で「1」です。ハードウェアとソフトウェアを大きく作り直した
節目に付けられた名前だそうです。R4 は 2023 年に出た版で、それまでの R1〜R3 の
8 ビット AVR（ATmega328P）から、この本の OS が動く Arm Cortex-M4 のマイコン
（ルネサス RA4M1）に変わりました。

出典: Wikipedia
[Arduino Uno](https://en.wikipedia.org/wiki/Arduino_Uno)
:::

型番は **ABX00087** です。価格は税込で、2026 年 9 月 14 日時点のものです。

| 購入先 | 価格 | 備考 |
|---|---|---|
| [秋月電子通商](https://akizukidenshi.com/catalog/g/g118246/) | ¥4,850 | |
| [DigiKey](https://www.digikey.jp/ja/products/detail/arduino/ABX00087/20371539) | ¥5,033 | |
| [共立エレショップ](https://eleshop.jp/shop/g/gNBA313/) | ¥5,060 | |
| [RS コンポーネンツ](https://jp.rs-online.com/web/p/arduino/2662937) | ¥5,173 | |
| [マルツ](https://www.marutsu.co.jp/pc/i/2773981/) | ¥5,322 | |
| [千石電商](https://www.sengoku.co.jp/mod/sgk_cart/detail.php?code=EEHD-6864) | ¥5,400 | 秋葉原・大阪の店頭にもあり |
| [スイッチサイエンス](https://www.switch-science.com/products/9090) | ¥5,500 | |
| [Amazon](https://www.amazon.co.jp/dp/B0C8V88Z9D) | ¥5,639 | 出品者によって価格が変わる |
| [Arduino 公式ストア](https://store.arduino.cc/products/uno-r4-wifi) | €30.50 | 海外のストア |

Amazon などには、形の似た**互換ボード**も並んでいます。本書のサンプルコードは
Arduino 純正の UNO R4 WiFi で動作確認しているので、ブランドが Arduino で
型番が ABX00087 のものを選んでください。

## ボードのピン配置

配線する章（第9章・第12章のサーボと可変抵抗、第13章のサーボドライバーボード）で
ピンの位置を確かめるときに使ってください。基板の **L LED** は `LED_BUILTIN`
（D13 / P102）、シリアルの `D0/RX`・`D1/TX` は P301・P302 です。

```{figure} ../_static/uno_r4_wifi_pinout.png
:name: fig-uno-r4-wifi-pinout
:width: 100%

Arduino UNO R4 WiFi のピン配置図。
出典: Arduino,
[ABX00087 Full Pinout](https://docs.arduino.cc/resources/pinouts/ABX00087-full-pinout.pdf)
（1 ページ目から凡例を除いて切り抜き）。
[CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)
```

## ボードのブロック図

USB-C はアナログスイッチを通って RA4M1 と ESP32-S3 のどちらかにつながり、
LED マトリクスは RA4M1 のピン 11 本に直接つながっています。

```{figure} ../_static/uno_r4_wifi_block_diagram.png
:name: fig-uno-r4-wifi-block-diagram
:width: 100%

Arduino UNO R4 WiFi のブロック図。
出典: Arduino,
[ABX00087 Datasheet](https://docs.arduino.cc/resources/datasheets/ABX00087-datasheet.pdf)
「3 Block Diagram」。
[CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)
```

## 第13章（四脚ロボット）で追加で使うもの

部品表と組み立ては [四脚ロボットの組み立て](../hardware/index.md) を
参照してください。第12章までは本体とケーブルだけで進められます。
