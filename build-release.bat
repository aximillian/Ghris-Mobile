@echo off
echo ========================================
echo   Build APK HRIS - Release Version
echo ========================================
echo.

cd android

echo Cleaning previous build...
call gradlew.bat clean

echo.
echo Building Release APK...
call gradlew.bat assembleRelease

if %ERRORLEVEL% EQU 0 (
    echo.
    echo ========================================
    echo    BUILD SUCCESS!
    echo ========================================
    echo.
    echo APK Location:
    echo android\app\build\outputs\apk\release\
    echo.
    start "" "app\build\outputs\apk\release\"
) else (
    echo.
    echo ========================================
    echo    BUILD FAILED!
    echo ========================================
    pause
)

cd ..
