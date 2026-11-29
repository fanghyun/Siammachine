export function formatTHB(amount: number): string {
  return new Intl.NumberFormat("th-TH", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount || 0);
}

export function formatNumber(num: number): string {
  return new Intl.NumberFormat("th-TH").format(num || 0);
}

export function formatDateThai(dateInput: Date | string | null | undefined): string {
  if (!dateInput) return "-";
  const date = typeof dateInput === "string" ? new Date(dateInput) : dateInput;
  return date.toLocaleDateString("th-TH", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export function formatDateTimeThai(dateInput: Date | string | null | undefined): string {
  if (!dateInput) return "-";
  const date = typeof dateInput === "string" ? new Date(dateInput) : dateInput;
  return date.toLocaleString("th-TH", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

// แปลงตัวเลขเป็นคำอ่านภาษาไทย (บาทถ้วน / สตางค์) สำหรับเอกสาร PDF
export function thaiBahtText(amount: number): string {
  if (isNaN(amount) || amount < 0) return "ศูนย์บาทถ้วน";
  const fixed = Math.round(amount * 100) / 100;
  const [intPart, decPart] = fixed.toFixed(2).split(".");

  const numText = ["ศูนย์", "หนึ่ง", "สอง", "สาม", "สี่", "ห้า", "หก", "เจ็ด", "แปด", "เก้า"];
  const unitText = ["", "สิบ", "ร้อย", "พัน", "หมื่น", "แสน", "ล้าน"];

  function convertInteger(numStr: string): string {
    if (parseInt(numStr, 10) === 0) return "";
    let result = "";
    const len = numStr.length;
    for (let i = 0; i < len; i++) {
      const digit = parseInt(numStr[i], 10);
      const pos = len - i - 1;
      const unitPos = pos % 6;

      if (digit !== 0) {
        if (unitPos === 0 && digit === 1 && len > 1 && i > 0 && numStr[i - 1] !== "0") {
          result += "เอ็ด";
        } else if (unitPos === 1 && digit === 2) {
          result += "ยี่";
        } else if (unitPos === 1 && digit === 1) {
          result += "";
        } else {
          result += numText[digit];
        }
        result += unitText[unitPos];
      }
      if (pos > 0 && unitPos === 0) {
        result += "ล้าน";
      }
    }
    return result;
  }

  const bahtStr = convertInteger(intPart);
  const satangVal = parseInt(decPart, 10);

  if (!bahtStr && satangVal === 0) return "ศูนย์บาทถ้วน";
  if (satangVal === 0) {
    return `${bahtStr}บาทถ้วน`;
  } else {
    const satangStr = convertInteger(decPart);
    return `${bahtStr ? bahtStr + "บาท" : ""}${satangStr}สตางค์`;
  }
}

export type VatType = "EXCLUSIVE" | "INCLUSIVE" | "NONE";

export function calculateVatBreakdown(rawLineTotal: number, vatType: VatType) {
  const roundedRaw = Math.round(rawLineTotal * 100) / 100;
  if (vatType === "EXCLUSIVE") {
    const subTotal = roundedRaw;
    const vatAmount = Math.round(subTotal * 0.07 * 100) / 100;
    const grandTotal = Math.round((subTotal + vatAmount) * 100) / 100;
    return { subTotal, vatAmount, grandTotal };
  } else if (vatType === "INCLUSIVE") {
    const grandTotal = roundedRaw;
    const subTotal = Math.round((grandTotal / 1.07) * 100) / 100;
    const vatAmount = Math.round((grandTotal - subTotal) * 100) / 100;
    return { subTotal, vatAmount, grandTotal };
  } else {
    return {
      subTotal: roundedRaw,
      vatAmount: 0,
      grandTotal: roundedRaw,
    };
  }
}
