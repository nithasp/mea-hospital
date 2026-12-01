import { CommonModule } from "@angular/common";
import {
	AfterViewInit,
	ChangeDetectionStrategy,
	ChangeDetectorRef,
	Component,
	Input,
	TemplateRef,
	ViewChild,
	inject
} from "@angular/core";
import { FormArray, FormBuilder, FormControl, FormGroup, ReactiveFormsModule } from "@angular/forms";
import { MatDialog } from "@angular/material/dialog";
import { TRANSLOCO_SCOPE, TranslocoModule, TranslocoService } from "@jsverse/transloco";
import { MODAL_WIDTH_XS, TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { IsEmptyPipe } from "@shared/pipes/is-empty.pipe";
import { ButtonComponent } from "@ui/button/button.component";
import { InputTextComponent } from "@ui/controls/input-text/input-text.component";
import { InputTextareaComponent } from "@ui/controls/input-textarea/input-textarea.component";
import { IconComponent } from "@ui/icon/icon.component";
import { PopoverModule } from "@ui/popover/popover.module";
import { GenericTableModule } from "@ui/tables/generic-table/generic-table.module";
import { CreateNewVitalSignModalComponent } from "./modals/create-new-vital-sign-dialog/create-new-vital-sign-modal.component";
import { BehaviorSubject, filter, of, take } from "rxjs";
import { ITableCellTemplate } from "@ui/tables/generic-table/model/generic-table.model";
import { ICreateNewVitalSignModalOutput, IInputTable, IVitalSignInputTableInput } from "../models/common";
import { VITAL_SIGN_INPUT_TABLE_TOKEN } from "./vital-sign-input-table.token";
import { AnesthetistOperationVitalSignForm, VitalSignInputTableForm } from "../models/forms";
import { InputTimeComponent } from "@ui/controls/input-time/input-time.component";

@Component({
	selector: "app-vital-sign-input-table",
	templateUrl: "./vital-sign-input-table.component.html",
	styleUrls: ["./vital-sign-input-table.component.scss"],
	imports: [
		CommonModule,
		GenericTableModule,
		InputTextComponent,
		IsEmptyPipe,
		ReactiveFormsModule,
		TranslocoModule,
		PopoverModule,
		ButtonComponent,
		IconComponent,
		InputTextareaComponent,
    InputTimeComponent
	],
	standalone: true,
	changeDetection: ChangeDetectionStrategy.OnPush,
	providers: [
		{ provide: TRANSLOCO_SCOPE, useValue: "opd" },
		{
			provide: VITAL_SIGN_INPUT_TABLE_TOKEN,
			useExisting: VitalSignInputTableComponent
		}
	]
})
export class VitalSignInputTableComponent
	implements AfterViewInit, IInputTable<FormGroup<VitalSignInputTableForm>["value"]["vitals"]>
{
	@Input("data") set data(value: IVitalSignInputTableInput) {
		if (value.vitalSignData.length) {
			this._initializeForm(value);
		}
	}

	@ViewChild("timeTemplate") private readonly _timeTemplateRef: TemplateRef<HTMLElement>;
	@ViewChild("inputTemplate") private readonly _inputTemplateRef: TemplateRef<HTMLElement>;
	@ViewChild("noteTemplate") private readonly _noteTemplateRef: TemplateRef<HTMLElement>;

	protected isLoading: boolean = false;
	protected columns: any[] = [];
	protected isEdit: boolean = false;
	protected isPopoverOpen: boolean = false;
	protected tableCellTemplate: ITableCellTemplate = {};

	protected readonly vitalSignInputTableForm: FormGroup<VitalSignInputTableForm>;

	private _isTranslocoReadySubject$: BehaviorSubject<boolean> = new BehaviorSubject(false);

	private readonly _translocoService: TranslocoService = inject(TranslocoService);
	private readonly _fb: FormBuilder = inject(FormBuilder);
	private readonly _cdr: ChangeDetectorRef = inject(ChangeDetectorRef);
	private readonly _matDialog: MatDialog = inject(MatDialog);

	constructor() {
		this.vitalSignInputTableForm = this._fb.group<VitalSignInputTableForm>(new VitalSignInputTableForm());
	}

	getFormValue():
		| Partial<{
				vitalSignId: number | null;
				time: string | null;
				systolic: number | null;
				pulseRate: number | null;
				temperature: number | null;
				respiratoryRate: number | null;
				o2Sat: number | null;
				spo2: number | null;
				note: string | null;
		  }>[]
		| undefined {
		return this.vitalSignInputTableForm.value.vitals?.slice();
	}

	protected get vitalsFormArray(): FormArray<FormGroup<AnesthetistOperationVitalSignForm>> {
		return this.vitalSignInputTableForm.controls.vitals;
	}

	protected get vitalsFormArrayValues() {
		return this.vitalsFormArray.getRawValue();
	}

	ngAfterViewInit(): void {
		setTimeout(() => {
			this._setTableConfig();
			this.tableCellTemplate = {
				time: this._timeTemplateRef,
				systolic: this._inputTemplateRef,
				pulseRate: this._inputTemplateRef,
				temperature: this._inputTemplateRef,
				respiratoryRate: this._inputTemplateRef,
				o2Sat: this._inputTemplateRef,
				spo2: this._inputTemplateRef,
				note: this._noteTemplateRef
			};
			this._isTranslocoReadySubject$.next(true);
			this._cdr.markForCheck();
		}, TABLE_LOAD_DELAY);
	}

	protected openInputDialog() {
		const dialogRef = this._matDialog.open<
			CreateNewVitalSignModalComponent,
			any,
			ICreateNewVitalSignModalOutput | undefined
		>(CreateNewVitalSignModalComponent, {
			autoFocus: false,
			width: MODAL_WIDTH_XS
		});

		dialogRef
			.afterClosed()
			.pipe(filter(Boolean))
			.subscribe(res => {
				this._addNewColumn(res.title!, res.unit!);
				this._cdr.markForCheck();
			});
	}

	protected getNote(note: any): void {
		this.isPopoverOpen = false;
		this.isEdit = false;
	}

	protected openNote(data: any): void {
		this.isPopoverOpen = true;
		if (data !== null) {
			this.isEdit = false;
		} else {
			this.isEdit = true;
		}
	}

	protected closeNote(row: any): void {
		this.isPopoverOpen = false;
		this.isEdit = false;
	}

	protected onAddNewItem(): void {
		this.vitalsFormArray.push(
			this._fb.group<AnesthetistOperationVitalSignForm>(new AnesthetistOperationVitalSignForm())
		);
	}

	private _setTableConfig(): void {
		this.columns = [
			{
				columnLabel: this._translocoService.selectTranslate("time", {}, "opd"),
				valueFieldPath: ["time"],
				fieldId: "time",
				width: "150px",
				show: true
			},
			{
				columnLabel: this._translocoService.selectTranslate("bp_mm", {}, "opd"),
				valueFieldPath: ["bp_mm"],
				fieldId: "systolic",
				width: "150px",
				show: true
			},
			{
				columnLabel: this._translocoService.selectTranslate("pr_bpm", {}, "opd"),
				valueFieldPath: ["pr_bpm"],
				fieldId: "pulseRate",
				show: true
			},
			{
				columnLabel: this._translocoService.selectTranslate("temp", {}, "opd"),
				valueFieldPath: ["temp"],
				fieldId: "temperature",
				show: true
			},
			{
				columnLabel: this._translocoService.selectTranslate("rr_min", {}, "opd"),
				valueFieldPath: ["rr_min"],
				fieldId: "respiratoryRate",
				show: true
			},
			{
				columnLabel: this._translocoService.selectTranslate("o2_sat", {}, "opd"),
				valueFieldPath: ["o2_sat"],
				fieldId: "o2Sat",
				show: true
			},
			{
				columnLabel: this._translocoService.selectTranslate("spo2", {}, "opd"),
				valueFieldPath: ["spo2"],
				fieldId: "spo2",
				show: true
			},
			{
				columnLabel: this._translocoService.selectTranslate("note", {}, "opd"),
				valueFieldPath: ["note"],
				fieldId: "note",
				width: "5%",
				show: true
			}
		];
	}

	private _addNewColumn(title: string, unit: string): void {
		this.vitalSignInputTableForm.controls.vitals.controls.forEach(control => {
			if (!(control.controls as any)[title]) {
				const newControl = new FormControl();
				control.addControl(title as any, newControl);
			}
		});

		this.tableCellTemplate = { ...this.tableCellTemplate, [title]: this._inputTemplateRef };
		this.columns.push({
			columnLabel: of(title),
			valueFieldPath: [title],
			fieldId: title,
			show: true
		});
		this.columns = this.columns.slice();
		this.vitalSignInputTableForm.controls.vitals.updateValueAndValidity();
	}

	private _initializeForm(vitalSignData: IVitalSignInputTableInput): void {
		this._isTranslocoReadySubject$.pipe(filter(Boolean), take(1)).subscribe(() => {
			this.vitalSignInputTableForm.controls.vitals.clear();
			this._setTableConfig();

			const dynamicKeys: any = {};

			for (const vitalSign of vitalSignData.vitalSignData) {
				const vitalSignFormGroup: FormGroup<AnesthetistOperationVitalSignForm> =
					this._fb.group<AnesthetistOperationVitalSignForm>({
						vitalSignId: this._fb.control(vitalSign.vitalSignId),
						time: this._fb.control(vitalSign.time),
						systolic: this._fb.control(vitalSign.systolic),
						pulseRate: this._fb.control(vitalSign.pulseRate),
						temperature: this._fb.control(vitalSign.temperature),
						respiratoryRate: this._fb.control(vitalSign.respiratoryRate),
						o2Sat: this._fb.control(vitalSign.o2Sat),
						spo2: this._fb.control(vitalSign.spo2),
						note: this._fb.control(vitalSign.note)
					});

				for (const [key, value] of Object.entries(vitalSign.customFields ? JSON.parse(vitalSign.customFields) : {})) {
					vitalSignFormGroup.addControl(key as any, new FormControl(value));

					dynamicKeys[key] = key;
				}

				this.vitalsFormArray.push(vitalSignFormGroup);
			}

			for (const title of Object.keys(dynamicKeys)) {
				this._addNewColumn(title, "");
			}

			this._cdr.markForCheck();
		});
	}
}
