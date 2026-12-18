# Feather Wand (JMeter AI Agent) one-command installer for Windows PowerShell
# Usage:
#   irm https://jmeter.ai/install.ps1 | iex
#   $env:JMETER_HOME = 'C:\tools\apache-jmeter-5.6.3'; irm https://jmeter.ai/install.ps1 | iex
#   $env:FEATHER_WAND_VERSION = '4.0.6'; irm https://jmeter.ai/install.ps1 | iex

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'

function Install-FeatherWand {
    [CmdletBinding()]
    param(
        [string]$JmeterHome = $env:JMETER_HOME,
        [string]$Version = $(if ($env:FEATHER_WAND_VERSION) { $env:FEATHER_WAND_VERSION } else { 'latest' }),
        [string]$Repo = $(if ($env:FEATHER_WAND_REPO) { $env:FEATHER_WAND_REPO } else { 'QAInsights/jmeter-ai' })
    )

    $ProgressPreference = 'SilentlyContinue'

    try {
        [Net.ServicePointManager]::SecurityProtocol = [Net.ServicePointManager]::SecurityProtocol -bor [Net.SecurityProtocolType]::Tls12
    } catch {
        # Ignore on runtimes that manage TLS automatically
    }

    Write-Host 'Feather Wand (JMeter AI Agent) Installer'
    Write-Host '----------------------------------------'

    # 1. Check Java >= 17 (matching JMeter's jmeter.bat resolution: JM_LAUNCH, PATH, then JAVA_HOME)
    function Get-JavaVersionInfo {
        param([string]$Executable)
        $prevEap = $ErrorActionPreference
        $ErrorActionPreference = 'Continue'
        try {
            $lines = & $Executable -version 2>&1
            $exitCode = $LASTEXITCODE
        } finally {
            $ErrorActionPreference = $prevEap
        }
        if ($exitCode -ne 0) { return $null }
        $out = ($lines | ForEach-Object { $_.ToString() }) -join "`n"
        if ($out -notmatch 'version\s+"([^"]+)"') { return $null }
        $raw = $Matches[1]
        if ($raw -match '^1\.(\d+)') {
            $major = [int]$Matches[1]
        } elseif ($raw -match '^(\d+)') {
            $major = [int]$Matches[1]
        } else {
            return $null
        }
        return [PSCustomObject]@{ Bin = $Executable; Raw = $raw; Major = $major }
    }

    $javaInfo = $null
    $needsJmLaunch = $false
    $fallbackFound = $null

    $candidates = @()
    if ($env:JM_LAUNCH -and (Test-Path -LiteralPath $env:JM_LAUNCH)) {
        $candidates += [PSCustomObject]@{ Path = $env:JM_LAUNCH; NeedsLaunchVar = $false }
    } else {
        $pathCmd = Get-Command java -ErrorAction SilentlyContinue
        if ($pathCmd -and $pathCmd.Source) {
            $candidates += [PSCustomObject]@{ Path = $pathCmd.Source; NeedsLaunchVar = $false }
        }
        if ($env:JAVA_HOME) {
            $homeJava = Join-Path $env:JAVA_HOME 'bin\java.exe'
            if (Test-Path -LiteralPath $homeJava) {
                $candidates += [PSCustomObject]@{ Path = $homeJava; NeedsLaunchVar = $true }
            }
        }
    }

    foreach ($cand in $candidates) {
        $parsed = Get-JavaVersionInfo $cand.Path
        if (-not $parsed) { continue }
        if ($parsed.Major -ge 17) {
            $javaInfo = $parsed
            $needsJmLaunch = $cand.NeedsLaunchVar
            break
        }
        if (-not $fallbackFound) {
            $fallbackFound = $parsed
        }
    }

    if (-not $javaInfo) {
        $javaHint = @(
            'Install Java 21 LTS (or 17+) in PowerShell with winget:',
            '  winget install EclipseAdoptium.Temurin.21.JDK',
            'Or download an installer from https://adoptium.net/, then open a new PowerShell window and re-run.',
            '',
            'If Java 17+ is already installed in another folder, point JMeter at it and re-run:',
            '  $env:JAVA_HOME = "C:\Program Files\Eclipse Adoptium\jdk-21..."',
            '  $env:JM_LAUNCH = "$env:JAVA_HOME\bin\java.exe"'
        ) -join "`n"
        if ($fallbackFound) {
            throw "Java 17 or newer is required (found Java $($fallbackFound.Raw) at $($fallbackFound.Bin)). Feather Wand is compiled for Java 17 (class version 61) and will not load on Java $($fallbackFound.Major).`n`n$javaHint"
        }
        throw "Java 17 or newer is required, but 'java' was not found on PATH or in JAVA_HOME.`n`n$javaHint"
    }

    $javaBin = $javaInfo.Bin
    Write-Host "✓ Java $($javaInfo.Raw) detected ($javaBin)"

    # 2. Detect JMETER_HOME
    function Test-ValidJMeterHome {
        param([string]$Path)
        if (-not $Path) { return $false }
        $ext = Join-Path $Path 'lib\ext'
        if (-not (Test-Path -LiteralPath $ext -PathType Container)) { return $false }
        $jar = Join-Path $Path 'bin\ApacheJMeter.jar'
        $bat = Join-Path $Path 'bin\jmeter.bat'
        return (Test-Path -LiteralPath $jar -PathType Leaf) -or (Test-Path -LiteralPath $bat -PathType Leaf)
    }

    $detectedHome = $null
    if ($JmeterHome) {
        if (Test-ValidJMeterHome $JmeterHome) {
            $detectedHome = (Resolve-Path -LiteralPath $JmeterHome).Path
        } else {
            $fullHome = $ExecutionContext.SessionState.Path.GetUnresolvedProviderPathFromPSPath($JmeterHome).TrimEnd('\', '/')
            $parentHome = Split-Path -Parent $fullHome
            if ((Split-Path -Leaf $fullHome) -eq 'bin' -and $parentHome -and (Test-ValidJMeterHome $parentHome)) {
                $detectedHome = (Resolve-Path -LiteralPath $parentHome).Path
                Write-Host "JMETER_HOME points to the bin folder; using $detectedHome instead."
            }
        }
        if (-not $detectedHome) {
            throw "JMETER_HOME ($JmeterHome) does not look like an Apache JMeter installation (expected lib\ext and bin\ApacheJMeter.jar or bin\jmeter.bat)."
        }
    } else {
        foreach ($cmdName in @('jmeter.bat', 'jmeter')) {
            $jmCmd = Get-Command $cmdName -ErrorAction SilentlyContinue
            if ($jmCmd -and $jmCmd.Source) {
                $binDir = Split-Path -Parent $jmCmd.Source
                $parentDir = Split-Path -Parent $binDir
                if (Test-ValidJMeterHome $parentDir) {
                    $detectedHome = (Resolve-Path -LiteralPath $parentDir).Path
                    break
                }
            }
        }

        if (-not $detectedHome) {
            $searchPatterns = @(
                'C:\ProgramData\chocolatey\lib\jmeter\tools\apache-jmeter*',
                'C:\tools\apache-jmeter*',
                'C:\apache-jmeter*',
                'C:\jmeter*',
                'C:\Program Files\apache-jmeter*',
                'C:\Program Files\JMeter*'
            )
            if ($env:USERPROFILE) {
                $searchPatterns = @(
                    (Join-Path $env:USERPROFILE 'scoop\apps\jmeter\current'),
                    (Join-Path $env:USERPROFILE 'apache-jmeter*'),
                    (Join-Path $env:USERPROFILE 'tools\apache-jmeter*')
                ) + $searchPatterns
            }
            if ($env:LOCALAPPDATA) {
                $searchPatterns += (Join-Path $env:LOCALAPPDATA 'apache-jmeter*')
            }
            foreach ($pattern in $searchPatterns) {
                if (-not $pattern) { continue }
                $foundDirs = Get-Item -Path $pattern -ErrorAction SilentlyContinue | Sort-Object Name -Descending
                foreach ($item in $foundDirs) {
                    if ($item.PSIsContainer -and (Test-ValidJMeterHome $item.FullName)) {
                        $detectedHome = $item.FullName
                        break
                    }
                }
                if ($detectedHome) { break }
            }
        }
    }

    if (-not $detectedHome) {
        throw @"
Could not detect Apache JMeter. Set JMETER_HOME and re-run:
  `$env:JMETER_HOME = 'C:\tools\apache-jmeter-5.6.3'; irm https://jmeter.ai/install.ps1 | iex
Need JMeter? Download Apache JMeter 5.6.3+ at https://jmeter.apache.org/download_jmeter.cgi
"@
    }

    $extDir = Join-Path $detectedHome 'lib\ext'
    Write-Host "✓ Apache JMeter detected ($detectedHome)"

    # 3. Resolve latest (or requested) release and SHA-256 digest
    $headers = @{ 'User-Agent' = 'feather-wand-installer' }
    $apiHeaders = @{
        'User-Agent' = 'feather-wand-installer'
        'Accept'     = 'application/vnd.github+json'
    }
    if ($env:GITHUB_TOKEN) {
        $apiHeaders['Authorization'] = "Bearer $($env:GITHUB_TOKEN)"
    }

    $tag = $null
    $jarName = $null
    $jarUrl = $null
    $expectedSha256 = $null

    $reqTag = if ($Version -eq 'latest') {
        $null
    } elseif ($Version.StartsWith('v')) {
        $Version
    } else {
        "v$Version"
    }

    $apiUrl = if ($Version -eq 'latest') {
        "https://api.github.com/repos/$Repo/releases/latest"
    } else {
        "https://api.github.com/repos/$Repo/releases/tags/$reqTag"
    }

    try {
        $release = Invoke-RestMethod -Uri $apiUrl -Headers $apiHeaders
        $tag = [string]$release.tag_name
        $asset = $release.assets | Where-Object { $_.name -match '^jmeter-agent-.*\.jar$' } | Select-Object -First 1
        if ($asset) {
            $jarName = [string]$asset.name
            $jarUrl = [string]$asset.browser_download_url
            if ($asset.PSObject.Properties['digest'] -and $asset.digest -match '^sha256:([0-9a-fA-F]{64})$') {
                $expectedSha256 = $Matches[1].ToLowerInvariant()
            }
        }
    } catch {
        # Fallback to GitHub web endpoints (no API rate limit)
    }

    if (-not $jarUrl) {
        if ($Version -eq 'latest') {
            $latestUri = "https://github.com/$Repo/releases/latest"
            $loc = $null
            $req = [System.Net.HttpWebRequest]::Create($latestUri)
            $req.UserAgent = 'feather-wand-installer'
            $req.AllowAutoRedirect = $false
            try {
                $resp = $req.GetResponse()
                try {
                    $loc = $resp.Headers['Location']
                } finally {
                    $resp.Close()
                }
            } catch [System.Net.WebException] {
                if ($_.Exception.Response) {
                    $loc = $_.Exception.Response.Headers['Location']
                }
            }
            if ($loc -and $loc -match '/releases/tag/([^/?#]+)') {
                $tag = $Matches[1]
            } else {
                throw "Could not determine the latest Feather Wand release from https://github.com/$Repo/releases"
            }
        } else {
            $tag = $reqTag
        }

        try {
            $assetsHtml = (Invoke-WebRequest -Uri "https://github.com/$Repo/releases/expanded_assets/$tag" -Headers $headers -UseBasicParsing).Content
            if ($assetsHtml -match 'href="(/[^"]+/releases/download/[^"]+jmeter-agent-[^"]+\.jar)"') {
                $jarUrl = "https://github.com$($Matches[1])"
                $jarName = [System.IO.Path]::GetFileName($jarUrl)
            }
            if ($jarName -and ($assetsHtml -match ([regex]::Escape($jarName) + '[\s\S]{0,600}?sha256:([0-9a-fA-F]{64})'))) {
                $expectedSha256 = $Matches[1].ToLowerInvariant()
            } elseif ($assetsHtml -match 'sha256:([0-9a-fA-F]{64})') {
                $expectedSha256 = $Matches[1].ToLowerInvariant()
            }
        } catch {
            # Direct download fallback below
        }

        if (-not $jarUrl) {
            $verNum = $tag.TrimStart('v')
            $jarName = "jmeter-agent-$verNum.jar"
            $jarUrl = "https://github.com/$Repo/releases/download/$tag/$jarName"
        }
    }

    # 4. Download & verify JAR
    $tmpFile = Join-Path ([System.IO.Path]::GetTempPath()) ("feather-wand-" + [System.Guid]::NewGuid().ToString('N') + ".jar")
    try {
        Write-Host "Downloading $jarName ($tag)..."
        Invoke-WebRequest -Uri $jarUrl -Headers $headers -OutFile $tmpFile -UseBasicParsing

        $fileInfo = Get-Item -LiteralPath $tmpFile
        if ($fileInfo.Length -le 4) {
            throw 'Downloaded JAR is empty.'
        }

        # Verify ZIP/JAR magic bytes (PK\x03\x04)
        $fs = [System.IO.File]::OpenRead($tmpFile)
        try {
            $magic = New-Object byte[] 4
            [void]$fs.Read($magic, 0, 4)
        } finally {
            $fs.Close()
        }
        if ($magic[0] -ne 0x50 -or $magic[1] -ne 0x4B -or $magic[2] -ne 0x03 -or $magic[3] -ne 0x04) {
            throw 'Downloaded file is not a valid JAR archive (missing ZIP header).'
        }

        if ($expectedSha256) {
            $actualSha256 = (Get-FileHash -LiteralPath $tmpFile -Algorithm SHA256).Hash.ToLowerInvariant()
            if ($actualSha256 -ne $expectedSha256) {
                throw "SHA-256 verification failed for $jarName!`n  Expected: $expectedSha256`n  Actual:   $actualSha256"
            }
            Write-Host "✓ Verified SHA-256: $actualSha256"
        } else {
            if ($env:FEATHER_WAND_REQUIRE_SHA256 -eq '1') {
                throw "No SHA-256 digest was published for $jarName and FEATHER_WAND_REQUIRE_SHA256=1 is set."
            }
            Write-Warning "No SHA-256 digest published for $jarName; verified JAR archive header only."
        }

        # 5. Stage new JAR in lib\ext, back up older versions via same-dir rename
        # (which also detects Windows file locks if JMeter is running), publish the
        # new JAR, and delete backups only after publishing succeeds.
        $destPath = Join-Path $extDir $jarName
        $stagedPath = Join-Path $extDir (".$jarName.tmp." + [System.Guid]::NewGuid().ToString('N'))
        $backups = @()
        try {
            Copy-Item -LiteralPath $tmpFile -Destination $stagedPath -Force

            $oldJars = @(Get-ChildItem -Path $extDir -Filter 'jmeter-agent-*.jar' -ErrorAction SilentlyContinue | Where-Object { $_.Name -ne $jarName })
            foreach ($old in $oldJars) {
                $backupPath = Join-Path $extDir (".$($old.Name).bak." + [System.Guid]::NewGuid().ToString('N'))
                try {
                    Move-Item -LiteralPath $old.FullName -Destination $backupPath -Force
                    $backups += [PSCustomObject]@{ Original = $old.FullName; Backup = $backupPath; Name = $old.Name }
                } catch {
                    throw "Could not replace previous plugin $($old.Name) (is Apache JMeter currently running?). Close JMeter and re-run the installer."
                }
            }

            Move-Item -LiteralPath $stagedPath -Destination $destPath -Force

            foreach ($b in $backups) {
                Write-Host "Removing previous version: $($b.Name)"
                Remove-Item -LiteralPath $b.Backup -Force -ErrorAction SilentlyContinue
            }
        } catch {
            if (Test-Path -LiteralPath $stagedPath) {
                Remove-Item -LiteralPath $stagedPath -Force -ErrorAction SilentlyContinue
            }
            foreach ($b in $backups) {
                if (Test-Path -LiteralPath $b.Backup) {
                    Move-Item -LiteralPath $b.Backup -Destination $b.Original -Force -ErrorAction SilentlyContinue
                }
            }
            throw
        }

        Write-Host ''
        Write-Host "✓ Installed Feather Wand $tag -> $destPath"
        Write-Host ''
        Write-Host 'Launch JMeter:'
        $jmeterBat = Join-Path $detectedHome 'bin\jmeter.bat'
        if (Test-Path -LiteralPath $jmeterBat) {
            if ($needsJmLaunch) {
                Write-Host "  `$env:JM_LAUNCH = `"$javaBin`"; & `"$jmeterBat`""
            } else {
                Write-Host "  & `"$jmeterBat`""
            }
        } else {
            Write-Host "  & `"$javaBin`" -jar `"$(Join-Path $detectedHome 'bin\ApacheJMeter.jar')`""
        }
        Write-Host ''
        Write-Host 'Then open Feather Wand via the toolbar wand icon, Ctrl+Shift+A, or Run -> AI.'
        Write-Host 'Includes 25 free messages/month with Feather Wand Free — no API key required.'
    } finally {
        if (Test-Path -LiteralPath $tmpFile) {
            Remove-Item -LiteralPath $tmpFile -Force -ErrorAction SilentlyContinue
        }
    }
}

Install-FeatherWand
