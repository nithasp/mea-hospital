import { CommonModule } from "@angular/common";
import { ChangeDetectionStrategy, Component, Input, OnInit } from "@angular/core";
import { FormBuilder, FormGroup, ReactiveFormsModule } from "@angular/forms";
import { InputRadioComponent } from "@ui/controls/input-radio/input-radio.component";
import { IRadio } from "@ui/controls/input-radio/input-radio.interfaces";
import { InputTextComponent } from "@ui/controls/input-text/input-text.component";
import { TableBaseComponent } from "@ui/tables/table-base/table-base.component";
import { ISystemicEvaluationInputTableForm, SystemicEvaluationInputTableForm } from "../models/forms";
import { IInputTable, ISystemicEvaluationInputTableInput } from "../models/common";
import { SYSTEMIC_EVALUATION_INPUT_TABLE_TOKEN } from "./systemic-evaluation-input-table.token";

@Component({
	selector: "app-systemic-evaluation-input-table",
	templateUrl: "./systemic-evaluation-input-table.component.html",
	styleUrls: ["./systemic-evaluation-input-table.component.scss"],
	standalone: true,
	imports: [
		CommonModule,
		TableBaseComponent,
		ReactiveFormsModule,
		InputTextComponent,
		InputRadioComponent,
		ReactiveFormsModule
	],
	changeDetection: ChangeDetectionStrategy.OnPush,
	providers: [{ provide: SYSTEMIC_EVALUATION_INPUT_TABLE_TOKEN, useExisting: SystemicEvaluationInputTableComponent }]
})
export class SystemicEvaluationInputTableComponent
	implements IInputTable<FormGroup<ISystemicEvaluationInputTableForm>["value"]>
{
	@Input("data") set data(value: ISystemicEvaluationInputTableInput | null) {
		if (value) {
			this._initializeForm(value);
		}
	}

	protected systemicEvaluationInputTableForm: FormGroup<ISystemicEvaluationInputTableForm> = this._fb.group(
		new SystemicEvaluationInputTableForm()
	);

	protected readonly systemicEvaluationStatus: IRadio[] = [
		{
			value: true,
			label: ""
		},
		{
			value: false,
			label: ""
		}
	];

	constructor(private _fb: FormBuilder) {}

	getFormValue(): Partial<{
		respiratoryStatus: boolean | null;
		respiratoryAbnormalDescription: string | null;
		cardiovascularStatus: boolean | null;
		cardiovascularDescriptionAbnormalDescription: string | null;
		neurologicStatus: boolean | null;
		neurologicAbnormalDescription: string | null;
		eyeEntStatus: boolean | null;
		eyeEntAbnormalDescription: string | null;
		giStatus: boolean | null;
		giAbnormalDescription: string | null;
		genitourinaryStatus: boolean | null;
		genitourinaryAbnormalDescription: string | null;
		endocrineAndMedtabolicStatus: boolean | null;
		endocrineAndMedtabolicAbnormalDescription: string | null;
		skinAndBreastStatus: boolean | null;
		skinAndBreastAbnormalDescription: string | null;
		immunologyAndHematologyStatus: boolean | null;
		immunologyAndHematologyAbnormalDescription: string | null;
	}> {
		return this.systemicEvaluationInputTableForm.value;
	}

	private _initializeForm(value: ISystemicEvaluationInputTableInput): void {
		this.systemicEvaluationInputTableForm.reset();
		this.systemicEvaluationInputTableForm.patchValue(SystemicEvaluationInputTableForm.mapFromInput(value));
    this.systemicEvaluationInputTableForm.updateValueAndValidity();
	}
}
