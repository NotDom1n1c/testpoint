/* Testpoint catalogue data.
   Sizes in mm (plan view, incl. protruding connectors). Drawing elements are in mm too.
   Prices are demo prices in CHF. */
window.TP = window.TP || {};

TP.categories = [
  { id: 'handheld', name: 'Handhelds', note: 'Pocket multitools with a screen and a battery' },
  { id: 'rfid', name: 'RFID & NFC', note: 'Readers, emulators and research tools for cards and tags' },
  { id: 'radio', name: 'Radio & SDR', note: 'Receive, transmit and see the spectrum' },
  { id: 'bench', name: 'Bench & boards', note: 'Debug probes, analyzers, microcontrollers, irons' }
];

TP.jobs = [
  { id: 'cards', name: 'Read and emulate access cards', short: 'Access cards' },
  { id: 'subghz', name: 'Capture 315 / 433 / 868 MHz remotes', short: 'Sub-GHz remotes' },
  { id: 'spectrum', name: 'See what is on the air', short: 'Spectrum' },
  { id: 'mesh', name: 'Run an off-grid mesh network', short: 'Mesh / LoRa' },
  { id: 'pocket', name: 'Code on a pocket computer', short: 'Pocket computer' },
  { id: 'chips', name: 'Talk to chips over UART, SPI, I²C', short: 'Chip debugging' },
  { id: 'build', name: 'Build, flash and repair', short: 'Build & repair' }
];

/* Named bands used for filters and chart markers (Hz) */
TP.bands = [
  { id: 'lf', name: '125 kHz', lo: 120e3, hi: 135e3, mark: 125e3, note: 'LF tags: EM4100, HID Prox, T5577' },
  { id: 'hf', name: '13.56 MHz', lo: 13.5e6, hi: 13.6e6, mark: 13.56e6, note: 'HF / NFC: MIFARE, NTAG, iCLASS' },
  { id: '315', name: '315 MHz', lo: 300e6, hi: 348e6, mark: 315e6, note: 'Remotes (US)' },
  { id: '433', name: '433 MHz', lo: 433.05e6, hi: 434.79e6, mark: 433.92e6, note: 'Remotes, sensors (EU)' },
  { id: '868', name: '868 MHz', lo: 863e6, hi: 870e6, mark: 868e6, note: 'LoRa, alarms (EU)' },
  { id: '24g', name: '2.4 GHz', lo: 2.4e9, hi: 2.4835e9, mark: 2.44e9, note: 'Wi-Fi, Bluetooth' }
];

