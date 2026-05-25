@echo off
title Bingo Imperial - Expo Dev Server

set JAVA_HOME=C:\Program Files\Microsoft\jdk-21.0.11.10-hotspot
set ANDROID_HOME=C:\Android
set PATH=%JAVA_HOME%\bin;%ANDROID_HOME%\emulator;%ANDROID_HOME%\platform-tools;%ANDROID_HOME%\cmdline-tools\latest\bin;%PATH%

echo ===========================================
echo   BINGO IMPERIAL - Expo Dev Server
echo ===========================================
echo.
echo Asegurate de que el emulador ya este corriendo.
echo Presiona [a] en la consola para abrir en Android.
echo.
cd /d "%~dp0"
npx expo start --android
