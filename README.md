# Hotel Network Monitor

A local outage log for hotel reception and IT teams. Record incidents for internet links, Wi-Fi access points and printers, then review downtime before a shift handover. The interface is available in Russian, Azerbaijani and English.

**Scope.** This tool uses manual entries and CSV imports. It does not poll devices, contact Telegram or connect to a hotel network. All examples are fictional.

## Quick start

1. Download `index.html` and open the saved file in a current desktop browser with JavaScript enabled. No installation, server, account or internet connection is required.
2. Explore the demo. Choose **Open my log** to switch to your own records. Adding a new outage also switches to your own log.
3. Enter a device label and local start time. Leave the restoration time blank while the outage is ongoing. Click **Mark restored** once service returns.
4. Choose a time window. Print the visible report or download the entire log as CSV for backup.

**Русский.** Скачайте и откройте файл `index.html`. Нажмите «Открыть мой журнал», затем «Добавить сбой». После восстановления нажмите «Связь восстановлена». Кнопка «Скачать CSV» сохраняет весь журнал. Программа не опрашивает оборудование автоматически.

**Azərbaycanca.** `index.html` faylını endirib açın və AZ dilini seçin. «Jurnalımı aç» düyməsinə, sonra «Nasazlıq əlavə et» düyməsinə basın. Əlaqə bərpa olunanda «Əlaqə bərpa olundu» seçin. Bütün qeydləri saxlamaq üçün «CSV endir» düyməsinə basın. Proqram avadanlığı avtomatik yoxlamır.

## Reading the report

The chart and totals use the selected rolling window. Rows show the full duration of each incident, including any time before that window. An open incident ends at the current minute for reporting. The smallest visible bar may be wider than a very short incident. The numeric totals use minutes.

For example, if the internet link was down from 09:00 to 09:30 and the access point from 09:20 to 09:40, their combined outage time is **40 minutes**. The 10 overlapping minutes are counted once. Individual devices still show 30 and 20 minutes. The total measures time with at least one logged failure. It does not measure whether every hotel service was down.

## CSV format

Use UTF-8 with a comma or semicolon delimiter. The header is required. Dates are local, with minute precision, using a space or T between date and time. Import and export in the same time zone. Ambiguous clock times during daylight saving changes cannot be distinguished.

```csv
device,start,end
Internet,2026-01-15T09:00,2026-01-15T09:30
Lobby Wi-Fi,2026-01-15T09:20,2026-01-15T09:40
```

- Leave the final field empty for an ongoing incident. Dates in the future are rejected.
- Device labels start with a letter or digit. Use up to 64 characters including letters, digits, spaces, periods, underscores, parentheses, slash, number sign and dashes. Do not include commas or line breaks.
- An exact device label and start minute identify a record. Reimporting identical records does not duplicate them. A CSV can close a matching open event. Conflicting end times or two active outages for one device reject the import without changing existing records.
- Import merges into your own log. The file limit is 2 MiB and the log limit is 5,000 records. Export includes every record in the selected log, regardless of the date filter.

## Privacy and storage

The app has no server or external dependencies. It attempts to store your log in local browser storage. This storage is not encrypted by the app. File moves, private browsing, clearing storage and browser settings may remove access to records. Keep a CSV backup on a trusted device. Use one tab at a time.

Use simple aliases for equipment. Never upload real logs, passwords, addresses, network configurations, guest details or operational exports to a public repository. To report an issue, replace actual records with a minimal synthetic example.

## Contributing

Describe the expected and observed results, browser and language. For a calculation change, include a reproducible test case. The data functions live in the engine script in `index.html`. To run the optional tests with Node.js 20 or newer, use `node --test tests.mjs`. The application itself does not require Node.js.
