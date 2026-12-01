import { isArray } from "lodash";

import { FormControl } from "@angular/forms";
import { IAttachment } from "@shared/models/interfaces/http/IAttachment";

export function addFile(imageId: string | null, control: FormControl<Array<string> | null>) {
	const values = control.value;
	if (Array.isArray(values)) {
		values.push(imageId as string);
	}
	control.patchValue(values);
	control.updateValueAndValidity();
}

export function removeFile(
	imageId: string,
	deletedItemsControl: FormControl<Array<string> | null>,
	savedItemsControl: FormControl<Array<IAttachment>>,
	localItemsControl: FormControl<Array<string> | null>
) {
	const locallyAddedItems = localItemsControl.value as string[];
	const savedItems = isArray(savedItemsControl.value)
		? (savedItemsControl.value as IAttachment[])
		: savedItemsControl.value
		? [savedItemsControl.value]
		: [];
	const deletedItems = deletedItemsControl.value as string[];

	const localIndex = locallyAddedItems?.findIndex(id => id == imageId) ?? -1;
	if ((localIndex as number) > -1) {
		locallyAddedItems?.splice(localIndex as number, 1);
	}
	const index = savedItems?.length ? savedItems.findIndex(doc => doc.idUlid === imageId) : -1;
	if (index > -1) {
		if (!savedItems[index].isNotSaved) {
			deletedItems?.push(imageId as string);
		}
		savedItems.splice(index, 1);
	}
	localItemsControl.patchValue(locallyAddedItems);
	savedItemsControl.patchValue(savedItems);
	deletedItemsControl.patchValue(deletedItems);
	localItemsControl.updateValueAndValidity();
	savedItemsControl.updateValueAndValidity();
	deletedItemsControl.updateValueAndValidity();
}

export function base64ToBlob(base64String: string, mimeType: "image/jpeg" | "image/png" | "application/pdf" | "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" = "image/jpeg"): Blob {
	const byteCharacters = atob(base64String.split(",")[1] ?? base64String);
	const byteNumbers = new Uint8Array(byteCharacters.length);
	for (let i = 0; i < byteCharacters.length; i++) {
		byteNumbers[i] = byteCharacters.charCodeAt(i);
	}
	const byteArray = new Uint8Array(byteNumbers);
	return new Blob([byteArray], { type: mimeType });
}
