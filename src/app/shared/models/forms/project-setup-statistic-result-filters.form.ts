import { FormControl } from "@angular/forms";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

import { IMasterData } from "../interfaces/base/IMasterData";

export interface IProjectSetupStatisticResultFilters {
	department: FormControl<Array<string> | null>;

	peCheckAll: FormControl<boolean | null>;
	peCheckeye: FormControl<number | null>;
	peCheckoral: FormControl<number | null>;
	peChecklung: FormControl<number | null>;
	peCheckekg: FormControl<number | null>;
	peCheckchestxray: FormControl<number | null>;
	peCheckinbody: FormControl<number | null>;
	projectId: FormControl<number | null>;
}

export class ProjectSetupStatisticResultForm implements IProjectSetupStatisticResultFilters {
	department: FormControl<Array<string> | null> = new FormControl(null);

	peCheckAll: FormControl<boolean | null> = new FormControl(null);
	peCheckeye: FormControl<number | null> = new FormControl(null);
	peCheckoral: FormControl<number | null> = new FormControl(null);
	peChecklung: FormControl<number | null> = new FormControl(null);
	peCheckekg: FormControl<number | null> = new FormControl(null);
	peCheckchestxray: FormControl<number | null> = new FormControl(null);
	peCheckinbody: FormControl<number | null> = new FormControl(null);

	projectId: FormControl<number | null> = new FormControl(null);
	// peCheckAll: FormControl<boolean | null> = new FormControl(null);
	// peCheckStatuses: FormArray<FormGroup<IMasterDataEnumTypeV2>> = new FormArray<FormGroup<IMasterDataEnumTypeV2>>([]);
}

export interface IMasterDataEnumType {
	metaData: FormControl<IMasterData | null>;
	checked: FormControl<boolean | null>;
}

export interface IMasterDataEnumTypeV2 {
	metaData: FormControl<AutoCompleteOption<string> | null>;
	checked: FormControl<boolean | null>;
}
export class MasterDataEnumTypeForm implements IMasterDataEnumType {
	metaData: FormControl<IMasterData | null> = new FormControl(null);
	checked: FormControl<boolean | null> = new FormControl(null);

	static mapFromViewModel(viewData: IMasterData) {
		const formData: IMasterDataEnumType = new MasterDataEnumTypeForm();

		formData.checked.setValue(false);
		formData.metaData.setValue(viewData);

		return formData;
	}
}
export class MasterDataEnumTypeFormV2 implements IMasterDataEnumTypeV2 {
	metaData: FormControl<AutoCompleteOption<string> | null> = new FormControl(null);
	checked: FormControl<boolean | null> = new FormControl(null);

	static mapFromViewModel(viewData: AutoCompleteOption<string>) {
		const formData: IMasterDataEnumTypeV2 = new MasterDataEnumTypeFormV2();

		formData.checked.setValue(false);
		formData.metaData.setValue(viewData);

		return formData;
	}
}
