import { CommonModule } from "@angular/common";
import {
	AfterViewInit,
	ChangeDetectionStrategy,
	Component,
	Input,
	OnInit,
	QueryList,
	ViewChildren
} from "@angular/core";
import { MonitoringInputTableComponent } from "../monitoring-input-table/monitoring-input-table.component";
import { MONITORING_INPUT_TABLE_TOKEN } from "../monitoring-input-table/monitoring-input-table.token";
import {
	IFixedRowColumnInputTable,
	IIntakeAndOutputInputTable,
	IIntakeAndOutputInputTableInput
} from "../models/common";
import { FormGroup } from "@angular/forms";
import { IMonitoringInputTableForm } from "../models/forms";
import { IconComponent } from "@ui/icon/icon.component";
import { ButtonComponent } from "@ui/button/button.component";
import { INTAKE_AND_OUTPUT_INPUT_TABLE_TOKEN } from "./intake-and-output-input-table.token";

@Component({
	selector: "app-intake-and-output-input-table",
	templateUrl: "./intake-and-output-input-table.component.html",
	styleUrls: ["./intake-and-output-input-table.component.scss"],
	standalone: true,
	changeDetection: ChangeDetectionStrategy.OnPush,
	imports: [CommonModule, MonitoringInputTableComponent, IconComponent, ButtonComponent],
	providers: [
		{
			provide: INTAKE_AND_OUTPUT_INPUT_TABLE_TOKEN,
			useExisting: IntakeAndOutputInputTableComponent
		}
	]
})
export class IntakeAndOutputInputTableComponent
	implements AfterViewInit, IIntakeAndOutputInputTable<FormGroup<IMonitoringInputTableForm>["value"]>
{
	@Input() data: IIntakeAndOutputInputTableInput | null;
	@ViewChildren(MONITORING_INPUT_TABLE_TOKEN) private _monitoringInputTables: QueryList<
		IFixedRowColumnInputTable<FormGroup<IMonitoringInputTableForm>["value"]>
	>;

	private _intakeTable: IFixedRowColumnInputTable<FormGroup<IMonitoringInputTableForm>["value"]>;
	private _outputTable: IFixedRowColumnInputTable<FormGroup<IMonitoringInputTableForm>["value"]>;

	constructor() {}

	getIntakeFormValue(): Partial<{
		times: (string | null)[];
		dataList: Partial<{ data: string | null; values: (number | null)[] }>[];
	}> {
		return this._intakeTable.getFormValue();
	}

	getOutputFormValue(): Partial<{
		times: (string | null)[];
		dataList: Partial<{ data: string | null; values: (number | null)[] }>[];
	}> {
		return this._outputTable.getFormValue();
	}

	addTimeSlot(): void {
		this._intakeTable.addColumn();
		this._outputTable.addColumn();
	}

	ngAfterViewInit(): void {
		this._intakeTable = this._monitoringInputTables.get(0)!;
		this._outputTable = this._monitoringInputTables.get(1)!;
	}

	protected onAddFluidAndBlood(): void {
		this._intakeTable.addRow();
	}

	protected onAddFluid(): void {
		this._outputTable.addRow();
	}
}
