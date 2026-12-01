@echo off
rem BVT Link Lens one-click setup: double-click this file. Add -Translate (and -Gpu for AMD/NVIDIA cards) to also set up translation.
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0install-linklens.ps1" %*
pause
