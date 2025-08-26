import { FormArray, FormControl, FormGroup } from "@angular/forms";
import { IMultiLevelCheckbox } from "./IMultiLevelCheckbox";

interface IMultiLevelCheckboxFormArray {
	selected_items: FormArray<FormGroup<MultiLevelCheckboxForm>> | MultiLevelCheckboxFormModel[] | null;
}

export class MultiLevelCheckboxFormArray implements IMultiLevelCheckboxFormArray {
	selected_items = new FormArray<FormGroup<MultiLevelCheckboxForm>>([]);
}

interface IMultiLevelCheckboxForm {
  parent_id: FormControl<number | string | null> | number | string | null;
  child_ids: FormControl<(number | string)[] | null> | (number | string)[] | null;
}

export class MultiLevelCheckboxForm implements IMultiLevelCheckboxForm {
  parent_id = new FormControl<number | string | null>(null);
  child_ids = new FormControl<(number | string)[] | null>([]);
}

export class MultiLevelCheckboxFormModel implements IMultiLevelCheckboxForm {
  parent_id: number | string; 
  child_ids: (number | string)[];

  static mapFromViewModel(viewData: IMultiLevelCheckbox): MultiLevelCheckboxFormModel {
		const formData = new MultiLevelCheckboxFormModel();

    formData.parent_id = viewData.id;
    formData.child_ids = viewData?.children.map(child => child.id) ?? [];

    return formData;
	}
}