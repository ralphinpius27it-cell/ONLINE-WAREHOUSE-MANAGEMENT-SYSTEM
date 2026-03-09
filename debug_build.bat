@echo off
cd /d c:\Users\johna\OneDrive\Desktop\demo
echo ==== Running Maven Package ==== > build.log
call mvn package -DskipTests >> build.log 2>&1
echo ==== Build Complete ==== >> build.log
echo Check build.log for results
dir target\*.jar

