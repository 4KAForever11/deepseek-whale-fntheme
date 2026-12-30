<#
.SYNOPSIS
    一键更新 theme.json 与 deskdata/theme.json 中的素材基础 URL（支持 GitHub Raw / Pages / jsDelivr / 自定义域名 / NAS 内网）。
.EXAMPLE
    .\scripts\update-urls.ps1 -BaseUrl "https://raw.githubusercontent.com/YourName/YourRepo/main"
    .\scripts\update-urls.ps1 -BaseUrl "https://yourname.github.io/deepseek-whale-fntheme" -From "你的昵称"
    .\scripts\update-urls.ps1 -BaseUrl "https://cdn.jsdelivr.net/gh/YourName/YourRepo@main"
    .\scripts\update-urls.ps1 -BaseUrl "http://192.168.1.100:8080/fntheme"
#>
param(
    [Parameter(Mandatory = $true)]
    [string]$BaseUrl,

    [string]$Name = "",
    [string]$Desc = "",
    [string]$From = ""
)

$ErrorActionPreference = "Stop"
$cleanBase = $BaseUrl.Trim().TrimEnd("/")
$rootDir = Split-Path -Parent $PSScriptRoot
$pkgPath = Join-Path $rootDir "theme.json"
$localPath = Join-Path (Join-Path $rootDir "deskdata") "theme.json"

if (-not (Test-Path $pkgPath)) {
    throw "未找到 $pkgPath"
}

$pkg = Get-Content -Path $pkgPath -Raw -Encoding UTF8 | ConvertFrom-Json

if ($Name -ne "") { $pkg._meta.name = $Name }
if ($Desc -ne "") { $pkg._meta.desc = $Desc }
if ($From -ne "") { $pkg._meta.from = $From }

$fields = @("t0", "t1", "t2", "t3", "t4", "t5")
foreach ($theme in $pkg.themes) {
    foreach ($k in $fields) {
        $val = $theme.$k
        if ($val -and ($val -match "(themes/[^`"'\s]+)$")) {
            $rel = $Matches[1]
            $theme.$k = $cleanBase + "/" + $rel
        }
    }
}

$utf8NoBom = New-Object System.Text.UTF8Encoding($false)
$pkgJson = ($pkg | ConvertTo-Json -Depth 6) + "`n"
$localJson = ($pkg.themes | ConvertTo-Json -Depth 6) + "`n"

[System.IO.File]::WriteAllText($pkgPath, $pkgJson, $utf8NoBom)
$deskDir = Split-Path -Parent $localPath
if (-not (Test-Path $deskDir)) { New-Item -ItemType Directory -Path $deskDir -Force | Out-Null }
[System.IO.File]::WriteAllText($localPath, $localJson, $utf8NoBom)

Write-Host "已更新基础地址为: $cleanBase" -ForegroundColor Green
Write-Host "  - $pkgPath"
Write-Host "  - $localPath"
