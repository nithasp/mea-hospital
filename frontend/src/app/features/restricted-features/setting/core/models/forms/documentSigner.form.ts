import { FormControl, Validators } from "@angular/forms";

import { DocumentSignerViewModel } from "../views/documentSigner.view";

interface IDocumentSignerForm {
	workTypeId: FormControl<number | null> | number | null;
	name: FormControl<string> | string;
	position: FormControl<string> | string;
	phoneNumber: FormControl<string | null> | string | null;
}

export class DocumentSignerForm implements IDocumentSignerForm {
	id = new FormControl<number | null>(null, { nonNullable: true });

	workTypeId = new FormControl<number | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
	name = new FormControl<string>("", {
		validators: [Validators.required],
		nonNullable: true
	});
	position = new FormControl<string>("", {
		validators: [Validators.required],
		nonNullable: true
	});

	phoneNumber = new FormControl<string | null>(null);
}

export class DocumentSignerFormModel implements IDocumentSignerForm {
	id: number | null;
	workTypeId: number;
	name: string;
	position: string;
	phoneNumber: string;

	static mapFromViewModel(viewData: DocumentSignerViewModel): DocumentSignerFormModel {
		const formData = new DocumentSignerFormModel();
		formData.id = viewData.id;
		formData.workTypeId = viewData.workTypeId;
		formData.name = viewData.name;
		formData.position = viewData.position;
		formData.phoneNumber = viewData.phoneNumber;
		return formData;
	}
}
