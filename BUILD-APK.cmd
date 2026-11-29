@echo off
setlocal
cd /d "%~dp0"
if "%~1"=="" (
 echo Usage: BUILD-APK.cmd https://your-game-host
 exit /b 1
)
if not defined ANDROID_HOME set "ANDROID_HOME=%LOCALAPPDATA%\Android\Sdk"
if exist "%ProgramFiles%\Android\Android Studio\jbr\bin\java.exe" set "JAVA_HOME=%ProgramFiles%\Android\Android Studio\jbr"
node tools\prepare-android.mjs "%~1" || exit /b 1
call npm.cmd install --no-save @capacitor/core@7 @capacitor/cli@7 @capacitor/android@7 || exit /b 1
if not exist android\gradlew.bat (
 call npx.cmd cap add android || exit /b 1
)
call npx.cmd cap sync android || exit /b 1
pushd android
call gradlew.bat assembleDebug || exit /b 1
popd
copy /Y android\app\build\outputs\apk\debug\app-debug.apk Qafza-test.apk || exit /b 1
echo APK: %CD%\Qafza-test.apk
