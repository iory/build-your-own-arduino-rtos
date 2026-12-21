---
og:description: "Support site for the Japanese book on building a preemptive real-time OS from scratch on the Arduino UNO R4 WiFi: setup, per-chapter sample code, assembly of the JEFY quadruped, and errata."
---

# Build Your Own Arduino RTOS — Book Support

Support site for the (Japanese) book on building a preemptive
real-time OS from scratch on the **Arduino UNO R4 WiFi**.

```{raw} html
<video src="_static/promo.mp4" poster="_static/og_image.png" controls muted playsinline loop preload="metadata"
       style="width:100%; border-radius:8px;"
       aria-label="Book trailer: from booting your own OS to the JEFY quadruped walking"></video>
```

```{note}
The book is written in Japanese; this English version of the support
site currently covers setup and per-chapter build instructions.
Full translations are in progress.
```

## Try It First

Before any setup, you can run the finished pieces in your browser.
No installation and no board needed.

::::{grid} 1 1 2 2
:gutter: 3

:::{grid-item-card} 🖥️ Run your own OS
:link: ../sim/index.html
:link-type: url
Each chapter's firmware runs on a virtual board in your browser. The LED
matrix shows CPU usage as bars, and you can type `top` or `kill 3` into the
shell. (The page itself is in Japanese.)
:::

:::{grid-item-card} 🐾 Walk the JEFY quadruped
:link: ../assembly/quadruped/walk/index.html?lang=en
:link-type: url
Walk the chapter-13 robot in a physics simulation, with the same neural
network that is written to the real board.
:::
::::

To start reading from whatever caught your interest, see
{doc}`Start from what you are curious about <start>`.

## Contents

::::{grid} 1 2 2 2
:gutter: 3

:::{grid-item-card} 🚀 Getting Started
:link: getting-started/index
:link-type: doc
What you need and how to set up Arduino IDE / PlatformIO.
:::

:::{grid-item-card} 💻 Running Without the Board
:link: getting-started/simulator
:link-type: doc
Run the same firmware on your PC when you do not have the board.
:::

:::{grid-item-card} 📖 Chapter Support
:link: chapters/index
:link-type: doc
Sample code locations, build commands, common pitfalls.
:::

:::{grid-item-card} 🤖 JEFY Quadruped Assembly
:link: hardware/index
:link-type: doc
Hardware for JEFY, the chapter-13 quadruped robot.
:::

:::{grid-item-card} ❓ FAQ / Errata
:link: faq
:link-type: doc
Troubleshooting and corrections.
:::
::::

## About the Book

::::{grid} 1 1 2 2
:gutter: 3

:::{grid-item}
:columns: 12 12 4 4

```{image} _static/book_cover.jpg
:alt: Cover of the book (Japanese edition)
:width: 240px
:align: center
:target: https://book.mynavi.jp/ec/products/detail/id=152331
```

:::

:::{grid-item}
:columns: 12 12 8 8
*つくりながら学ぶ！リアルタイムOS自作入門* (Japanese edition),
by Iori Yanokura, published by Mynavi Publishing on September 18, 2026.
ISBN 978-4-8399-9187-6. Available in print and as a PDF.

Free sample (Japanese):

{bdg-link-secondary}`Read sample pages (Mynavi Publishing)<https://book.mynavi.jp/files/user/trial/9784839991876/index.html>`

Print:

{bdg-link-primary}`Amazon.co.jp<https://www.amazon.co.jp/dp/4839991871>`
{bdg-link-primary}`Rakuten Books<https://books.rakuten.co.jp/rb/18716697/>`
{bdg-link-primary}`Yodobashi.com<https://www.yodobashi.com/product/100000009004271524/>`
{bdg-link-primary}`Mynavi Books<https://book.mynavi.jp/ec/products/detail/id=152331>`

Also available by ISBN (978-4-8399-9187-6) at Japanese bookstores.

PDF / ebook:

{bdg-link-primary}`Mynavi Books (PDF)<https://book.mynavi.jp/ec/products/detail/id=152331>`
{bdg-link-primary}`Kindle<https://www.amazon.co.jp/dp/B0HCN7X9PC>`
{bdg-link-primary}`honto<https://honto.jp/isbn/9784839991876>`
{bdg-link-primary}`Yodobashi.com<https://www.yodobashi.com/product/100000086603437976/>`

The Mynavi Books PDF is DRM-watermarked with the buyer's information and
is downloaded from your account page after purchase.
:::
::::

```{toctree}
:hidden:
start
getting-started/index
chapters/index
hardware/index
faq
errata
```
