import { FormControl, FormGroup } from "@angular/forms";

import { ConsultTransferViewModel } from "../view/consult-transfer.view";

interface IConsultTransferForm {
	id: FormControl<number | null> | number | null;
	is_active: FormControl<number | null> | number | null;
}

export class ConsultTransferForm implements IConsultTransferForm {
	id = new FormControl<number | null>(null);
	is_active = new FormControl<number | null>(1);
}

export class ConsultTransferFormModel {
	id: number;
	is_active: number;

	static mapFromViewModel(viewData: ConsultTransferViewModel): ConsultTransferFormModel {
		const formData = new ConsultTransferFormModel();

		formData.id = viewData.id;
		formData.is_active = viewData.is_active;

		return formData;
	}
}
