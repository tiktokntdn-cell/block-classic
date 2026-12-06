import os
import re

# Run from android-app/ directory inside GitHub Actions after `npx cap add android`
var_path = os.path.join("android", "variables.gradle")
with open(var_path, "r", encoding="utf-8") as f:
    v = f.read()
v = re.sub(r"compileSdkVersion\s*=\s*\d+", "compileSdkVersion = 35", v)
v = re.sub(r"targetSdkVersion\s*=\s*\d+", "targetSdkVersion = 35", v)
with open(var_path, "w", encoding="utf-8") as f:
    f.write(v)

# Lock portrait orientation & ensure INTERNET permission in AndroidManifest.xml
man_path = os.path.join("android", "app", "src", "main", "AndroidManifest.xml")
with open(man_path, "r", encoding="utf-8") as f:
    m = f.read()
if "android:screenOrientation" not in m:
    m = m.replace(
        'android:name=".MainActivity"',
        'android:name=".MainActivity"\n            android:screenOrientation="portrait"'
    )
if "android.permission.INTERNET" not in m:
    m = m.replace(
        "<application",
        '    <uses-permission android:name="android.permission.INTERNET" />\n    <application'
    )
with open(man_path, "w", encoding="utf-8") as f:
    f.write(m)

# Configure release signingConfigs in android/app/build.gradle
bg_path = os.path.join("android", "app", "build.gradle")
with open(bg_path, "r", encoding="utf-8") as f:
    bg = f.read()

signing_block = """    signingConfigs {
        release {
            storeFile file('/tmp/upload-keystore.jks')
            storePassword System.getenv('KEYSTORE_PASSWORD')
            keyAlias 'blockclassic'
            keyPassword System.getenv('KEYSTORE_PASSWORD')
        }
    }
    buildTypes {"""

bg = bg.replace("    buildTypes {", signing_block, 1)
bg = bg.replace(
    "        release {\n",
    "        release {\n            signingConfig signingConfigs.release\n",
    1
)
bg = re.sub(r"versionCode\s+\d+", "versionCode 1", bg)
bg = re.sub(r'versionName\s+"[^"]+"', 'versionName "1.0.0"', bg)
with open(bg_path, "w", encoding="utf-8") as f:
    f.write(bg)

print("Patched variables.gradle (SDK 35), AndroidManifest.xml (portrait), and build.gradle (release signing).")
