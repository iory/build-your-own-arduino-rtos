(minima)=

# Reading with the UNO R4 Minima (compared with the WiFi board)

The book is written for the UNO R4 **WiFi**. The OS you build, though, only uses
the microcontroller (Renesas RA4M1), and the UNO R4 **Minima** carries the same
one, so most of the book works on it too. This page records what happened when
every chapter was flashed onto a real Minima (December 2026, Arduino core 1.6.0 /
PlatformIO renesas-ra 1.9.0).

```{figure} ../_static/uno_r4_minima.jpg
:name: fig-minima-board
:width: 60%
:alt: A real UNO R4 Minima, labelled "UNO R4 MINIMA", with no LED matrix

The UNO R4 Minima. The board says "UNO R4 MINIMA" and has no LED matrix.
{ref}`What You Need <fig-materials-uno-r4-wifi>` shows it next to the WiFi board
```

## Summary

- **Chapters 1–12 and the advanced chapters (adv1–4) run unchanged.** Context
  switching, the preemptive scheduler, the shell, recovering from faults,
  FreeRTOS and TinyPython all printed the same output as the book.
- **Only the LED matrix is missing.** The Minima has none, so the chapter 7
  display stays dark. {ref}`07_serial_top <ch07-serial-top>` draws an
  `htop`-like screen in the terminal instead.
- **The WiFi and IMU versions of chapter 13 do not run on the Minima**: it has no
  Wi-Fi module and no Qwiic connector. The USB version builds.

## Flashing a Minima

Change `board` in each chapter's `platformio.ini`. The env name (`uno_r4_wifi`)
can stay as it is.

```ini
[env:uno_r4_wifi]
platform = renesas-ra
board = uno_r4_minima        ; <- was uno_r4_wifi
framework = arduino
```

Leaving `-D ARDUINO_UNOR4_WIFI` in `build_flags` is harmless (no sample code
branches on that macro). In the Arduino IDE, pick "Arduino UNO R4 Minima" as the
board.

## Chapter by chapter

| Chapter | UNO R4 WiFi | UNO R4 Minima | Checked on the Minima |
|---|:-:|:-:|---|
| 1 Boot | ✅ | ✅ | `bss_var` is 0, `data_var` is 12345, VTOR is in RAM (0x20007F00) |
| 2 Bare metal | ✅ | ✅ | The time-driven loop keeps calling each task in turn |
| 3 Context switch | ✅ | ✅ | Task1–3 keep yielding in turn |
| 4 Scheduler | ✅ | ✅ | The 1 s report stays on time while Heavy runs |
| 5 Shell | ✅ | ✅ | `help` / `ps` / `info` |
| 6 Memory protection | ✅ | ✅ | For both divide-by-zero and a bad address, only the faulting task ends; everything else, USB included, keeps running |
| 7 LED matrix | ✅ | △ | The OS and shell run; the display is invisible with no matrix → `07_serial_top` |
| 8 Interpreter | ✅ | ✅ | Shell and scripts. Servos use the core's `Servo`, which hides the pin differences |
| 9 Integration | ✅ | ✅ | `ps` / `kill` / `info` |
| 10 FreeRTOS | ✅ | ✅ | `10_freertos`, and integrated / semaphore / queue of `10_freertos_real` |
| 11 TinyPython | ✅ | △ | Expressions, `for` and `millis()` work; `matrix.*` shows nothing |
| 12 Hardware PWM / ADC | ✅ | ✅ | Up to reading the ADC and computing the servo angle. D9 is the same port on both boards (P303) |
| Advanced adv1–4 | ✅ | ✅ | Dining philosophers, SVC, heap, LittleFS on data flash |
| 13 Quadruped (USB) | ✅ | △ | Builds; not tried with servos attached |
| 13 Quadruped (WiFi / UDP) | ✅ | ❌ | No Wi-Fi module (ESP32-S3) |
| 13 Quadruped (IMU) | ✅ | ❌ | No Qwiic connector (`Wire1`); does not build |

✅ = works, △ = partly, ❌ = does not work. The WiFi column is the board the book targets.

## How the boards differ

| | UNO R4 WiFi | UNO R4 Minima |
|---|---|---|
| Microcontroller | RA4M1 (256 KB flash / 32 KB SRAM) | Same |
| 12×8 LED matrix | Yes | No |
| Wi-Fi / Bluetooth | ESP32-S3 | No |
| Qwiic connector (`Wire1`) | Yes | No |
| Path of `Serial` | RA4M1 UART → ESP32-S3 → USB | RA4M1's own USB |
| L LED (`LED_BUILTIN` = D13) | P102 | P111 |

Code written with pin numbers (D0–D13), such as `LED_BUILTIN` or `Servo`, behaves
the same on both boards. The mapping from pin numbers to microcontroller ports
differs: D5, for example, is P107 on the WiFi and P102 on the Minima
([WiFi mapping](https://github.com/arduino/ArduinoCore-renesas/blob/1.6.0/variants/UNOWIFIR4/variant.cpp#L28-L41),
[Minima mapping](https://github.com/arduino/ArduinoCore-renesas/blob/1.6.0/variants/MINIMA/variant.cpp#L28-L41)).
The pin-to-GPT-channel table in chapter 12's `hardware_pwm.h` assumes the WiFi
ports, so pins other than D9 (P303 on both) may not output as intended on the
Minima (not tested).

### `Serial` goes straight to USB

The biggest difference is where `Serial` goes. The Arduino core builds the UNO R4
WiFi with `-DNO_USB` ([boards.txt](https://github.com/arduino/ArduinoCore-renesas/blob/1.6.0/boards.txt#L122)),
which makes `Serial` a hardware UART that the ESP32-S3 converts to USB. On the
Minima, `Serial` is the RA4M1's own USB
([Arduino.h](https://github.com/arduino/ArduinoCore-renesas/blob/1.6.0/cores/arduino/Arduino.h#L105-L114)).

USB is handled inside the microcontroller's USB interrupt, so it kept working
when the book's kernel took over SysTick and PendSV, and when chapter 6 made a
task fault. On both boards, `setup()` waits in `while (!Serial)` until you open
the serial port.

## When uploading fails (Minima)

To upload, the Minima resets itself over USB into its bootloader. Uploading while
the book's OS was running sometimes failed with:

```text
dfu-util: Lost device after RESET?
*** [upload] Error 74
```

When that happens, press the reset button twice quickly to enter the bootloader,
then upload again. The orange LED fades in and out while the bootloader runs
([Arduino Help Center: dfu-util errors when uploading (exit status 74)](https://support.arduino.cc/hc/en-us/articles/11011849739804-dfu-util-errors-when-uploading-exit-status-74)).

```{note}
The likely cause (not fully confirmed): on an upload request the core resets the
chip with the watchdog timer, which is set to stop counting while the chip sleeps
([SerialUSB.cpp](https://github.com/arduino/ArduinoCore-renesas/blob/1.6.0/cores/arduino/usb/SerialUSB.cpp#L162-L186)),
and the book's idle task spends most of its time asleep in `__WFI()`. The reset
can then take long enough that the upload tool gives up. Indeed, shortly after a
failure the board was found sitting in the bootloader.
```

## The simulators

The {doc}`browser and PC simulators <simulator>` run builds for the UNO R4 WiFi.
An ELF built for the Minima sends `Serial` over USB, so the simulator shows no
serial output. Build without changing `board` when you use the simulator.
