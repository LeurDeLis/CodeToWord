# Windows formatter binaries

Put optional local formatter binaries here:

- `clang-format.exe`
- `ruff.exe`
- `black.exe`
- `shfmt.exe`

The app also tries the same command names from `PATH`. Code is passed through stdin/stdout; shell string execution is not used.

For Python, the app tries the selected formatter first and then falls back between `ruff` and `black`. If neither tool is available, the original code is kept unchanged and the status bar shows a setup hint.