TP.products = [
  {
    id: 't-embed-cc1101', sku: 'TP-0114', name: 'T-Embed CC1101', maker: 'LilyGO', cat: 'handheld',
    price: 69, stock: 14, isNew: true,
    tagline: 'A rotary-knob ESP32-S3 stick with a CC1101 sub-GHz radio and PN532 NFC on board.',
    about: 'The T-Embed is the handheld for people who would rather write the firmware themselves. An ESP32-S3 with 16 MB flash drives a sharp 1.9" IPS screen and a clicky rotary encoder, while a CC1101 transceiver covers the 315 / 433 / 868 MHz bands and a PN532 reads 13.56 MHz tags. It runs Bruce and other community firmwares out of the box, or your own Arduino / ESP-IDF code.',
    jobs: ['subghz', 'cards', 'pocket'],
    chip: 'ESP32-S3',
    bands: [[300e6, 348e6, 'trx'], [387e6, 464e6, 'trx'], [779e6, 928e6, 'trx'], [13.56e6, 13.56e6, 'rw'], [2.4e9, 2.4835e9, 'trx']],
    specs: { 'MCU': 'ESP32-S3, 240 MHz dual core', 'Memory': '16 MB flash, 8 MB PSRAM', 'Sub-GHz': 'TI CC1101, 300–928 MHz', 'NFC': 'PN532, 13.56 MHz', 'Display': '1.9" IPS, 170 × 320', 'Input': 'Rotary encoder + button', 'Battery': '1300 mAh Li-Po', 'Connector': 'USB-C, SMA antenna', 'Wireless': 'Wi-Fi 4, Bluetooth 5 LE' },
    box: ['T-Embed CC1101 in shell', 'Sub-GHz antenna (SMA)', 'USB-C cable'],
    size: [112, 36],
    draw: [
      ['body', 0, 0, 104, 36, 8, 'dark'],
      ['sma', 104, 18, 'r', 8],
      ['port', 0, 13, 2.5, 10],
      ['screen', 9, 7, 54, 22, 2, 'lcd'],
      ['knob', 84, 18, 11],
      ['leds', 70, 4.5, 2, 3],
      ['label', 9, 33, 'T-EMBED', 2]
    ]
  },
  {
    id: 'flipper-zero', sku: 'TP-0101', name: 'Flipper Zero', maker: 'Flipper Devices', cat: 'handheld',
    price: 199, stock: 6,
    tagline: 'The pocket multitool for sub-GHz, 125 kHz, NFC, infrared and GPIO.',
    about: 'Flipper Zero puts the most common radio interfaces of everyday hardware in one small, sturdy device. It reads and emulates 125 kHz and 13.56 MHz tags, records and replays sub-GHz signals, learns infrared remotes and exposes GPIO for UART, SPI and I²C work. The monochrome screen and five-way pad make it fast to use without a laptop.',
    jobs: ['cards', 'subghz', 'chips'],
    chip: 'STM32WB55',
    bands: [[125e3, 125e3, 'rw'], [13.56e6, 13.56e6, 'rw'], [300e6, 348e6, 'trx'], [387e6, 464e6, 'trx'], [779e6, 928e6, 'trx'], [2.4e9, 2.4835e9, 'trx']],
    specs: { 'MCU': 'STM32WB55, 64 MHz + BLE core', 'Sub-GHz': 'CC1101, 300–928 MHz', 'LF RFID': '125 kHz read / emulate', 'NFC': '13.56 MHz read / emulate', 'Infrared': 'TX + RX', 'Display': '1.4" mono LCD, 128 × 64', 'Battery': '2000 mAh', 'GPIO': '18 pins, 3.3 V', 'Connector': 'USB-C' },
    box: ['Flipper Zero', 'USB-C cable', 'Quick start card'],
    size: [100, 40],
    draw: [
      ['body', 0, 0, 100, 40, 11, 'light'],
      ['pins', 30, 1.4, 16, 2.54, 'h'],
      ['port', 0, 15, 2.5, 10],
      ['screen', 11, 8, 41, 24, 2, 'amber'],
      ['dpad', 74, 19, 11],
      ['btn', 92, 32, 3],
      ['label', 11, 36.5, 'FLIPPER', 2]
    ]
  },
  {
    id: 'cardputer', sku: 'TP-0122', name: 'Cardputer', maker: 'M5Stack', cat: 'handheld',
    price: 39, stock: 31,
    tagline: 'A credit-card sized ESP32-S3 computer with a real 56-key keyboard.',
    about: 'Cardputer is the cheapest way to own a pocket computer you can actually type on. The ESP32-S3 module, 56-key keyboard, 1.14" screen, speaker, microphone and IR emitter sit in a card-sized body with a magnetic back. Flash MicroPython, UIFlow or community launchers and write code anywhere.',
    jobs: ['pocket', 'build'],
    chip: 'ESP32-S3',
    bands: [[2.4e9, 2.4835e9, 'trx']],
    specs: { 'MCU': 'ESP32-S3FN8, 240 MHz', 'Display': '1.14" IPS, 240 × 135', 'Keyboard': '56 keys', 'Audio': 'Speaker + MEMS mic', 'Storage': 'microSD slot', 'Infrared': 'TX', 'Battery': '120 + 1400 mAh', 'Connector': 'USB-C, Grove' },
    box: ['Cardputer', 'StampS3 module (fitted)'],
    size: [84, 54],
    draw: [
      ['body', 0, 0, 84, 54, 4, 'light'],
      ['screen', 6, 5, 30, 17, 2, 'lcd'],
      ['label', 42, 10, 'M5', 3],
      ['label', 42, 16, 'CARDPUTER', 1.8],
      ['keys', 3.6, 26, 14, 4, 5, 5, 0.6],
      ['port', 81.5, 8, 2.5, 8]
    ]
  },
  {
    id: 't-deck', sku: 'TP-0123', name: 'T-Deck', maker: 'LilyGO', cat: 'handheld',
    price: 75, stock: 9,
    tagline: 'A BlackBerry-style ESP32-S3 handheld with a keyboard, trackball and optional LoRa.',
    about: 'T-Deck pairs a 2.8" touch screen with a backlit keyboard and a trackball, which makes it the most comfortable Meshtastic messenger we sell. The SX1262 LoRa version talks to any other mesh node in range without a phone or SIM card. Developers get an ESP32-S3 with 16 MB flash and plenty of headroom for custom UIs.',
    jobs: ['mesh', 'pocket'],
    chip: 'ESP32-S3',
    bands: [[863e6, 928e6, 'trx'], [2.4e9, 2.4835e9, 'trx']],
    specs: { 'MCU': 'ESP32-S3, 240 MHz', 'Memory': '16 MB flash, 8 MB PSRAM', 'LoRa': 'SX1262, 863–928 MHz', 'Display': '2.8" IPS touch, 320 × 240', 'Input': 'QWERTY keyboard + trackball', 'Audio': 'Speaker + mic', 'Connector': 'USB-C, IPEX antenna' },
    box: ['T-Deck (SX1262 version)', 'LoRa antenna'],
    size: [100, 72],
    draw: [
      ['body', 0, 0, 100, 72, 9, 'dark'],
      ['screen', 21, 6, 58, 38, 2, 'lcd'],
      ['ball', 89.5, 25, 3.4],
      ['btn', 89.5, 12, 2],
      ['keys', 7.5, 48, 10, 3, 8, 5.8, 0.6]
    ]
  },
  {
    id: 'pm3-easy', sku: 'TP-0201', name: 'Proxmark3 Easy', maker: 'Proxmark community', cat: 'rfid',
    price: 79, stock: 22,
    tagline: 'The entry ticket to serious RFID research: LF and HF on one bare board.',
    about: 'The Easy is a low-cost board built from the open Proxmark3 design. Both antennas are printed on the PCB, so a single board reads, writes, sniffs and simulates 125 kHz and 13.56 MHz tags. Flash the Iceman firmware and you get the same client and scripts as the high-end RDV4, with shorter read range and no extras.',
    jobs: ['cards'],
    chip: 'AT91SAM7S512',
    bands: [[125e3, 134e3, 'rw'], [13.56e6, 13.56e6, 'rw']],
    specs: { 'MCU': 'AT91SAM7S512, 512 KB flash', 'FPGA': 'Xilinx Spartan-II', 'LF': '125 / 134 kHz, onboard antenna', 'HF': '13.56 MHz, onboard antenna', 'Modes': 'Read, write, sniff, simulate', 'Firmware': 'Iceman (pre-flashed)', 'Connector': 'Micro-USB' },
    box: ['Proxmark3 Easy board', 'Micro-USB cable', '5 blank T5577 / MIFARE tags'],
    size: [95, 55],
    draw: [
      ['body', 0, 0, 95, 55, 2, 'pcb'],
      ['coil', 4, 5, 38, 45, 6, 1.4],
      ['coil', 53, 5, 38, 45, 3, 2.4],
      ['chip', 15.5, 19, 15, 15, 'SAM7'],
      ['chip', 64.5, 20.5, 15, 12, 'FPGA'],
      ['btn', 47.5, 9, 2],
      ['port', 43.5, 52, 8, 3],
      ['hole', 2.6, 2.6, 1.1], ['hole', 92.4, 2.6, 1.1], ['hole', 2.6, 52.4, 1.1], ['hole', 92.4, 52.4, 1.1]
    ]
  },
  {
    id: 'pm3-rdv4', sku: 'TP-0202', name: 'Proxmark3 RDV4.01', maker: 'RRG / Proxmark', cat: 'rfid',
    price: 369, stock: 3,
    tagline: 'The reference RFID research tool, with tuned antennas and a clip-on design.',
    about: 'RDV4 is the version the Proxmark developers use themselves. Separate tuned LF and HF antennas clip onto the main board, a 256 KB SPI flash holds dictionaries and dumps, and the smart-card slot lets you work with SIM-sized secure elements. Add the Blue Shark module and the whole thing runs over Bluetooth from a battery.',
    jobs: ['cards'],
    chip: 'AT91SAM7S512',
    bands: [[125e3, 134e3, 'rw'], [13.56e6, 13.56e6, 'rw']],
    specs: { 'MCU': 'AT91SAM7S512', 'FPGA': 'Xilinx Spartan-II', 'LF antenna': 'Tuned, 125 / 134 kHz', 'HF antenna': 'Tuned, 13.56 MHz', 'Extra flash': '256 KB SPI', 'Smart card': 'ISO 7816 slot', 'Connector': 'USB-C' },
    box: ['RDV4.01 main board', 'LF + HF antenna clip', 'USB-C cable', 'Tag kit'],
    size: [86, 54],
    draw: [
      ['body', 0, 0, 86, 54, 5, 'dark'],
      ['coil', 7, 7, 72, 36, 2, 3.2],
      ['label', 24, 27, 'PROXMARK3  RDV4', 2.6],
      ['btn', 79.5, 49, 2],
      ['leds', 9, 49, 4, 3],
      ['port', 39, 51.5, 9, 2.5]
    ]
  },
  {
    id: 'chameleon-ultra', sku: 'TP-0211', name: 'ChameleonUltra', maker: 'RRG', cat: 'rfid',
    price: 129, stock: 12, isNew: true,
    tagline: 'A keychain card emulator that holds eight LF and HF cards at once.',
    about: 'ChameleonUltra replaces a pocket full of badges with one small device. Eight slots each store a 125 kHz and a 13.56 MHz card, and the A / B buttons switch between them. It also reads and attacks MIFARE Classic keys on its own, and talks to a phone app over Bluetooth for managing dumps.',
    jobs: ['cards'],
    chip: 'nRF52840',
    bands: [[125e3, 125e3, 'rw'], [13.56e6, 13.56e6, 'rw'], [2.4e9, 2.4835e9, 'trx']],
    specs: { 'MCU': 'nRF52840', 'LF': '125 kHz read / emulate', 'HF': '13.56 MHz read / emulate', 'Slots': '8 × (LF + HF)', 'Battery': 'Li-Po, USB-C charged', 'App': 'iOS / Android / desktop', 'Connector': 'USB-C, BLE 5' },
    box: ['ChameleonUltra', 'USB-C cable', 'Lanyard'],
    size: [55, 38],
    draw: [
      ['body', 0, 0, 55, 38, 8, 'dark'],
      ['leds', 13.5, 6, 8, 3.8],
      ['rbtn', 5.5, 14, 8, 11, 2],
      ['rbtn', 41.5, 14, 8, 11, 2],
      ['label', 8, 21, 'A', 2.6], ['label', 44, 21, 'B', 2.6],
      ['nfc', 27.5, 21, 7.5],
      ['port', 24, 35.5, 7, 2.5]
    ]
  },
  {
    id: 'acr122u', sku: 'TP-0220', name: 'ACR122U NFC reader', maker: 'ACS', cat: 'rfid',
    price: 49, stock: 40,
    tagline: 'A plain USB NFC reader that every library on earth already supports.',
    about: 'If all you need is a dependable 13.56 MHz reader on your desk, this is it. The ACR122U is a PC/SC device, so it works with libnfc, pcsc-tools, Python and most desktop NFC apps without extra drivers. Good for writing NTAG stickers, reading MIFARE cards and building your own scripts.',
    jobs: ['cards', 'build'],
    chip: 'PN532',
    bands: [[13.56e6, 13.56e6, 'rw']],
    specs: { 'Frequency': '13.56 MHz', 'Standards': 'ISO 14443 A/B, FeliCa, MIFARE', 'Interface': 'USB, PC/SC, CCID', 'Range': 'up to 50 mm', 'Feedback': 'Bi-colour LED, buzzer', 'Cable': '1 m USB-A' },
    box: ['ACR122U reader', 'Attached USB cable'],
    size: [98, 65],
    draw: [
      ['body', 0, 0, 98, 65, 8, 'light'],
      ['plate', 7, 7, 84, 47, 5],
      ['nfc', 49, 30.5, 12],
      ['leds', 45.5, 59, 2, 7],
      ['label', 7, 61, 'ACR122U', 2]
    ]
  },
  {
    id: 'hackrf-one', sku: 'TP-0301', name: 'HackRF One', maker: 'Great Scott Gadgets', cat: 'radio',
    price: 359, stock: 4,
    tagline: 'Half-duplex SDR from 1 MHz to 6 GHz. Receive and transmit almost anything.',
    about: 'HackRF One is the open source software defined radio that taught a generation how radio works. It tunes from 1 MHz to 6 GHz with up to 20 million samples per second and can transmit as well as receive. Use it with GNU Radio, SDR++, Universal Radio Hacker or your own code, and keep transmissions inside the bands you are licensed for.',
    jobs: ['spectrum', 'subghz'],
    chip: 'LPC4320',
    bands: [[1e6, 6e9, 'trx']],
    specs: { 'Range': '1 MHz – 6 GHz', 'Mode': 'Half-duplex TX / RX', 'Sample rate': 'up to 20 Msps, 8-bit', 'TX power': '0–15 dBm (band dependent)', 'Clock': 'CLKIN / CLKOUT, 10 MHz', 'Interface': 'USB 2.0 high speed', 'Open source': 'Hardware + firmware' },
    box: ['HackRF One in case', 'ANT500 telescopic antenna', 'Micro-USB cable'],
    size: [140, 78],
    draw: [
      ['body', 8, 0, 124, 78, 4, 'dark'],
      ['sma', 8, 39, 'l', 8],
      ['sma', 132, 20, 'r', 6],
      ['sma', 132, 58, 'r', 6],
      ['port', 129.5, 35, 2.5, 8],
      ['rbtn', 18, 7, 7, 4, 1], ['rbtn', 28, 7, 7, 4, 1],
      ['leds', 26, 70, 6, 5],
      ['label', 52, 41, 'HACKRF ONE', 4]
    ]
  },
  {
    id: 'rtl-sdr-v4', sku: 'TP-0310', name: 'RTL-SDR Blog V4', maker: 'RTL-SDR Blog', cat: 'radio',
    price: 49, stock: 57,
    tagline: 'The receive-only SDR dongle everybody starts with, now with HF built in.',
    about: 'For under fifty francs you can listen to aircraft, weather satellites, pagers, trunked radio and the 433 MHz sensors in your street. The V4 uses an R828D tuner with a built-in HF upconverter, so shortwave works without extra hardware. Receive only, which makes it the legal, worry-free way to learn SDR.',
    jobs: ['spectrum', 'subghz'],
    chip: 'RTL2832U',
    bands: [[500e3, 1.766e9, 'rx']],
    specs: { 'Range': '500 kHz – 1.766 GHz', 'Mode': 'Receive only', 'Tuner': 'R828D, HF upconverter', 'Sample rate': '2.4 Msps stable', 'Clock': '1 PPM TCXO', 'Bias tee': '4.5 V, software switched', 'Connector': 'SMA, USB-A' },
    box: ['V4 dongle', 'Dipole antenna kit', 'Tripod + suction mount', '3 m extension'],
    size: [92, 26],
    draw: [
      ['body', 8, 0, 76, 26, 4, 'dark'],
      ['sma', 8, 13, 'l', 8],
      ['usb', 84, 6, 8, 14],
      ['ribs', 22, 4, 52, 18, 13],
      ['label', 22, 24.6, 'RTL-SDR', 1.6]
    ]
  },
  {
    id: 'heltec-v3', sku: 'TP-0320', name: 'WiFi LoRa 32 V3', maker: 'Heltec', cat: 'radio',
    price: 25, stock: 66,
    tagline: 'The ESP32-S3 + SX1262 board most Meshtastic nodes are built on.',
    about: 'A tiny board with everything a mesh node needs: an ESP32-S3, a Semtech SX1262 LoRa radio for 863–928 MHz, a 0.96" OLED and a battery connector with charging. Flash Meshtastic from the browser in two minutes, or use it as a general LoRa development board.',
    jobs: ['mesh', 'build'],
    chip: 'ESP32-S3',
    bands: [[863e6, 928e6, 'trx'], [2.4e9, 2.4835e9, 'trx']],
    specs: { 'MCU': 'ESP32-S3FN8', 'LoRa': 'SX1262, 863–928 MHz', 'Display': '0.96" OLED, 128 × 64', 'Power': 'Li-Po charger, 3.7 V', 'Pins': '36, 2.54 mm', 'Connector': 'USB-C, IPEX' },
    box: ['Board', 'Spring antenna', 'Pin headers (unsoldered)'],
    size: [51, 25],
    draw: [
      ['body', 0, 0, 51, 25, 1.5, 'pcb'],
      ['pins', 3, 1.4, 18, 2.54, 'h'],
      ['pins', 3, 23.6, 18, 2.54, 'h'],
      ['screen', 14, 5, 24, 13, 1, 'oled'],
      ['port', 0, 9, 3, 7],
      ['btn', 44, 9.5, 1.5], ['btn', 44, 15.5, 1.5]
    ]
  },
  {
    id: 'bus-pirate-5', sku: 'TP-0401', name: 'Bus Pirate 5', maker: 'Dangerous Prototypes', cat: 'bench',
    price: 69, stock: 11,
    tagline: 'One probe for UART, I²C, SPI, 1-Wire and more, with a screen that shows every pin.',
    about: 'Plug Bus Pirate 5 into a terminal and talk to almost any chip on a board. Eight buffered IO pins work from 1 to 5 volts, a programmable power supply feeds the target with current limiting, and the colour screen shows the live voltage and function of every pin. Ideal for dumping SPI flash or finding a debug UART.',
    jobs: ['chips'],
    chip: 'RP2040',
    bands: [],
    specs: { 'MCU': 'RP2040', 'IO': '8 buffered pins, 1–5 V', 'Protocols': 'UART, I²C, SPI, 1-Wire, 2/3-wire, LED', 'Power supply': '1–5 V, current limited', 'Display': '2" IPS, 240 × 320', 'Storage': '1 GB flash for scripts', 'Connector': 'USB-C' },
    box: ['Bus Pirate 5 in case', 'Probe cable', 'USB-C cable'],
    size: [85, 60],
    draw: [
      ['body', 0, 0, 85, 60, 6, 'light'],
      ['screen', 8, 7, 30, 40, 2, 'lcd'],
      ['label', 46, 15, 'BUS PIRATE', 2.6],
      ['label', 46, 20, '5', 2.6],
      ['btn', 74, 35, 3.2],
      ['pins', 25.5, 54, 10, 3.6, 'h'],
      ['port', 70, 0, 8, 2.5]
    ]
  },
  {
    id: 'logic-8', sku: 'TP-0410', name: 'Logic Analyzer 8CH', maker: 'Testpoint basics', cat: 'bench',
    price: 15, stock: 120,
    tagline: 'Eight channels at 24 MHz for decoding serial buses in PulseView.',
    about: 'The cheapest useful tool on any electronics bench. This FX2-based analyzer captures eight digital channels at up to 24 MHz and works with the free sigrok / PulseView software, which decodes UART, SPI, I²C, CAN and dozens of other protocols. Pair it with a Bus Pirate and you can see as well as talk.',
    jobs: ['chips', 'build'],
    chip: 'CY7C68013A',
    bands: [],
    specs: { 'Channels': '8 digital', 'Sample rate': 'up to 24 MHz', 'Input': '0–5 V, TTL', 'Software': 'sigrok / PulseView', 'Decoders': '100+ protocols', 'Connector': 'Micro-USB, 10-pin header' },
    box: ['Analyzer', '10 test leads + hooks', 'USB cable'],
    size: [55, 27],
    draw: [
      ['body', 0, 0, 55, 27, 3, 'dark'],
      ['port', 0, 9, 3.5, 9],
      ['pins', 51, 2.4, 9, 2.54, 'v'],
      ['label', 9, 12.5, 'LOGIC  8CH', 2.4],
      ['label', 9, 17, '24 MHz', 1.8],
      ['leds', 44, 4, 1, 3]
    ]
  },
  {
    id: 'pico-2w', sku: 'TP-0420', name: 'Raspberry Pi Pico 2 W', maker: 'Raspberry Pi', cat: 'bench',
    price: 9, stock: 210,
    tagline: 'RP2350 with Wi-Fi and Bluetooth for nine francs. Buy three.',
    about: 'The Pico 2 W is the default microcontroller for small projects: an RP2350 with dual Arm and RISC-V cores, 4 MB flash, and an Infineon radio for Wi-Fi and Bluetooth. Program it in MicroPython, C or Rust, and use the PIO blocks to speak protocols no other chip at this price can.',
    jobs: ['build', 'chips'],
    chip: 'RP2350',
    bands: [[2.4e9, 2.4835e9, 'trx']],
    specs: { 'MCU': 'RP2350, 150 MHz dual core', 'Memory': '520 KB SRAM, 4 MB flash', 'Wireless': 'CYW43439, Wi-Fi 4 + BT 5.2', 'GPIO': '26 pins, 3 PIO blocks', 'Size': '51 × 21 mm', 'Connector': 'Micro-USB' },
    box: ['Pico 2 W (without headers)'],
    size: [51, 21],
    draw: [
      ['body', 0, 0, 51, 21, 1.2, 'pcb'],
      ['pins', 1.6, 1.2, 20, 2.54, 'h'],
      ['pins', 1.6, 19.8, 20, 2.54, 'h'],
      ['port', 0, 7, 3, 7],
      ['chip', 18, 6.5, 8, 8, 'RP2350'],
      ['plate', 31, 5, 13, 11, 0.6],
      ['btn', 11, 10.5, 1.6]
    ]
  },
  {
    id: 'pinecil-v2', sku: 'TP-0430', name: 'Pinecil V2', maker: 'Pine64', cat: 'bench',
    price: 32, stock: 48,
    tagline: 'A 88 W USB-C soldering iron that heats up in under ten seconds.',
    about: 'Pinecil runs from any USB-C PD charger and gets to soldering temperature faster than most stations. A small OLED shows the tip temperature, two buttons set it, and the open source IronOS firmware adds sleep, boost and motion detection. It fits in a pencil case, which makes it the iron you actually take along.',
    jobs: ['build'],
    chip: 'BL706',
    bands: [[2.4e9, 2.4835e9, 'trx']],
    specs: { 'Power': 'up to 88 W, USB-C PD / DC 12–28 V', 'Heat-up': '< 10 s to 300 °C', 'Range': '100–450 °C', 'MCU': 'BL706 RISC-V, BLE', 'Display': '0.69" OLED', 'Firmware': 'IronOS (open source)', 'Tips': 'TS100-compatible' },
    box: ['Pinecil V2', 'Short tip (TS-BC2)', 'Hex key'],
    size: [183, 18],
    draw: [
      ['tip', 0, 9, 32],
      ['body', 32, 1, 151, 16, 8, 'dark'],
      ['grip', 40, 2.5, 44, 13, 11],
      ['screen', 99, 5, 15, 8, 1, 'oled'],
      ['rbtn', 120, 5.5, 6, 7, 2], ['rbtn', 129, 5.5, 6, 7, 2],
      ['port', 180, 6, 3, 6]
    ]
  }
];

