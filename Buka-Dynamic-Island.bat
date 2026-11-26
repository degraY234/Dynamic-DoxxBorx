@echo off
title Dynamic Island Desktop
cd /d "C:\Users\DoxxBorx\isle island dynamic"
taskkill /f /im electron.exe >nul 2>&1
start "" "C:\Users\DoxxBorx\isle island dynamic\node_modules\electron\dist\electron.exe" "C:\Users\DoxxBorx\isle island dynamic\electron\main.cjs"
exit
