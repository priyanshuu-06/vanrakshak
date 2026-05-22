# node2_gateway.py
# Forest Monitoring System — Node 2 (Receiver / Gateway)
# Raspberry Pi 5 — receives LoRa packets and saves to MongoDB
#
# Wiring (SPI pins):
#   LoRa VCC   → 3.3V    (Pin 1)
#   LoRa GND   → GND     (Pin 6)
#   LoRa SCK   → GPIO 11 (Pin 23)
#   LoRa MISO  → GPIO 9  (Pin 21)
#   LoRa MOSI  → GPIO 10 (Pin 19)
#   LoRa NSS   → GPIO 8  (Pin 24)
#   LoRa RST   → GPIO 22 (Pin 15)
#   LoRa DIO0  → GPIO 24 (Pin 18)
#
# Install (inside venv on receiver Pi):
#   sudo apt install liblgpio-dev swig -y
#   pip install lgpio spidev pymongo
#
# ─────────────────────────────────────────────────────────────
# IMPORTANT: This script saves to MongoDB database "forest_watch"
# collection "alerts". The Vanrakshak backend reads from this
# same database automatically.
#
# Make sure MongoDB is running on the Pi:
#   sudo systemctl start mongod
#
# Or point MONGO_URI to your remote MongoDB / Atlas instance.
# ─────────────────────────────────────────────────────────────

import json
import time
import spidev
import lgpio
from datetime import datetime
from pymongo import MongoClient
from pymongo.errors import ConnectionFailure, ServerSelectionTimeoutError

# ─────────────────────────────────────────────────
# CONFIG
# ─────────────────────────────────────────────────
LORA_RST_PIN  = 22
LORA_DIO0_PIN = 24

# Option A — MongoDB Atlas (cloud):
MONGO_URI = "mongodb+srv://priyanshupatil336_db_user:VcJUA5qG3YOYPVWO@vanrakshak.hijvwqg.mongodb.net/?appName=vanrakshak"

# Option B — remote server (where your Vanrakshak backend runs):
# MONGO_URI = "mongodb://YOUR_SERVER_IP:27017/"

# Option C — MongoDB Atlas:
# MONGO_URI = "mongodb+srv://username:password@cluster.mongodb.net/"

MONGO_DB  = "forest_watch"   # ← must match GATEWAY_MONGO_URI in backend .env
MONGO_COL = "alerts"         # ← must match Alert model collection name

# ─────────────────────────────────────────────────
# SHARED GPIO HANDLE
# ─────────────────────────────────────────────────
GPIO_H = lgpio.gpiochip_open(0)

# ─────────────────────────────────────────────────
# SX1278 REGISTER MAP
# ─────────────────────────────────────────────────
REG_FIFO                 = 0x00
REG_OP_MODE              = 0x01
REG_FRF_MSB              = 0x06
REG_FRF_MID              = 0x07
REG_FRF_LSB              = 0x08
REG_LNA                  = 0x0C
REG_FIFO_ADDR_PTR        = 0x0D
REG_FIFO_TX_BASE_ADDR    = 0x0E
REG_FIFO_RX_BASE_ADDR    = 0x0F
REG_FIFO_RX_CURRENT_ADDR = 0x10
REG_IRQ_FLAGS            = 0x12
REG_RX_NB_BYTES          = 0x13
REG_PKT_RSSI_VALUE       = 0x1A
REG_MODEM_CONFIG_1       = 0x1D
REG_MODEM_CONFIG_2       = 0x1E
REG_MODEM_CONFIG_3       = 0x26
REG_SYNC_WORD            = 0x39
REG_VERSION              = 0x42

MODE_LORA_SLEEP          = 0x80
MODE_LORA_STDBY          = 0x81
MODE_LORA_RX_CONTINUOUS  = 0x85

IRQ_RX_DONE_MASK         = 0x40
IRQ_CRC_ERROR_MASK       = 0x20


