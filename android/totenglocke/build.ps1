param([string]$Sdk = $env:ANDROID_HOME, [string]$BuildTools = "34.0.0")
$ErrorActionPreference = 'Stop'
if (!$Sdk) { $Sdk = $env:ANDROID_SDK_ROOT }
if (!$Sdk) { throw 'Android SDK über -Sdk oder ANDROID_HOME angeben.' }
$tools = (Resolve-Path "$Sdk/build-tools/$BuildTools").Path
$platform = (Resolve-Path "$Sdk/platforms/android-35/android.jar").Path
$repo = (Resolve-Path "$PSScriptRoot/../..").Path
$assets = "$repo/public/totenglocke"
$work = "$repo/work/totenglocke"
$out = "$repo/outputs/totenglocke"
$build = "$work/build-$([guid]::NewGuid().ToString('N'))"
$apk = "$out/Totenglocke-debug.apk"
New-Item -ItemType Directory -Force -Path "$build/res/drawable-nodpi","$build/classes","$build/dex","$build/shared/taktwerk",$out | Out-Null
# The rules, menus and sound engine shared by both rhythm games.
Copy-Item "$repo/public/taktwerk/*.js" "$build/shared/taktwerk"

function Invoke-BuildTool([string]$Program) {
    & $Program @args
    if ($LASTEXITCODE -ne 0) { throw "Fehler bei $Program ($LASTEXITCODE)" }
}
Push-Location $repo
try {
    Invoke-BuildTool node -e "require('sharp')(process.argv[1]).resize(432,432).png().toFile(process.argv[2])" "$assets/zeichen.svg" "$build/res/drawable-nodpi/zeichen.png"
    Invoke-BuildTool "$tools/aapt2.exe" compile --dir "$build/res" -o "$build/res.zip"
    Invoke-BuildTool "$tools/aapt2.exe" link -I $platform --manifest "$PSScriptRoot/AndroidManifest.xml" -A $assets -A "$build/shared" -o "$build/base.apk" "$build/res.zip"
    Invoke-BuildTool javac -parameters -encoding UTF-8 --release 8 -classpath $platform -d "$build/classes" "$PSScriptRoot/BellActivity.java"
    Invoke-BuildTool jar cf "$build/code.jar" -C "$build/classes" .
    Invoke-BuildTool "$tools/d8.bat" --min-api 28 --lib $platform --output "$build/dex" "$build/code.jar"
    Invoke-BuildTool jar uf "$build/base.apk" -C "$build/dex" classes.dex
    Invoke-BuildTool "$tools/zipalign.exe" -f 4 "$build/base.apk" "$build/aligned.apk"
    # Local debug builds only. Keep the key and password outside the tracked sources.
    $key = "$work/bell-debug.p12"
    $pass = "$work/bell-debug.pass"
    if (!(Test-Path $key)) {
        [guid]::NewGuid().ToString('N') | Set-Content $pass -Encoding ascii
        Invoke-BuildTool keytool -genkeypair -keystore $key -storetype PKCS12 '-storepass:file' $pass -alias bell -dname "CN=Totenglocke Debug" -keyalg RSA -keysize 2048 -validity 10000
    }
    Invoke-BuildTool "$tools/apksigner.bat" sign --ks $key --ks-pass "file:$pass" --v4-signing-enabled false --out $apk "$build/aligned.apk"
    Invoke-BuildTool "$tools/apksigner.bat" verify --verbose $apk
    Invoke-BuildTool "$tools/zipalign.exe" -c 4 $apk
    Get-Item $apk | Select-Object FullName,Length
} finally {
    Pop-Location
}
