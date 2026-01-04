@echo off
echo ========================================
echo    Build APK HRIS - Debug Version
echo ========================================
echo.

cd android

echo Cleaning previous build...
call gradlew.bat clean

echo.
echo Building Debug APK...
call gradlew.bat assembleDebug

if %ERRORLEVEL% EQU 0 (
    echo.
    echo ========================================
    echo    BUILD SUCCESS!
    echo ========================================
    echo.
    echo APK Location:
    echo android\app\build\outputs\apk\debug\
    echo.
    start "" "app\build\outputs\apk\debug\"
) else (
    echo.
    echo ========================================
    echo    BUILD FAILED!
    echo ========================================
    pause
)

cd ..
