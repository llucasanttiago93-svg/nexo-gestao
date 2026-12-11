import { useCallback, useEffect } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { useCepAutofill } from "@/hooks/useCepAutofill";
import { EMPTY_CUSTOMER } from "@/features/customers/components/customer-form/customer-form.fields";
import { customerSchema } from "@/features/customers/customers.schema";

import type { CustomerInput } from "@/features/customers/customers.types";
import type { CepAddress } from "@/lib/viacep";

/** Formulário do cliente: valores iniciais e endereço preenchido pelo CEP. */
export function useCustomerForm(initialValues?: CustomerInput) {
  const form = useForm<CustomerInput>({
    resolver: zodResolver(customerSchema),
    defaultValues: initialValues ?? EMPTY_CUSTOMER,
  });

  const { reset, setValue, getValues, control } = form;

  useEffect(() => {
    if (initialValues) reset(initialValues);
  }, [initialValues, reset]);

  const fillAddress = useCallback(
    (address: CepAddress) => {
      const options = { shouldDirty: true, shouldValidate: true };
      setValue("cityCode", address.cityCode, options);
      setValue("city", address.city, options);
      setValue("state", address.state, options);
      if (!getValues("address")) setValue("address", address.street, options);
      if (!getValues("neighborhood")) setValue("neighborhood", address.district, options);
    },
    [setValue, getValues],
  );

  const zipCode = useWatch({ control, name: "zipCode" });
  useCepAutofill(zipCode, fillAddress);

  return form;
}
