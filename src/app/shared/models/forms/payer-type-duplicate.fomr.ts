import { FormControl, Validators } from "@angular/forms";
import { PayerType } from "@shared/enums/payer-duplication.enum";

interface IPayerTypeDuplicateFrom {
	payer_type: FormControl<string | null> | string | null;
	company_name: FormControl<string | null> | string | null;
	company_id: FormControl<number | null> | number | null;
}

export class PayerTypeDuplicateFrom implements IPayerTypeDuplicateFrom {
	payer_type = new FormControl<string | null>(PayerType.INSURANCE_MANAGEMENT, {
		validators: [Validators.required],
		nonNullable: true
	});
	company_name = new FormControl<string | null>(null, { validators: [Validators.required], nonNullable: true });
	company_id = new FormControl<number | null>(null, { validators: [Validators.required], nonNullable: true });
}
