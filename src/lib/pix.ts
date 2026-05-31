// PIX EMV payload generator following BACEN specification

function crc16(str: string): string {
  let crc = 0xffff;
  for (let i = 0; i < str.length; i++) {
    crc ^= str.charCodeAt(i) << 8;
    for (let j = 0; j < 8; j++) {
      if (crc & 0x8000) {
        crc = (crc << 1) ^ 0x1021;
      } else {
        crc <<= 1;
      }
      crc &= 0xffff;
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, "0");
}

function emvField(id: string, value: string): string {
  const len = value.length.toString().padStart(2, "0");
  return `${id}${len}${value}`;
}

export interface PixPayloadOptions {
  pixKey: string;
  amount?: number;
  merchantName: string;
  merchantCity: string;
  txid?: string;
  description?: string;
}

export function generatePixPayload(options: PixPayloadOptions): string {
  const {
    pixKey,
    amount,
    merchantName,
    merchantCity,
    txid = "***",
    description = "",
  } = options;

  const gui = emvField("00", "BR.GOV.BCB.PIX");
  const key = emvField("01", pixKey);
  const additionalInfo = description ? emvField("02", description.slice(0, 72)) : "";
  const merchantAccountInfo = emvField("26", gui + key + additionalInfo);

  const additionalDataField = emvField("62", emvField("05", txid.slice(0, 25)));

  let payload =
    emvField("00", "01") +
    emvField("01", "12") +
    merchantAccountInfo +
    emvField("52", "0000") +
    emvField("53", "986") +
    (amount ? emvField("54", amount.toFixed(2)) : "") +
    emvField("58", "BR") +
    emvField("59", merchantName.slice(0, 25)) +
    emvField("60", merchantCity.slice(0, 15)) +
    additionalDataField +
    "6304";

  payload += crc16(payload);
  return payload;
}