/* Flat-lay on the home bench: [id, x, y] in mm */
TP.bench = {
  w: 394, h: 234,
  items: [
    ['pinecil-v2', 12, 12], ['rtl-sdr-v4', 210, 10], ['pico-2w', 312, 13],
    ['flipper-zero', 12, 46], ['t-embed-cc1101', 124, 48], ['hackrf-one', 246, 48],
    ['cardputer', 12, 100], ['chameleon-ultra', 108, 98], ['logic-8', 175, 96],
    ['heltec-v3', 176, 134], ['pm3-rdv4', 108, 164], ['t-deck', 252, 142],
    ['bus-pirate-5', 12, 164]
  ]
};

TP.byId = function (id) { return TP.products.find(function (p) { return p.id === id; }); };

/* Use-case objects for the hero: the things each device talks to. Same drawing system, true scale. */
TP.props = {
  card: { name: 'MIFARE card', size: [85.6, 54], draw: [
    ['body', 0, 0, 85.6, 54, 3.2, 'light'],
    ['coil', 5, 5, 75.6, 44, 3, 1.5],
    ['chip', 62, 21, 9, 9, ''],
    ['label', 7, 49, 'ISO 14443A', 2.2]
  ] },
  fob: { name: '125 kHz key fob', size: [32, 46], draw: [
    ['path', 'M16 1.5C9 1.5 6 6 6 11 6 13 3 16 2 20 0 27 1 34 6 39 10 43 13 44.5 16 44.5 19 44.5 22 43 26 39 31 34 32 27 30 20 29 16 26 13 26 11 26 6 23 1.5 16 1.5Z', 'b-body'],
    ['hole', 16, 8, 2.6],
    ['disc', 16, 29, 9.5],
    ['ccoil', 16, 29, 7.6, 3, 1.1]
  ] },
  remote: { name: '433 MHz remote', size: [36, 66], draw: [
    ['ring', 18, 7, 6.2],
    ['body', 1, 13, 34, 52, 8, 'dark'],
    ['btn', 11, 28, 4.2], ['btn', 25, 28, 4.2], ['btn', 11, 42, 4.2], ['btn', 25, 42, 4.2],
    ['leds', 18, 19, 1, 3],
    ['label', 9.5, 58, '433.92', 2.4]
  ] },
  tag: { name: 'NTAG215 sticker', size: [30, 30], draw: [
    ['disc', 15, 15, 14.5, 'light'],
    ['ccoil', 15, 15, 12, 4, 1.2],
    ['chip', 12.6, 12.6, 4.8, 4.8, '']
  ] },
  cable: { name: 'USB-C cable', size: [120, 54], draw: [
    ['wire', 'M2 46C30 46 34 10 62 10S96 40 104 26'],
    ['plug', 102, 21, 16, 9, -40]
  ] },
  antenna: { name: 'Telescopic antenna', size: [140, 10], draw: [
    ['sma', 0, 5, 'r', 9],
    ['rod', 9, 5, 131]
  ] },
  sensor: { name: '433 MHz weather sensor', size: [44, 70], draw: [
    ['body', 0, 0, 44, 70, 6, 'light'],
    ['screen', 6, 8, 32, 22, 2, 'oled'],
    ['label', 8, 40, 'TEMP  21.4', 2.4],
    ['label', 8, 46, 'HUM   48 %', 2.4],
    ['ribs', 8, 54, 28, 10, 8]
  ] }
};

