@REM ----------------------------------------------------------------------------
@REM Maven Wrapper startup batch script
@REM ----------------------------------------------------------------------------
@IF "%__MVNW_ARG0_NAME__%"=="" (SET "MVN_CMD=mvn") ELSE (SET "MVN_CMD=%__MVNW_ARG0_NAME__%")
@SET MAVEN_PROJECTBASEDIR=%~dp0

@REM Check if mvn is available on PATH, use it directly
@WHERE mvn >nul 2>nul
@IF %ERRORLEVEL% EQU 0 (
    mvn %*
    EXIT /B %ERRORLEVEL%
)

@REM Fallback: download and use wrapper
@SET MAVEN_USER_HOME=%USERPROFILE%\.m2
@SET WRAPPER_LAUNCHER=org.apache.maven.wrapper.MavenWrapperMain
@SET DOWNLOAD_URL=https://repo.maven.apache.org/maven2/org/apache/maven/wrapper/maven-wrapper/3.3.2/maven-wrapper-3.3.2.jar
@SET WRAPPER_JAR="%MAVEN_USER_HOME%\wrapper\dists\maven-wrapper.jar"

@IF NOT EXIST %WRAPPER_JAR% (
    @IF NOT EXIST "%MAVEN_USER_HOME%\wrapper\dists" MKDIR "%MAVEN_USER_HOME%\wrapper\dists"
    powershell -Command "Invoke-WebRequest -Uri '%DOWNLOAD_URL%' -OutFile %WRAPPER_JAR%"
)

java -cp %WRAPPER_JAR% %WRAPPER_LAUNCHER% %*