# ─────────────────────────────────────────────────
# SX1278 DRIVER
# ─────────────────────────────────────────────────
class SX1278Receiver:
    def __init__(self, gpio_handle, rst_pin, dio0_pin):
        self.h        = gpio_handle
        self.rst_pin  = rst_pin
        self.dio0_pin = dio0_pin

        lgpio.gpio_claim_output(self.h, self.rst_pin)
        lgpio.gpio_claim_input(self.h,  self.dio0_pin)

        self.spi = spidev.SpiDev()
        self.spi.open(0, 0)
        self.spi.max_speed_hz = 5_000_000
        self.spi.mode = 0

        self._reset()
        self._init()
        print("[OK] SX1278 receiver ready at 433 MHz — listening...")

    def _write(self, reg, val):
        self.spi.xfer2([reg | 0x80, val])

    def _read(self, reg):
        return self.spi.xfer2([reg & 0x7F, 0x00])[1]

    def _read_burst(self, reg, length):
        return self.spi.xfer2([reg & 0x7F] + [0x00] * length)[1:]

    def _reset(self):
        lgpio.gpio_write(self.h, self.rst_pin, 0)
        time.sleep(0.01)
        lgpio.gpio_write(self.h, self.rst_pin, 1)
        time.sleep(0.1)

    def _init(self):
        ver = self._read(REG_VERSION)
        if ver != 0x12:
            raise RuntimeError(
                f"SX1278 not found! Got 0x{ver:02X}, expected 0x12.\n"
                "Check: VCC=3.3V, GND, SCK=GPIO11, MISO=GPIO9, "
                "MOSI=GPIO10, NSS=GPIO8, RST=GPIO22"
            )
        self._write(REG_OP_MODE, MODE_LORA_SLEEP)
        time.sleep(0.01)

        # 433 MHz — must match sender node
        frf = int((433_000_000 / 32_000_000) * (1 << 19))
        self._write(REG_FRF_MSB, (frf >> 16) & 0xFF)
        self._write(REG_FRF_MID, (frf >> 8)  & 0xFF)
        self._write(REG_FRF_LSB,  frf        & 0xFF)

        self._write(REG_FIFO_TX_BASE_ADDR, 0x00)
        self._write(REG_FIFO_RX_BASE_ADDR, 0x00)
        self._write(REG_LNA, self._read(REG_LNA) | 0x03)

        # Must match sender node exactly
        self._write(REG_MODEM_CONFIG_1, 0x72)  # BW=125kHz, CR=4/5
        self._write(REG_MODEM_CONFIG_2, 0x74)  # SF=7, CRC on
        self._write(REG_MODEM_CONFIG_3, 0x04)  # AGC on
        self._write(REG_SYNC_WORD,      0x12)  # private network

        self._write(REG_OP_MODE, MODE_LORA_RX_CONTINUOUS)

    def check_received(self):
        """Non-blocking. Returns (payload_str, rssi_dBm) or (None, None)."""
        irq = self._read(REG_IRQ_FLAGS)
        if irq & IRQ_RX_DONE_MASK:
            self._write(REG_IRQ_FLAGS, 0xFF)
            if irq & IRQ_CRC_ERROR_MASK:
                print("[WARN] CRC error — packet discarded")
                self._write(REG_OP_MODE, MODE_LORA_RX_CONTINUOUS)
                return None, None

            nb_bytes     = self._read(REG_RX_NB_BYTES)
            current_addr = self._read(REG_FIFO_RX_CURRENT_ADDR)
            self._write(REG_FIFO_ADDR_PTR, current_addr)
            raw  = self._read_burst(REG_FIFO, nb_bytes)
            rssi = self._read(REG_PKT_RSSI_VALUE) - 164
            self._write(REG_OP_MODE, MODE_LORA_RX_CONTINUOUS)
            try:
                return bytes(raw).decode("utf-8").strip(), rssi
            except UnicodeDecodeError:
                print("[WARN] Could not decode packet")
                return None, None
        return None, None

    def close(self):
        self.spi.close()


