# Capacitor bridge + plugins (reflection / JS bridge).
-keep class com.getcapacitor.** { *; }
-keep class com.capacitorjs.** { *; }

# Readable crash stack traces in Play Console when mapping.txt is uploaded.
-keepattributes SourceFile,LineNumberTable
-renamesourcefileattribute SourceFile