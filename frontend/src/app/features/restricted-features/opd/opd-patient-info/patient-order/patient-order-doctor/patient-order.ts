import { FormControl } from "@angular/forms";

export interface IPatientOrderDoctor {
	form(): {
		onBehalfControl: FormControl<boolean>;
		doctorControl: FormControl<string>;
	};
}
