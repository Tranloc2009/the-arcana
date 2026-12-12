@echo off
cd /d "%~dp0"
set "runtime="
for /f "delims=" %%i in ('where node.exe 2^>nul') do if not defined runtime set "runtime=%%i"
if not defined runtime for /d %%d in ("%ProgramFiles%\WindowsApps\OpenAI.CodexPrimaryRuntime*") do if exist "%%d\dependencies\node\bin\node.exe" set "runtime=%%d\dependencies\node\bin\node.exe"
if not defined runtime if exist "C:\Program Files\WindowsApps\OpenAI.CodexPrimaryRuntime.v26-1209-1414-0_26.1209.1414.0_x64__3k8sg7r9htsxt\dependencies\node\bin\node.exe" set "runtime=C:\Program Files\WindowsApps\OpenAI.CodexPrimaryRuntime.v26-1209-1414-0_26.1209.1414.0_x64__3k8sg7r9htsxt\dependencies\node\bin\node.exe"
if not defined runtime (
 echo Node.js 22+ required
 pause
 exit /b 1
)
"%runtime%" serve.mjs
if errorlevel 1 pause
