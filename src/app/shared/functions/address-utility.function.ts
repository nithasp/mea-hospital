import { AddressFormComponent } from "@shared/components/feature/address-block/address-form/address-form.component";

export function isValidAddressForm(addressFormComponent: AddressFormComponent | undefined): boolean {
	let isValid = true;

	/* handle address validation */
	/* if the user has not added at least one address, then trigger validation of form on save */
	let isAddressAdded = !!addressFormComponent?.locallyAddedAddresses?.length;
	if (!isAddressAdded) {
		addressFormComponent?.addressFormGroup.markAllAsTouched();
	}
	/* if the form is valid, then add value to the locally added list */
	if (addressFormComponent?.addressFormGroup.valid) {
		addressFormComponent?.addNewForm();
		isAddressAdded = true;
	} else if (isAddressAdded) {
		/* if user has already added items locally and form is partially filled, then the reset form to prevent partial data */
		addressFormComponent?.resetForm();
	}

	if (!isAddressAdded) {
		isValid = false;
	}
	return isValid;
}
