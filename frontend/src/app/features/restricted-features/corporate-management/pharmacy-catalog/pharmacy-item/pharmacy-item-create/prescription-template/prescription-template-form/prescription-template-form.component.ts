import { Subject } from "rxjs";

import { AfterViewInit, Component, EventEmitter, Input, OnInit, Output } from "@angular/core";
import { FormArray, FormBuilder, FormGroup } from "@angular/forms";
import { TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { DEFAULT_PAGE_SIZE, TABLE_LOAD_DELAY } from "@shared/constants/utility";
import {
	CorpPharmacyItemForm,
	PrescriptionConditionForm,
	PrescriptionForm
} from "@shared/models/forms/corp-pharmacy-item.form";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { IPreviewCondition } from "@shared/models/interfaces/http/ICorpPharmacyItem";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { CorpCatalogMasterWrapperService } from "@shared/services/local-services/wrapper/corp-catalog-master-wrapper.service";
import { CropLabCatalogWrapperService } from "@shared/services/local-services/wrapper/crop-lab-catlog-wrapper.service";
import { UnitViewModel } from "@shared/models/view/unit.view";

@Component({
	selector: "app-prescription-template-form",
	templateUrl: "./prescription-template-form.component.html",
	styleUrls: ["./prescription-template-form.component.scss"]
})
export class PrescriptionTemplateFormComponent extends BaseComponent implements OnInit, AfterViewInit {
	@Input() prescriptionFormControl: FormGroup<CorpPharmacyItemForm>;
	@Input({ required: true }) templateType: "opd" | "ipd";
	@Input() language: string = "en";
	@Input({ required: true }) previewValues: any;
	@Input({ required: true }) previewConditionList: IPreviewCondition[];
	@Input({ required: true }) conditionAddModeOn: boolean;

	@Output() previewChanged = new EventEmitter<any>();
	@Output() previewConditionChanged = new EventEmitter<IPreviewCondition[]>();
	@Output() conditionAddModeChanged = new EventEmitter<boolean>();

	private unSub$: Subject<void> = new Subject<void>();

	public routesList: any[];

	public columns: any[] = [];
	public isLoading = false;

	public intakeDefaultValue: number | null;
	public intakeOptionDefaultValue: number[] | null = [];
	public showFrequency: any;

	constructor(
		private utilityService: UtilityService,
		private translocoService: TranslocoService,
		private corpCatalogMasterWrapperService: CorpCatalogMasterWrapperService,
		private catalogWrapperService: CropLabCatalogWrapperService,
		private fb: FormBuilder
	) {
		super();
	}

	ngOnInit(): void {
		this.getRoutesList();

		this.intakeDefaultValue = this.templateDataControls.controls.pharmacy_intake_options.controls.intake.value;
		this.intakeOptionDefaultValue =
			this.templateDataControls.controls.pharmacy_intake_options.controls.options.value ?? [];
			this.showFrequency = this.frequencyTimeObj;
	}

	ngAfterViewInit() {
		setTimeout(() => {
			this.setTableConfig();
		}, TABLE_LOAD_DELAY);
	}

	get templateDataControls(): FormGroup<PrescriptionForm> {
		return this.prescriptionFormControl
			.get("prescription_templates")
			?.get(`${this.templateType}_prescription`) as FormGroup;
	}

	get frequencyTimeObj (){
		return this.prescriptionFormControl.controls.prescription_templates.controls.ipd_prescription.controls.frequency_obj?.value?.frequency_time_obj;
	}

	get templateConditionControls(): FormArray<FormGroup<PrescriptionConditionForm>> {
		return this.templateDataControls.controls.prescription_conditions as FormArray;
	}

	get isEnglish(): boolean {
		return this.language === "en";
	}

  public get dispensingUnit(): UnitViewModel {
		return this.prescriptionFormControl.controls.inventory_item_info.value?.dispensing_unit ?? {} as any
	}

  public prescriptionCodeFreeText(value: string) {
    return { id: value, value: value, data: { id: null } };
  }

  public getSelectedPrescriptionTag(prescriptionForm: FormGroup<PrescriptionForm>) {
    return !prescriptionForm.controls.prescription_code_id.value ? [{ id: prescriptionForm.controls.prescription_code.value, value: prescriptionForm.controls.prescription_code.value, data: {} }] : [];
  }

	private setTableConfig() {
		this.columns = [
			{
				columnLabel: this.translocoService.selectTranslate("prescription_code", {}, "corpCatalogMaster"),
				valueFieldPath: ["prescription_code"],
				fieldId: "prescription_code",
				width: "22%"
			},
			{
				columnLabel: this.translocoService.selectTranslate(
					this.isEnglish ? "route" : "route_th",
					{},
					"corpCatalogMaster"
				),
				valueFieldPath: ["route"],
				fieldId: "route",
				width: "16%"
			},
			{
				columnLabel: this.translocoService.selectTranslate("dispensing_qty", {}, "corpCatalogMaster"),
				valueFieldPath: ["dispensing_qty"],
				fieldId: "dispensing_qty",
				width: "8rem"
			},
			{
				columnLabel: this.translocoService.selectTranslate(
					this.isEnglish ? "dispensing_unit" : "dispensing_unit_th",
					{},
					"corpCatalogMaster"
				),
				valueFieldPath: ["dispensing_unit"],
				fieldId: "dispensing_unit",
				width: "16%"
			},
			{
				columnLabel: this.translocoService.selectTranslate(
					this.isEnglish ? "frequency" : "frequency_name_local",
					{},
					"corpCatalogMaster"
				),
				valueFieldPath: ["frequency"],
				fieldId: "frequency",
				width: "16%"
			},
			{
				columnLabel: this.translocoService.selectTranslate("time", {}, "corpCatalogMaster"),
				valueFieldPath: ["frequency_obj"],
				fieldId: "frequency_obj",
				width: "16%"
			},
			{
				columnLabel: this.translocoService.selectTranslate(
					this.isEnglish ? "intake" : "intake_th",
					{},
					"corpCatalogMaster"
				),
				valueFieldPath: ["intake_list"],
				fieldId: "intake_list",
				class: "align-top",
				width: "22%"
			}
		];

		if (this.templateType == "ipd") {
			this.columns.push({
				columnLabel: this.translocoService.selectTranslate(
					this.isEnglish ? "dispense_every" : "dispense_every_th",
					{},
					"corpCatalogMaster"
				),
				valueFieldPath: ["dispense_every"],
				fieldId: "dispense_every",
				width: "8rem"
			});
		}
	}

	public descriptionCodeFilter: ICommonFiltersV2 | any = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE,
		search_in: "prescription_code",
		is_active: 1
	};

	public descriptionCodeApi = (filter: ICommonFiltersV2 | any) => {
		filter.is_active =1;
		return this.corpCatalogMasterWrapperService.getAutoCompletePrescriptionCodeName(filter);
	};

	public frequencyFilter: ICommonFiltersV2 | any = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE,
		is_active: 1
	};

	public frequencyFilterApi = (filter: ICommonFiltersV2 | any) => {
		filter.is_active = 1
		return this.catalogWrapperService.getAutoCompleteFrequency(filter, this.language);
	};

	public intakeFilter: ICommonFiltersV2 | any = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE,
		is_active: 1
	};

	public intakeFilterApi = (filter: ICommonFiltersV2 | any) => {
		filter.is_active= 1
		return this.catalogWrapperService.getAutoCompleteIntake(filter, this.language);
	};

	public intakeOptionFilter: ICommonFiltersV2 | any = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE,
		is_active: 1
	};

	public intakeOptionFilterApi = (filter: ICommonFiltersV2 | any) => {
		filter.is_active=1;
		return this.catalogWrapperService.getAutoCompleteIntakeOption(filter, this.language);
	};

	public removePrescriptionCode() {
		this.templateDataControls.patchValue({
			prescription_code_id: null
		});

		if (
			this.templateType == "ipd" &&
			this.prescriptionFormControl.controls.prescription_templates.controls.same_as_opd.value
		) {
			this.prescriptionFormControl.controls.prescription_templates.patchValue({ same_as_opd: false });
		}
	}

	public intakeChanged(value: any) {
		// this.removePrescriptionCode();

		const intakeValue = value;

		this.previewValues = {
			...this.previewValues,
			intake: {
				intake_name: intakeValue.data.parent.intake_name,
				intake_name_local: intakeValue.data.parent.intake_name_local,
				intake_values: intakeValue.data.child.map((row: any) => row.option_name),
				intake_values_local: intakeValue.data.child.map((row: any) => row.option_name_local)
			}
		};

		this.templateDataControls.controls.pharmacy_intake_options.patchValue({
			intake: intakeValue.id.parent,
			options: intakeValue.id.child
		});

		this.intakeDefaultValue = intakeValue.id.parent;
		this.intakeOptionDefaultValue = intakeValue.id.child ?? [];

		this.previewChanged.emit(this.previewValues);
	}

	public frequencyChanged(value: any) {
		this.removePrescriptionCode();

		this.previewValues = {
			...this.previewValues,
			frequency_name: value.data.frequency_name,
			frequency_name_local: value.data.frequency_name_local,
			frequency_time_obj: value?.data?.frequency_time_obj
		};

		this.templateDataControls.patchValue({
			frequency: value.id
		});

		this.previewChanged.emit(this.previewValues);
		this.showFrequency = value?.data?.frequency_time_obj ?? null;
	}


	public routeChanged(value: any) {
		this.removePrescriptionCode();

		this.previewValues = {
			...this.previewValues,
			route_name: value.action_name,
			route_name_local: value.action_name_local
		};

		this.templateDataControls.patchValue({
			action: value.id
		});

		this.previewChanged.emit(this.previewValues);
	}

	public handleTextFieldChange(formKey: string) {
		this.removePrescriptionCode();

		this.templateDataControls.patchValue({
			[formKey]: this.templateDataControls.get(formKey)?.value
		});

		this.previewValues = {
			...this.previewValues,
			dispensing_qty: this.templateDataControls.get("dispensing_quantity")?.value
		};

		if (this.templateDataControls.get("dispense_every")?.value) {
			this.previewValues.dispense_every = `every ${this.templateDataControls.get("dispense_every")?.value} days`;
		}

		this.previewChanged.emit(this.previewValues);
	}

	public changePrescriptionCode(selectedData: any) {
		if (!selectedData.id) return;

    if(selectedData.data.id){
      this.previewValues = {
        route_name: selectedData.data.route_obj.action_name,
        route_name_local: selectedData.data.route_obj.action_name_local,
        dispensing_qty: selectedData.data.dispensing_qty,

        dispensing_unit_name: this.dispensingUnit.unit_english,
        dispensing_unit_name_local: this.dispensingUnit.unit_local,
        frequency_name: selectedData.data.frequency_obj.frequency_name,
        frequency_name_local: selectedData.data.frequency_obj.frequency_name_local,
		frequency_time_obj: selectedData?.data?.frequency_time_obj,
        intake: {
          intake_name: selectedData.data.intake_list_obj.intake_name,
          intake_name_local: selectedData.data.intake_list_obj.intake_local,
          intake_values: selectedData.data?.intake_list_obj?.intake_option_value?.map((row: any) => row.intake_option_name) ?? [],
          intake_values_local: selectedData?.data?.intake_list_obj?.intake_option_value?.map(
            (row: any) => row.intake_option_local
          ) ?? []
        }
      };
      if (selectedData.data.dispense_every) {
        this.previewValues.dispense_every = `every ${selectedData.data.dispense_every} days`;
        this.previewValues.dispense_every_local = `ทั้งหมด ${selectedData.data.dispense_every} วัน`;
      }

      this.previewChanged.emit(this.previewValues);

      this.templateDataControls.patchValue({
        prescription_code: selectedData.id,
        prescription_code_id: selectedData.data.id,
        action: selectedData.data.route,
        dispensing_quantity: selectedData.data.dispensing_qty,
        dispense_every: selectedData.data.dispense_every,
        frequency: selectedData.data.frequency
      });
      
      this.templateDataControls.controls.pharmacy_intake_options.patchValue({
        intake: selectedData.data.intake_list.intake_id,
        options: selectedData.data.intake_list.intake_option_id
      });

      this.intakeDefaultValue = selectedData.data.intake_list.intake_id;
      this.intakeOptionDefaultValue = selectedData.data.intake_list.intake_option_id ?? [];

      if (
        this.templateType == "ipd" &&
        this.prescriptionFormControl.controls.prescription_templates.controls.same_as_opd.value
      ) {
        this.prescriptionFormControl.controls.prescription_templates.patchValue({ same_as_opd: false });
      }
    } else {
      this.templateDataControls.patchValue({
        prescription_code: selectedData.id,
        prescription_code_id: null,
      });
    }
	}

	private getRoutesList() {
		this.corpCatalogMasterWrapperService
			.getRouteWithAction({
				page_no: 1,
				page_size: DEFAULT_PAGE_SIZE,
				is_active: 1
			})
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					this.routesList = response.content ?? [];
				},
				error: err => {
					this.utilityService.displayErrorSnackbarWithMessage(err.error.data);
				}
			});
	}

	public getPreview(): IPreviewCondition[] {
		this.previewConditionList.forEach((row, index) => {
			const key = row.key;
			const localKey = row.local_key;

			if (!key) return;

			if (key != "intake" && key != "dispensing_unit_name") {
				const value = this.previewValues?.[key];
				const localValue = this.previewValues?.[localKey ?? key];

				if (value) {
					this.previewConditionList[index].value = value;
					this.previewConditionList[index].local_value = localValue;
				}
			} else if(key == "dispensing_unit_name") {
        this.previewConditionList[index].value = this.dispensingUnit.unit_english;
				this.previewConditionList[index].local_value = this.dispensingUnit.unit_local;
      } else {
				const value = this.previewValues?.[key];

				if (value) {
					let intakeValue = `${value.intake_name} : ${value.intake_values.join(", ")}`;
					let intakeLocalValue = `${value.intake_name_local} : ${value.intake_values_local.join(", ")}`;

					this.previewConditionList[index].value = intakeValue;
					this.previewConditionList[index].local_value = intakeLocalValue;
				}
			}
		});

		this.previewConditionChanged.emit(this.previewConditionList);

		return this.previewConditionList;
	}

	public getPreviewForDropDown(data: any) {
		const previewTabList = [];
		data.dispense_every && previewTabList.push(data.dispense_every);
		data.route_obj?.action_name && previewTabList.push(data.route_obj.action_name);
		data.dispensing_qty && previewTabList.push(data.dispensing_qty);
		data.dispensing_unit_obj?.unit_english && previewTabList.push(data.dispensing_unit_obj.unit_english);
		data.frequency_obj?.frequency_name && previewTabList.push(data.frequency_obj.frequency_name);
		data.intake_list_obj?.intake_name &&
			previewTabList.push(
				`${data.intake_list_obj.intake_name} : ${data.intake_list_obj.intake_option_value
					.map((row: any) => row.intake_option_name)
					.join(", ")}`
			);

		return previewTabList.join(" ");
	}

	public addCondition() {
		this.conditionAddModeOn = true;
		this.conditionAddModeChanged.emit(this.conditionAddModeOn);
	}

	public updateChipValue(updatedValue: { value: string; field: string }) {
		let { value, field } = updatedValue;

		if (!value || value == "") value = "/";

		const previewIndex = this.previewConditionList.findIndex(row => row.field === field);

		if (previewIndex === -1) return;

		this.previewConditionList[previewIndex].value = value.trim() == "" ? "/" : value.trim();

		this.previewConditionChanged.emit(this.previewConditionList);

		const currentCond = this.previewConditionList[previewIndex];

		const updatedValues = {
			condition: currentCond.value,
			condition_local: currentCond.value,
			position: currentCond.position,
			field: currentCond.field
		};

		const formIndex = this.templateConditionControls.controls.findIndex(
			row => row.controls.field.value === currentCond.field
		);

		if (formIndex > -1) {
			if (currentCond.value === "/") {
				this.templateConditionControls.removeAt(formIndex);
			} else {
				this.templateConditionControls.at(formIndex).patchValue(updatedValues);
			}
		} else if (currentCond.value !== "/") {
			const newForm = this.fb.group<PrescriptionConditionForm>(new PrescriptionConditionForm());

			newForm.patchValue(updatedValues);

			this.templateConditionControls.controls.push(newForm);
		}
	}

	override ngOnDestroy() {
		this.unSub$.next();
		this.unSub$.complete();
	}
}
