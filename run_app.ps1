cd c:/Users/johna/OneDrive/Desktop/demo
$process = Start-Process -FilePath "java" -ArgumentList "-jar", "target\demo-0.0.1-SNAPSHOT.jar" -NoNewWindow -Wait -PassThru
Write-Host "Exit code: $($process.ExitCode)"

