import { FormArray, FormControl, FormGroup } from "@angular/forms";

export interface IMonitoringInputTableForm {
	times: FormArray<FormControl<string | null>>;
	dataList: FormArray<FormGroup<IMonitoringInputTableIntakeForm>>;
}

export interface IMonitoringInputTableIntakeForm {
	data: FormControl<string | null>;
	values: FormArray<FormControl<number | null>>;
	// totalFluid: FormControl<number | null>;
}
export class MonitoringInputTableForm implements IMonitoringInputTableForm {
	times = new FormArray<FormControl<string | null>>([]);
	dataList = new FormArray<FormGroup<IMonitoringInputTableIntakeForm>>([]);

	constructor(rowSize: number, columnSize: number) {
		for (let i = 0; i < rowSize; i++) {
			this.addNewRow(columnSize);
		}

		for (let i = 0; i < columnSize; i++) {
			if (i > 0 && i < columnSize - 1) {
				this.times.push(new FormControl(null));
			}
		}
	}

	addNewColumn(): void {
		this.times.push(new FormControl(null));
		for (let i = -1; i < this.dataList.length - 1; i++) {
			this.dataList.at(i).controls.values.push(new FormControl(null));
		}
	}

	addNewRow(columnSize: number): void {
		this.dataList.push(
			new FormGroup<IMonitoringInputTableIntakeForm>({
				data: new FormControl(null),
				values: new FormArray<FormControl<number | null>>([])
				// totalFluid: new FormControl(null)
			})
		);

		while (this.dataList.at(-1).controls.values.length < columnSize - 2) {
			this.dataList.at(-1).controls.values.push(new FormControl(null));
		}
		this.dataList.updateValueAndValidity();
	}
}
