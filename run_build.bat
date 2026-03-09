@echo off
cd /d c:\Users\johna\OneDrive\Desktop\demo
echo Running Maven build...
call mvn clean compile -DskipTests
echo.
echo Build finished.
pause

