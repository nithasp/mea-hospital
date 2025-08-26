import { AfterViewInit, Component, EventEmitter, Input, OnInit, Output, SimpleChanges, ViewChild } from "@angular/core";
import { FormArray, FormBuilder, FormGroup } from "@angular/forms";
import { ActivatedRoute } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { DEFAULT_PAGE_SIZE, TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { getCurrentDateTime, getCurrentLocalDateTime } from "@shared/functions";
import { calculateBodyMassIndex, calculateBSA, calculateMAP, isEmptyObj } from "@shared/functions/utility.functions";
import { ExaminationNoteForm, VitalSignForm, VitalSignFormForOPD, VitalSignFormModel } from "@shared/models/forms/examination-note.form";
import { ExaminationNoteViewModel, VitalsViewModel } from "@shared/models/view/examination-note.view";
import { VisitViewModel } from "@shared/models/view/visit.view";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { AuthenticationService } from "@shared/services/global-services/http/authentication.service";
import { OPDRequestStateService } from "@shared/services/local-services/state/opd-request-state.service";
import { OpdWrapperService } from "@shared/services/local-services/wrapper/opd-wrapper.service";
import { ITableColumn } from "@ui/tables/generic-table/model/generic-table.model";
@Component({
	selector: "app-vital-signs",
	templateUrl: "./vital-signs.component.html",
	styleUrls: ["./vital-signs.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "opd" }]
})
export class VitalSignsComponent extends BaseComponent implements OnInit, AfterViewInit {
	@Input() examinationNoteForm: FormGroup<ExaminationNoteForm>;
	@Input() examinationNoteDetail: ExaminationNoteViewModel;
	@Input() visitDetail: VisitViewModel;
  @Output() columnChange = new EventEmitter<ITableColumn<any>[]>();
  @Input() preferenceArray: string[];
  @Output() preferenceArrayChange = new EventEmitter<string[]>();

	public isLoading: boolean = false;
	public isSaved: boolean = false;
	public showComparisionChart: boolean = false;
	public pageConfig = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE
	};
	public module: string;
	public columns: any[] = [];
	public isEdit: boolean = false;
	public Note: any;
	public isPopoverOpen: boolean = false;
	public chipStatus: any[] = [
		{
			id: "1",
			value: "1",
			status: "active",
			iconColor: "neutral"
		},
		{
			id: "2",
			value: "2",
			status: "inactive",
			iconColor: "success"
		},
		{
			id: "3",
			value: "3",
			status: "inactive",
			iconColor: "yellow"
		},
		{
			id: "4",
			value: "4",
			status: "active",
			iconColor: "orange"
		},
		{
			id: "5",
			value: "5",
			status: "inactive",
			iconColor: "error"
		}
	];

	public loggedUserID: string;
	public showAddMoreBtn = true;
	public vitalRangeData: any = [];
	public bpRangeExceed: boolean = false;
	public fieldRangeExceed: Array<{ [key: string]: boolean }> = [];
	public isViewOnly: boolean = false;
  public todayDate : string = getCurrentDateTime('YYYY-MM-DD');

	constructor(
		private utilityService: UtilityService,
		private translocoService: TranslocoService,
		private fb: FormBuilder,
		private authenticationService: AuthenticationService,
		private opdWrapperService: OpdWrapperService,
		private activatedRoute: ActivatedRoute,
    private opdRequestStateService: OPDRequestStateService
	) {
		super();
    this.setTableConfig();
	}

	ngOnInit(): void {
		this.isViewOnly = this.activatedRoute.snapshot.data["isViewOnly"];
    this.opdRequestStateService._currentOPDVisit$.pipe(this.pickUntil()).subscribe(res => {
			if (res?.isBillPaid) this.isViewOnly = true;
		});
		this.authenticationService.currentUser$.subscribe(res => {
			this.loggedUserID = res.idUlid;
		});
	}

	ngAfterViewInit() {
		setTimeout(() => {
			this.getVitalRangeData();
      if (this.preferenceArray) {
        this.updateColumns(this.preferenceArray);
      }
		}, TABLE_LOAD_DELAY);

		this.examinationNoteForm.controls.vitals.clear();
    if (!this.vitalsArrayValues.length) {
      this.addEmptyFormControl();
    } else {
      this.vitalsArrayValues.map((x)=> this.addFormControlByValue(x));
    }
  }

  _columnChange(columns: ITableColumn<any>[]) {
		this.columnChange.emit(columns);
	}

  ngOnChanges(changes: SimpleChanges): void {
    if (changes["preferenceArray"] && this.preferenceArray) {
      this.updateColumns(this.preferenceArray);
    }
  }

  updateColumns(preferenceArray: string[]): void {
    this.columns = this.columns.map(column => ({
      ...column,
      show: column.disabled ? column.disabled : preferenceArray.includes(column.fieldId)
    }));
    this.columnChange.emit(this.columns);
  }

	public getVitalRangeData() {
		this.opdWrapperService
			.getVitalRangeData({})
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					if (!response) return;
					this.vitalRangeData = response;
					this.updateValidationForExisitingValues();
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}

  public addEmptyFormControl() {
    const formGroup = this.fb.group<VitalSignFormForOPD>(new VitalSignFormForOPD());
    formGroup.controls.recorded_date.setValue(getCurrentDateTime('YYYY-MM-DD'));
    formGroup.controls.recorded_time.setValue(getCurrentLocalDateTime('HH:mm'));
    this.vitalsFormArray.push(formGroup);

  }

  public addEmptyForm() {
    if (this.vitalsFormArray.status === "INVALID") {
      this.vitalsFormArray.markAllAsTouched();
       return
    }
    else {
			const formGroup = this.fb.group<VitalSignFormForOPD>(new VitalSignFormForOPD());
			formGroup.controls.newAdd?.setValue('true');
			formGroup.controls.recorded_date.setValue(getCurrentDateTime('YYYY-MM-DD'));
			formGroup.controls.recorded_time.setValue(getCurrentLocalDateTime('HH:mm'));
			this.vitalsFormArray.push(formGroup);
			this.fieldRangeExceed[this.vitalsFormArray.length - 1] = {};
    }
  }

  public removeVitalSign(index: number) {
    this.vitalsFormArray.removeAt(index);
  }

  checkFor(row: any) {
	  if (row.value.newAdd === "true") {
		  return true
	  }
	  else {
		  return false
	  }
	}


  public addFormControlByValue(value: VitalsViewModel = {} as VitalsViewModel) {
    const mappedData = VitalSignFormModel.mapFromViewModel(
      {
        vital_sign_id: value.vital_sign_id ?? null,
        created_at: value.created_at ?? "",
        created_by: value.created_by ?? "",
        bp_systolic: value.bp_systolic ?? null,
        bp_diastolic: value.bp_diastolic ?? null,
        map: value.map ?? null,
        temp: value.temp ?? null,
        pr: value.pr ?? null,
        rr: value.rr ?? null,
        o2_sat: value.o2_sat ?? null,
        height: value.height ?? null,
        weight: value.weight ?? null,
        bmi: value.bmi ?? null,
        bsa: value.bsa ?? null,
        pain_score: value.pain_score ?? null,
        esi_score: value.esi_score ?? null,
        waist: value.waist ?? null,
        head: value.head ?? null,
        chest: value.chest ?? null,
        fasting_blood_sugar: value.fasting_blood_sugar ?? null,
        lmp: value.lmp ?? null,
        note: value.note ?? value.note ?? null,
        updated_by_name: value.updated_by_name ?? "",
        recorded_date: value.recorded_date ?? "",
        recorded_time: value.recorded_time ?? "",
      } as any
    );
    const formGroup = this.fb.group<VitalSignFormForOPD>(new VitalSignFormForOPD());
    formGroup.patchValue(mappedData);
    this.vitalsFormArray.push(formGroup);
  }

	public get vitalsArrayValues() {
		return this.examinationNoteDetail?.vitals ?? [];
	}

	public get vitalsFormArray(): FormArray<FormGroup<VitalSignFormForOPD>> {
		return this.examinationNoteForm.get("vitals") as FormArray<FormGroup<VitalSignFormForOPD>>;
	}

	public get vitalsFormArrayValues() {
		return this.vitalsFormArray.getRawValue();
	}

	private setTableConfig() {
		this.columns = [
			{
				columnLabel: this.translocoService.selectTranslate("date_time", {}, "opd"),
				valueFieldPath: ["recorded_date"],
				fieldId: "dateTime",
				width: "100px",
        show: true,
				disabled: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("bp_mm", {}, "opd"),
				valueFieldPath: ["bp_mm"],
				fieldId: "systolic",
				width: "150px",
				show: true,
				disabled: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("map", {}, "opd"),
				valueFieldPath: ["map"],
				fieldId: "map",
				show: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("temp", {}, "opd"),
				valueFieldPath: ["temp"],
				fieldId: "temperature",
				show: true,
				disabled: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("pr_bpm", {}, "opd"),
				valueFieldPath: ["pr_bpm"],
				fieldId: "pulseRate",
				show: true,
				disabled: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("rr_min", {}, "opd"),
				valueFieldPath: ["rr_min"],
				fieldId: "respiratoryRate",
				show: true,
				disabled: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("o2_sat", {}, "opd"),
				valueFieldPath: ["o2_sat"],
				fieldId: "o2Sat",
				show: true,
				disabled: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("height", {}, "opd"),
				valueFieldPath: ["height"],
				fieldId: "height",
				show: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("weight", {}, "opd"),
				valueFieldPath: ["weight"],
				fieldId: "weight",
				show: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("bmi", {}, "opd"),
				valueFieldPath: ["bmi"],
				fieldId: "bmi",
				show: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("bsa", {}, "opd"),
				valueFieldPath: ["bsa"],
				fieldId: "bsa",
				show: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("pain_score", {}, "opd"),
				valueFieldPath: ["pain_score"],
				fieldId: "painScore",
				show: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("esi_score", {}, "opd"),
				valueFieldPath: ["esi_score"],
				fieldId: "esiScore",
				width: "30px",
				hide: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("waist", {}, "opd"),
				valueFieldPath: ["waist"],
				fieldId: "waist",
				hide: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("head", {}, "opd"),
				valueFieldPath: ["head"],
				fieldId: "head",
				hide: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("chest", {}, "opd"),
				valueFieldPath: ["chest"],
				fieldId: "chest",
				hide: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("fasting_blood_sugar", {}, "opd"),
				valueFieldPath: ["fasting_blood_sugar"],
				fieldId: "fastingBloodSugar",
				hide: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("lmp", {}, "opd"),
				valueFieldPath: ["lmp"],
				fieldId: "lmp",
				hide: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("note", {}, "opd"),
				valueFieldPath: ["note"],
				fieldId: "note",
				width: "5%",
				show: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("updated_by", {}, "opd"),
				valueFieldPath: ["updated_by_name"],
				fieldId: "updated_by_name",
				width: "150px",
				show: true,
				disabled: true
			}
		];

		// this.columns.map(column => {
		// 	this.fieldRangeExceed[column["fieldId"]] = false;
		// });
	}

	public calculateMAP(row: FormGroup<VitalSignForm>) {
		const systolic = row.controls?.systolic?.value;
		const diastolic = row.controls?.diastolic?.value;

		row.controls.map.setValue(!!systolic && !!diastolic ? +calculateMAP(+systolic, +diastolic).toFixed(2) : null);
	}

	public calculateBMI(row: FormGroup<VitalSignForm>) {
		const heightValue = row.controls?.height?.value;
		const weightValue = row.controls?.weight?.value ?? 0;
    const bsaValue = !!heightValue && !!weightValue ? +calculateBSA(heightValue, weightValue).toFixed(2) : null;
		row.controls.bsa.setValue(bsaValue);
		row.controls.bmi.setValue(
			!!heightValue && !!weightValue ? +calculateBodyMassIndex(heightValue, weightValue).toFixed(2) : null
		);
	}

	public isRowValueByLoggedUser(row: FormGroup<VitalSignForm>): boolean {
		if (this.isViewOnly) return false;

		return row.controls?.created_by?.value ? row.controls?.created_by?.value == this.loggedUserID : true;
	}

	public get isLoggedUserHaveData() {
		if (this.isViewOnly) return false;

		return this.vitalsArrayValues.findIndex(_row => _row.created_by === this.loggedUserID) >= 0;
	}

	public esiFieldChipColor(row: FormGroup<VitalSignForm>) {
		return this.chipStatus.find(_row => _row.value == row.controls.esiScore.value)?.iconColor;
	}

	public getNote(note: any) {
		this.isPopoverOpen = false;
		this.isEdit = false;
	}

	public openNote(data: any) {
		this.isPopoverOpen = true;
		if (data !== null) {
			this.isEdit = false;
		} else {
			this.isEdit = true;
		}
		this.Note = data;
	}

	public closeNote(row: any) {
		this.isPopoverOpen = false;
		this.isEdit = false;

		this.saveNote(row);
	}

	public saveNote(row: FormGroup<VitalSignForm>) {
		row.controls.note.setValue(this.Note);
	}

	private updateValidationForExisitingValues(): void {
		this.vitalsFormArray.controls.forEach((_formGroup, _index) => {
			const validateValues = [
				{ fieldId: "temperature", key: "temp" },
				{ fieldId: "pulseRate", key: "pr" },
				{ fieldId: "respiratoryRate", key: "rr" },
				{ fieldId: "o2Sat", key: "o2_sat" },
				{ fieldId: "systolic", key: "bp_mm" },
			];

			this.fieldRangeExceed[_index] = {};

			for(let obj of validateValues) {
				this.onChangeValue(_formGroup, obj.fieldId, _index);
			}
		})
	}

	onChangeValue(row: FormGroup<VitalSignForm>, fieldName: string, index: number) {
		let formControls: any = row.controls;
		const fieldValue = Number(formControls[fieldName]?.value);

		if (
			fieldName === "temperature" ||
			fieldName === "pulseRate" ||
			fieldName === "respiratoryRate" ||
			fieldName === "o2Sat" ||
			fieldName === "systolic" ||
			(fieldValue && !isNaN(fieldValue))
		) {
			if(isEmptyObj(this.fieldRangeExceed[index])) {
				this.fieldRangeExceed[index] = {};
			}

			this.fieldRangeExceed[index][fieldName] = fieldName === "systolic" ? this.validateBpRange(row) : this.validateRange(fieldValue, fieldName);
		}
	}

	public validateRange(formValue: number, fieldName: string): boolean{
		let rangeKey =
				fieldName === "temperature"
					? "Temp"
					: fieldName === "pulseRate"
					? "PR(bpm)"
					: fieldName === "respiratoryRate"
					? "RR/min"
					: fieldName === "o2Sat"
					? "O2Sat"
					: "";
    let rangeData = this.vitalRangeData.find((vital: any) =>  vital.alert_name == rangeKey );
    if(rangeData && formValue && !isNaN(formValue)){
      return (formValue >= Number(rangeData.min_range)) && (formValue <= Number(rangeData.max_range)) ? false : true;
    }

    return false;
  }

	public validateBpRange(row: FormGroup<VitalSignForm>) {
		let systolicRange = this.vitalRangeData.find((vital: any) => vital.alert_name === "BP Systolic");
		let diastolicRange = this.vitalRangeData.find((vital: any) => vital.alert_name === "BP Dyastolic");

		const systolic = row.controls?.systolic?.value;
		const diastolic = row.controls?.diastolic?.value;

		let systolicExceed = false;
		let diastolicExceed = false;

		if (systolic && systolicRange && !isNaN(systolic)) {
			systolicExceed =
				systolic >= Number(systolicRange.min_range) && systolic <= Number(systolicRange.max_range) ? false : true;
		}
		if (diastolic && diastolicRange && !isNaN(diastolic)) {
			diastolicExceed =
				diastolic >= Number(diastolicRange.min_range) && diastolic <= Number(diastolicRange.max_range) ? false : true;
		}

		return systolicExceed || diastolicExceed;
	}
}
