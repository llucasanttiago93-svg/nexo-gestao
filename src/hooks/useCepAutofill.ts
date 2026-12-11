import { useEffect, useRef } from "react";

import { fetchCepAddress, type CepAddress } from "@/lib/viacep";

/**
 * Quando o CEP fica completo (8 números), busca o endereço e chama `onFound`.
 * Cada CEP é buscado uma vez só.
 */
export function useCepAutofill(zipCode: string | undefined, onFound: (address: CepAddress) => void) {
  const lastLookup = useRef<string | null>(null);
  const callback = useRef(onFound);

  useEffect(() => {
    callback.current = onFound;
  }, [onFound]);

  useEffect(() => {
    const digits = (zipCode ?? "").replace(/\D/g, "");
    if (digits.length !== 8 || digits === lastLookup.current) return;

    lastLookup.current = digits;
    let active = true;

    fetchCepAddress(digits).then((address) => {
      if (active && address) callback.current(address);
    });

    return () => {
      active = false;
    };
  }, [zipCode]);
}
