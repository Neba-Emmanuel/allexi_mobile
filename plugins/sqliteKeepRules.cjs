const marker = '# Allexi: SQLite options use Kotlin reflection';
const rules = `${marker}
-keepattributes Signature,InnerClasses,EnclosingMethod,*Annotation*
-keep class kotlin.Metadata { *; }
-keep interface expo.modules.kotlin.records.Record { *; }
-keep @interface expo.modules.kotlin.records.Field { *; }
-keep class expo.modules.sqlite.OpenDatabaseOptions { *; }
`;

function withSQLiteKeepRules(contents) {
  if (contents.includes(marker)) return contents;
  return `${contents.trimEnd()}\n\n${rules}`;
}

module.exports = { withSQLiteKeepRules };
