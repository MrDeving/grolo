$sha = (git rev-parse HEAD).Trim()
$url = "https://api.github.com/repos/MrDeving/grolo/actions/workflows/build.yml/runs?head_sha=$sha"
$start = Get-Date
Write-Host "Watching the APK build. Press Ctrl+C to stop watching (the build keeps going)."

while (((Get-Date) - $start).TotalMinutes -lt 30) {
    $time = '{0:mm\:ss}' -f ((Get-Date) - $start)
    try {
        $run = (Invoke-RestMethod $url -Headers @{ 'User-Agent' = 'grolo' }).workflow_runs | Select-Object -First 1
    } catch {
        Write-Host "$time  Could not reach GitHub, retrying in 1 minute. $($_.Exception.Message)"
        Start-Sleep 60
        continue
    }

    if (-not $run) {
        if (((Get-Date) - $start).TotalMinutes -gt 2) { Write-Host "No build started for this commit."; break }
        Write-Host "$time  Waiting for the build to start..."
    } elseif ($run.status -eq 'completed') {
        if ($run.conclusion -eq 'success') {
            Write-Host "$time  BUILD SUCCEEDED" -ForegroundColor Green
        } else {
            Write-Host "$time  BUILD FAILED ($($run.conclusion))" -ForegroundColor Red
            Write-Host $run.html_url
        }
        [console]::beep(900, 600)
        break
    } else {
        Write-Host "$time  $($run.status)..."
    }
    Start-Sleep 20
}