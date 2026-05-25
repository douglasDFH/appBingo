@echo off
title Bingo Imperial - Emulador Android

set JAVA_HOME=C:\Program Files\Microsoft\jdk-21.0.11.10-hotspot
set ANDROID_HOME=C:\Android
set PATH=%JAVA_HOME%\bin;%ANDROID_HOME%\emulator;%ANDROID_HOME%\platform-tools;%ANDROID_HOME%\cmdline-tools\latest\bin;%PATH%

echo ===========================================
echo   BINGO IMPERIAL - Emulador Android
echo ===========================================
echo.
echo [1/2] Iniciando emulador Pixel 7...
start "" "%ANDROID_HOME%\emulator\emulator.exe" -avd Pixel7_BingoApp -gpu host

echo.
echo [2/2] Espera que el emulador cargue (~30seg) y luego
echo        ejecuta en OTRA terminal:
echo.
echo    cd "%~dp0"
echo    npx expo start --android
echo.
pause
