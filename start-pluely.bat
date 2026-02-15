@echo off
cd /d "C:\Projects NEW\pluely"
call "C:\Program Files (x86)\Microsoft Visual Studio\18\BuildTools\VC\Auxiliary\Build\vcvars64.bat"
npm run tauri dev
pause
