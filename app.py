from deep_translator import GoogleTranslator

print("===================================")
print("      LANGUAGE TRANSLATION TOOL")
print("===================================")

text = input("Enter the text you want to translate: ")

source_language = input("Enter source language code (example: en): ")
target_language = input("Enter target language code (example: hi): ")

try:
    translated_text = GoogleTranslator(
        source=source_language,
        target=target_language,
    ).translate(text)

    print("\nTranslated Text:")
    print(translated_text)


except Exception as e:
    print("\nTranslation failed.")
    print("Error:", e)