$ErrorActionPreference = "Stop"
$csc = "C:\Windows\Microsoft.NET\Framework64\v4.0.30319\csc.exe"
$root = "C:\Users\Home\.gemini\antigravity\scratch\BlockClassic"
$outDir = "$root\Tools\build_out"
New-Item -ItemType Directory -Force -Path $outDir | Out-Null

Write-Host "=== STEP 1: Compiling ALL Unity C# scripts (Core + Modes + Weather + Audio + Monetization + UI) ==="
$allScripts = Get-ChildItem "$root\Assets\Scripts" -Filter "*.cs" -Recurse | Select-Object -ExpandProperty FullName
$allSources = @("$root\Tools\UnityEngineStubs.cs") + $allScripts + @("$root\Assets\Tests\EditMode\BlockClassicCoreTests.cs")

& $csc /nologo /target:exe /out:"$outDir\BlockClassicTestRunner.exe" /main:BlockClassic.Tests.BlockClassicCoreTests $allSources
if ($LASTEXITCODE -ne 0) {
    Write-Host "COMPILATION FAILED!" -ForegroundColor Red
    exit 1
}
Write-Host "ALL $($allScripts.Count) UNITY C# SCRIPTS + TEST SUITE COMPILED WITH ZERO ERRORS!" -ForegroundColor Green

Write-Host ""
Write-Host "=== STEP 2: Running C# Automated Test Suite ==="
& "$outDir\BlockClassicTestRunner.exe"
if ($LASTEXITCODE -ne 0) {
    Write-Host "TESTS FAILED!" -ForegroundColor Red
    exit 1
}
Write-Host "ALL C# AUTOMATED TESTS PASSED!" -ForegroundColor Green
