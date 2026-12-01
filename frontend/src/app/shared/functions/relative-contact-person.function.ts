import { RelationContactPersonFormComponent } from "@shared/components/feature/relation-contact-person-block/relation-contact-perosn-form/relation-contact-person-form.component";

export function isValidRelativeContactPersonForm(
	relationContactPersonFormComponent: RelationContactPersonFormComponent | undefined
): boolean {
	let isValid = true;

	let isRelativeContactPersonAdded = !!relationContactPersonFormComponent?.locallyAddedRelationContactPerson?.length;
	if (isRelativeContactPersonAdded) {
		relationContactPersonFormComponent?.relativeContactPersonForm.reset();
	} else {
		relationContactPersonFormComponent?.relativeContactPersonForm.markAllAsTouched();
		isValid = false;
	}

	if (!isRelativeContactPersonAdded) {
		isValid = false;
	}

	return isValid;
}
