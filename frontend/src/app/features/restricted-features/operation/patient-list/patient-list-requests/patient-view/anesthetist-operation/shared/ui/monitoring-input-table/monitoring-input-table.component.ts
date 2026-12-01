import { CommonModule } from "@angular/common";
import {
	AfterViewInit,
	ChangeDetectionStrategy,
	ChangeDetectorRef,
	Component,
	Input,
	OnInit,
	ViewChild,
	inject
} from "@angular/core";
import { FormBuilder, FormGroup, ReactiveFormsModule } from "@angular/forms";
import { TRANSLOCO_SCOPE, TranslocoModule, TranslocoService } from "@jsverse/transloco";
import { InputTextComponent } from "@ui/controls/input-text/input-text.component";
import { MatTable, MatTableModule } from "@angular/material/table";
import { InputTimeComponent } from "@ui/controls/input-time/input-time.component";
import { BehaviorSubject } from "rxjs";
import { IMonitoringInputTableForm, MonitoringInputTableForm } from "../models/forms";
import { IFixedRowColumnInputTable, IMonitoringInputTableInput } from "../models/common";
import { MONITORING_INPUT_TABLE_TOKEN } from "./monitoring-input-table.token";
import { SumArrayNumberPipe } from "@shared/pipes/sum-array-number.pipe";
import { ButtonComponent } from "@ui/button/button.component";
import { IconComponent } from "@ui/icon/icon.component";
import { MatMenuModule } from "@angular/material/menu";

@Component({
	selector: "app-monitoring-input-table",
	templateUrl: "./monitoring-input-table.component.html",
	styleUrls: ["./monitoring-input-table.component.scss"],
	standalone: true,
	imports: [
		CommonModule,
		InputTextComponent,
		ReactiveFormsModule,
		TranslocoModule,
		MatTableModule,
		InputTimeComponent,
		SumArrayNumberPipe,
		ButtonComponent,
		IconComponent,
		MatMenuModule
	],
	changeDetection: ChangeDetectionStrategy.Default,
	providers: [
		{ provide: TRANSLOCO_SCOPE, useValue: "opd" },
		{
			provide: MONITORING_INPUT_TABLE_TOKEN,
			useExisting: MonitoringInputTableComponent
		}
	]
})
export class MonitoringInputTableComponent
	implements OnInit, IFixedRowColumnInputTable<FormGroup<IMonitoringInputTableForm>["value"]>
{
	// @Input("data") set data(value: IMonitoringInputTableInput | undefined) {
	// 	if (value?.times.length) {
	// 		this._initializeForm(value);
	// 	}
	// }
	@Input() data: IMonitoringInputTableInput | undefined;
	@Input({ required: true }) tableName: string;
	@Input() defaultColumnSize: number = 5;
	@Input() defaultRowSize: number = 1;

	@ViewChild(MatTable) private _matTable: MatTable<any>;
	protected monitoringInputTableForm: FormGroup<IMonitoringInputTableForm>;

	private _displayedColumnSubject$: BehaviorSubject<string[]> = new BehaviorSubject([] as string[]);
	private _monitoringInputTableFormClass: MonitoringInputTableForm;
	private _columnSize: number;
	private _rowSize: number;

	constructor(private _fb: FormBuilder, private _cdr: ChangeDetectorRef) {}

	ngOnInit(): void {
		this._columnSize = this.data?.times.length ? this.data?.times.length + 2 : this.defaultColumnSize;
		this._rowSize = this.data?.dataList.length ? this.data?.dataList.length : this.defaultRowSize;

		this._monitoringInputTableFormClass = new MonitoringInputTableForm(this._rowSize, this._columnSize);
		this.monitoringInputTableForm = this._fb.group<IMonitoringInputTableForm>(this._monitoringInputTableFormClass);
		this._generateDisplayedColumns(this._columnSize);

		if (this.data) {
			this._initializeFormValue(this.data);
		}
	}

	addColumn(): void {
		this._columnSize++;
		this._monitoringInputTableFormClass.addNewColumn();
		this._generateDisplayedColumns(this._columnSize);
	}

	addRow(): void {
		this._rowSize++;
		this._monitoringInputTableFormClass.addNewRow(this._columnSize);
		this._matTable.renderRows();
	}

	getFormValue(): Partial<{
		times: (string | null)[];
		intakes: Partial<{ intake: string | null; values: (number | null)[]; totalFluid: number | null }>[];
	}> {
		return this.monitoringInputTableForm.value;
	}

	protected deleteRow(index: number): void {
		this.monitoringInputTableForm.controls.dataList.removeAt(index);
		this._matTable.renderRows();
	}

	get displayedColumns$() {
		return this._displayedColumnSubject$.asObservable();
	}

	get dataSource() {
		return this.monitoringInputTableForm.controls.dataList.controls;
	}

	private _generateDisplayedColumns(columnSize: number) {
		const columns: string[] = [];

		for (let i = 0; i < columnSize; i++) {
			columns.push(i.toString());
		}

		this._displayedColumnSubject$.next([...columns, "action"]);
	}

	private _initializeFormValue(monitoringData: IMonitoringInputTableInput): void {
		for (let i = 0; i < monitoringData.times.length; i++) {
			this.monitoringInputTableForm.controls.times.at(i).setValue(monitoringData.times[i]);
		}

		for (let i = 0; i < monitoringData.dataList.length; i++) {
			this.monitoringInputTableForm.controls.dataList.at(i).setValue({
				data: monitoringData.dataList[i].data,
				values: monitoringData.dataList[i].values
			});
		}
	}
}