# ─────────────────────────────────────────────────
# MONGODB
# ─────────────────────────────────────────────────
def connect_mongo(uri, db_name, col_name):
    try:
        client = MongoClient(uri, serverSelectionTimeoutMS=5000)
        client.admin.command("ping")
        collection = client[db_name][col_name]
        print(f"[MongoDB] Connected — db='{db_name}' col='{col_name}'")
        return collection
    except (ConnectionFailure, ServerSelectionTimeoutError) as e:
        print(f"[MongoDB] Connection failed: {e}")
        print("[MongoDB] Make sure MongoDB is running: sudo systemctl start mongod")
        return None


def save_to_mongo(collection, data: dict, rssi: int, raw: str):
    """
    Save alert to MongoDB in the exact format the Vanrakshak
    backend expects from forest_watch.alerts.
    """
    if collection is None:
        print("[MongoDB] Skipped — no connection")
        return

    fire  = bool(data.get("fire",  0))
    poach = bool(data.get("poach", 0))

    if fire and poach:
        alert_type = "FIRE_AND_POACHING"
    elif fire:
        alert_type = "FIRE"
    elif poach:
        alert_type = "POACHING"
    else:
        alert_type = "OK"

    document = {
        "received_at":  datetime.now(),
        "node_id":      data.get("node", "NODE_1"),
        "sender_ts":    data.get("ts",   ""),
        "fire":         fire,
        "poaching":     poach,
        "sensor_fire":  bool(data.get("s_fire", 0)),
        "model_fire":   bool(data.get("m_fire", 0)),
        "rssi_dbm":     rssi,
        "alert_type":   alert_type,
        "raw_payload":  raw,
    }

    try:
        result = collection.insert_one(document)
        print(f"[MongoDB] Saved ✓  id={result.inserted_id}  alert={alert_type}  rssi={rssi}dBm")
    except Exception as e:
        print(f"[MongoDB] Insert failed: {e}")


# ─────────────────────────────────────────────────
# MAIN
# ─────────────────────────────────────────────────
def main():
    lora       = SX1278Receiver(gpio_handle=GPIO_H, rst_pin=LORA_RST_PIN, dio0_pin=LORA_DIO0_PIN)
    collection = connect_mongo(MONGO_URI, MONGO_DB, MONGO_COL)

    print("\n[Vanrakshak Gateway] Running. Waiting for LoRa packets...")
    print("[Vanrakshak Gateway] Data will appear on dashboard automatically.")
    print("[Vanrakshak Gateway] Press Ctrl+C to stop.\n")

    packets_received = 0

    try:
        while True:
            payload, rssi = lora.check_received()
            if payload:
                packets_received += 1
                ts = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
                print("=" * 55)
                print(f"[{ts}]  Packet #{packets_received}")
                print(f"  Raw  : {payload}")
                print(f"  RSSI : {rssi} dBm")
                try:
                    data = json.loads(payload)
                    print(f"  Node : {data.get('node', '?')}")
                    print(f"  Fire : {'YES 🔥' if data.get('fire')  else 'no'}")
                    print(f"  Poach: {'YES 🚨' if data.get('poach') else 'no'}")
                    save_to_mongo(collection, data, rssi, payload)
                except json.JSONDecodeError:
                    print("  [WARN] Not valid JSON — saving raw")
                    save_to_mongo(collection, {"node": "UNKNOWN", "fire": 0, "poach": 0}, rssi, payload)
                print("=" * 55 + "\n")

            time.sleep(0.05)

    except KeyboardInterrupt:
        print(f"\n[INFO] Stopped. Total packets: {packets_received}")
    finally:
        lora.close()
        lgpio.gpiochip_close(GPIO_H)
        print("[INFO] Cleanup done.")


if __name__ == "__main__":
    main()
