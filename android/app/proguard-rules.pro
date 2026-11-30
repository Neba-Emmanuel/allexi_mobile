# React Native and Expo libraries supply their own consumer keep rules,
# including the JNI and TurboModule entry points. Add only app-specific
# reflection rules here; broad package keeps prevent R8 optimization.

# Allexi: SQLite options use Kotlin reflection
-keepattributes Signature,InnerClasses,EnclosingMethod,*Annotation*
-keep class kotlin.Metadata { *; }
-keep interface expo.modules.kotlin.records.Record { *; }
-keep @interface expo.modules.kotlin.records.Field { *; }
-keep class expo.modules.sqlite.OpenDatabaseOptions { *; }
