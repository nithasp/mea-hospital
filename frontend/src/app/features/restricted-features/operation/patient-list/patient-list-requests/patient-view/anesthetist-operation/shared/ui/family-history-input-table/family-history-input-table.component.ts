import { CommonModule } from "@angular/common";
import { ChangeDetectionStrategy, ChangeDetectorRef, Component, Input, OnInit } from "@angular/core";
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule } from "@angular/forms";
import { InputTextComponent } from "@ui/controls/input-text/input-text.component";
import { TableBaseComponent } from "@ui/tables/table-base/table-base.component";
import { FamilyHistoryInputTableForm } from "./models/forms";
import { IconComponent } from "@ui/icon/icon.component";
import { ButtonComponent } from "@ui/button/button.component";
import { trackByIndex } from "@shared/functions";
import { IFamilyHistoryInputTableInput, IInputTable } from "../models/common";
import { FAMILY_HISTORY_INPUT_TABLE_TOKEN } from "./family-history-input-table.token";

@Component({
	selector: "app-family-history-input-table",
	templateUrl: "./family-history-input-table.component.html",
	styleUrls: ["./family-history-input-table.component.scss"],
	standalone: true,
	imports: [CommonModule, TableBaseComponent, ReactiveFormsModule, InputTextComponent, IconComponent, ButtonComponent],
	changeDetection: ChangeDetectionStrategy.OnPush,
	providers: [
		{
			provide: FAMILY_HISTORY_INPUT_TABLE_TOKEN,
			useExisting: FamilyHistoryInputTableComponent
		}
	]
})
export class FamilyHistoryInputTableComponent
	implements OnInit, IInputTable<FormGroup<FamilyHistoryInputTableForm>["value"]["diseaseList"]>
{
	@Input("data") set data(value: IFamilyHistoryInputTableInput) {
		if (value.diseaseList.length) {
			this._initializeForm(value.diseaseList);
		}
	}

	protected familyHistoryInputTableForm: FormGroup<FamilyHistoryInputTableForm> = this._fb.nonNullable.group(
		new FamilyHistoryInputTableForm()
	);

	protected readonly columns: string[] = ["#", "Past Disease", ""];
	protected readonly trackByIndex = trackByIndex;

	constructor(private _fb: FormBuilder) {}

	getFormValue(): string[] | undefined {
		return this.familyHistoryInputTableForm.value.diseaseList?.slice();
	}

	ngOnInit() {
    this.onAddNewItem();
  }

	protected onAddNewItem(): void {
		this.familyHistoryInputTableForm.controls.diseaseList.push(new FormControl());
	}

	protected removeHistory(index: number): void {
		this.familyHistoryInputTableForm.controls.diseaseList.removeAt(index);
	}

	private _initializeForm(diseaseList: string[]): void {
		this.familyHistoryInputTableForm.controls.diseaseList.clear();

		for (const disease of diseaseList) {
			this.familyHistoryInputTableForm.controls.diseaseList.controls.push(this._fb.nonNullable.control(disease));
		}

		this.familyHistoryInputTableForm.controls.diseaseList.updateValueAndValidity();
	}
}