/* Hero scenes: product + objects on a stage of 280 x 190 mm.
   props: [prop, x, y, rotation, label, anchor on product as fraction [fx, fy]] */
TP.hero = [
  { id: 't-embed-cc1101', x: 96, y: 78, rot: -7,
    chips: ['ESP32-S3', 'CC1101 sub-GHz', 'PN532 NFC', 'Rotary encoder'],
    props: [
      ['remote', 22, 6, -14, '433 MHz remote — capture + replay', [0.35, 0.1]],
      ['tag', 222, 18, 0, 'NTAG sticker — read / write', [0.78, 0.15]],
      ['card', 190, 128, 13, 'MIFARE card — read UID', [0.62, 0.9]],
      ['cable', 6, 140, 0, 'USB-C — flash Bruce firmware', [0.02, 0.55]]
    ] },
  { id: 'chameleon-ultra', x: 116, y: 74, rot: 6,
    chips: ['nRF52840', '125 kHz + 13.56 MHz', '8 card slots', 'Bluetooth app'],
    props: [
      ['card', 34, 10, -10, 'Office badge — store in slot A', [0.15, 0.25]],
      ['fob', 222, 12, 16, '125 kHz fob — read + emulate', [0.85, 0.2]],
      ['tag', 206, 132, 0, 'NTAG sticker — clone', [0.8, 0.85]],
      ['card', 40, 128, 8, 'Gym card — store in slot B', [0.1, 0.8]]
    ] },
  { id: 'hackrf-one', x: 84, y: 60, rot: -4,
    chips: ['1 MHz – 6 GHz', 'TX + RX', '20 Msps', 'Open source'],
    props: [
      ['antenna', 24, 14, -6, 'ANT500 — 75 MHz to 1 GHz', [0.04, 0.5]],
      ['remote', 218, 8, 12, 'Garage remote — look at the signal', [0.95, 0.25]],
      ['sensor', 216, 112, -8, 'Weather sensor — decode with rtl_433', [0.92, 0.8]],
      ['cable', 34, 146, 0, 'USB — GNU Radio, SDR++', [0.25, 0.95]]
    ] }
];
