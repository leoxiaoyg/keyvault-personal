$sdk = "$env:LOCALAPPDATA\Android\Sdk"
$adb = Join-Path $sdk "platform-tools\adb.exe"
$emulator = Join-Path $sdk "emulator\emulator.exe"
$apk = Join-Path $PSScriptRoot "..\..\dist\KeyVault Personal-1.2.10-android-debug.apk"

if (-not (Test-Path $adb)) {
  throw "adb not found: $adb"
}

$listed = & $adb devices
$online = $listed | Where-Object { $_ -match "\tdevice$" }
if (-not $online) {
  Write-Output "Starting Pixel_8a"
  Start-Process -FilePath $emulator -ArgumentList @(
    "-avd", "Pixel_8a",
    "-gpu", "swiftshader_indirect",
    "-no-snapshot",
    "-no-boot-anim",
    "-netdelay", "none",
    "-netspeed", "full"
  )
  & $adb wait-for-device | Out-Null
  do {
    Start-Sleep -Seconds 2
    $booted = (& $adb shell getprop sys.boot_completed).Trim()
  } while ($booted -ne "1")
}

& $adb shell settings put secure show_ime_with_hard_keyboard 1 | Out-Null
if (Test-Path $apk) {
  & $adb install -r $apk
}
& $adb shell am start -n com.keyvault.personal/.MainActivity
Write-Output "Demo is running in the Pixel 8a window."
Write-Output "Screenshot: adb shell screencap -p /sdcard/keyvault.png; adb pull /sdcard/keyvault.png ."
