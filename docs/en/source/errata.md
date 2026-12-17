# Errata

Please report mistakes via
[GitHub Issues](https://github.com/iory/build-your-own-arduino-rtos/issues).

| Page | Wrong | Right | Fixed in printing |
|---|---|---|---|
| p.235 | `hardware_pwm.h` starts with two `#include <Arduino.h>` lines | One is enough (the first one, without a comment, is not needed) | TBD |
| p.241 | `raw_adc.h` starts with two `#include <Arduino.h>` lines | One is enough (the first one, without a comment, is not needed) | TBD |

Both listings work correctly as printed, with the two lines. See
"[Duplicate `#include <Arduino.h>`](arduino-h-twice)" below for why.

## Notice: sample-code URL (p.33)

Right after release (September 18–19, 2026), the repository named on p.33,
`https://github.com/iory/learning-os-from-arduino`, was not public, so
`git clone` failed ([#20](https://github.com/iory/build-your-own-arduino-rtos/issues/20)).
We apologize for the trouble.

It is public now, and the book's commands work as printed:

```bash
git clone https://github.com/iory/learning-os-from-arduino.git
cd learning-os-from-arduino/docs/os-on-arduino/code
```

Every `docs/os-on-arduino/code/...` path in the book works as-is.

## Notice: sample-code updates

On November 13, 2026, one line was removed from `os_get_stack_used()` in
Chapter 5's `05_shell/src/os_kernel.cpp`: the variable `base`, which was
computed but never used
([#72](https://github.com/iory/build-your-own-arduino-rtos/issues/72)).
The function's return value and behavior are unchanged. The book's text is
unaffected, and code you have already cloned keeps working as-is.

(arduino-h-twice)=
### Duplicate `#include <Arduino.h>` (p.235, p.241)

On December 17, 2026, the two consecutive `#include <Arduino.h>` lines in
Chapter 12's `12_hardware/include/hardware_pwm.h` and
`12_hardware/include/raw_adc.h` were reduced to one
([#93](https://github.com/iory/build-your-own-arduino-rtos/issues/93)).
The listings on p.235 and p.241 of the book have the same duplicate.

**With the duplicate left in, the build and the behavior are the same.** Code
typed in from the book, and code you have already cloned, keeps working as-is.

Including the same header twice is harmless here because `Arduino.h` is wrapped
in an **include guard**. The `Arduino.h` for the UNO R4 has this shape:

```cpp
#ifndef __ARDUINO__H__
#define __ARDUINO__H__

// ... the contents of Arduino.h ...

#endif //__ARDUINO__H__
```

On the first `#include`, `__ARDUINO__H__` is not defined yet, so the `#ifndef`
holds and the contents are read; the `#define` then defines `__ARDUINO__H__`.
On the second `#include`, `__ARDUINO__H__` is already defined, so the `#ifndef`
does not hold and everything up to the `#endif` is skipped. The second
`#include <Arduino.h>` line therefore does nothing.

The book's own headers are written the same way: the `#ifndef HARDWARE_PWM_H`
and `#define HARDWARE_PWM_H` at the top of `hardware_pwm.h`, and the `#endif`
at the bottom, are its include guard.

To read more about include guards:

- [Once-Only Headers — The C Preprocessor (GCC manual)](https://gcc.gnu.org/onlinedocs/cpp/Once-Only-Headers.html)
  (how GCC, the compiler used in the book, handles headers of this shape)
- [Source file inclusion — cppreference.com](https://www.cppreference.com/c/preprocessor/include)
  (the reference description of `#include`, including header guards)

## Notice: much of the book also runs on the UNO R4 Minima

The book assumes the UNO R4 **WiFi**, but the OS itself (chapters 1–12 and the
advanced chapters) was confirmed to run unchanged on a real UNO R4 **Minima**,
which has no LED matrix and no Wi-Fi (December 16, 2026). Just change `board`
in `platformio.ini` to `uno_r4_minima`. What does not work is the LED matrix
display and the Wi-Fi and IMU versions of chapter 13. `07_serial_top` draws an
`htop`-like screen in the terminal in place of the chapter 7 matrix.

{doc}`getting-started/minima` has a chapter-by-chapter table and notes.
