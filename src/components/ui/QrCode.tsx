import { useEffect, useState } from "react";
import { toDataURL } from "qrcode";

interface QrCodeProps {
  value: string;
  label: string;
  size?: number;
}

/** Desenha um QR Code para o texto informado. */
export function QrCode({ value, label, size = 220 }: QrCodeProps) {
  const [image, setImage] = useState<{ value: string; url: string } | null>(null);

  useEffect(() => {
    let active = true;
    toDataURL(value, { width: size, margin: 1, errorCorrectionLevel: "M" })
      .then((url) => {
        if (active) setImage({ value, url });
      })
      .catch(() => {
        if (active) setImage(null);
      });
    return () => {
      active = false;
    };
  }, [value, size]);

  if (!image || image.value !== value) {
    return <div className="animate-pulse rounded-lg bg-slate-100" style={{ width: size, height: size }} />;
  }

  return <img src={image.url} alt={label} width={size} height={size} className="rounded-lg border border-slate-200" />;
}
