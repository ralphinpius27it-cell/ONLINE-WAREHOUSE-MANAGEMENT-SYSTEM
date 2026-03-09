cd c:/Users/johna/OneDrive/Desktop/demo
Write-Host "Starting Maven build..."
.\mvnw.cmd clean compile -DskipTests 2>&1
Write-Host "Build completed"

