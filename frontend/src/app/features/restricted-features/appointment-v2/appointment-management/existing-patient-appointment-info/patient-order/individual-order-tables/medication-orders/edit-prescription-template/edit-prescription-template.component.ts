import { Component, EventEmitter, Input, OnInit, Output } from "@angular/core";
import { FormBuilder, FormControl, FormGroup } from "@angular/forms";
import { BaseComponent } from "@shared/components/base/base.component";
import { DEFAULT_PAGE_SIZE } from "@shared/constants/utility";
import { formatChipset } from "@shared/functions/utility.functions";
import { PrescriptionConditionForm } from "@shared/models/forms/corp-pharmacy-item.form";
import { MedicationPrescriptionForm } from "@shared/models/forms/patient-order-medication-prescription.form";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { ICorpCatalogPrescriptionFrequency } from "@shared/models/interfaces/http/ICorpCatalogPrescriptionValue";
import { IPreviewCondition } from "@shared/models/interfaces/http/ICorpPharmacyItem";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { CorpCatalogMasterWrapperService } from "@shared/services/local-services/wrapper/corp-catalog-master-wrapper.service";
import { CropLabCatalogWrapperService } from "@shared/services/local-services/wrapper/crop-lab-catlog-wrapper.service";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

@Component({
	selector: "app-edit-prescription-template",
	templateUrl: "./edit-prescription-template.component.html",
	styleUrls: ["./edit-prescription-template.component.scss"]
})
export class EditPrescriptionTemplateComponent extends BaseComponent implements OnInit {
	@Input() templateForm: FormGroup<MedicationPrescriptionForm>;
	@Input() mode: "add" | "edit" = "add";
	@Input() status: string;
	@Input() isDisabled: boolean = false;
  @Input() showCancel: boolean = true;
	@Output() clearItemClicked: EventEmitter<void> = new EventEmitter<void>();
	@Output() quantityUpdated: EventEmitter<void> = new EventEmitter<void>();
	@Output() updateClicked: EventEmitter<void> = new EventEmitter<void>();


	constructor(
		private corpCatalogMasterWrapperService: CorpCatalogMasterWrapperService,
		private utilityService: UtilityService,
		private catalogWrapperService: CropLabCatalogWrapperService,
		private fb: FormBuilder
	) {
		super();
	}

	public control: FormControl = new FormControl(null);
	public routesList: any[];

	public opdPreviewConditionList: IPreviewCondition[] = [
		{
			isEditable: true,
			value: "/",
			local_value: "/",
			position: "after",
			field: "route"
		},
		{
			isEditable: true,
			value: "/",
			local_value: "/",
			position: "after",
			field: "dispensing_unit"
		},
		{
			isEditable: true,
			value: "/",
			local_value: "/",
			position: "after",
			field: "frequency"
		},
		{
			isEditable: true,
			value: "/",
			local_value: "/",
			position: "after",
			field: "pharmacy_intake_options"
		}
	];

	public frequencyFilter: ICommonFiltersV2 | any = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE,
		is_active: 1,
		search_in: "id,frequency_name,frequency_name_local"
	};

	public intakeFilter: ICommonFiltersV2 | any = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE,
		is_active: 1
	};

	public intakeOptionFilter: ICommonFiltersV2 | any = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE,
		is_active: 1
	};

	ngOnInit(): void {
		this.getRoutesList();
		this.updateCondition();
		this.templateForm.controls.conditions.valueChanges.pipe(this.pickUntil()).subscribe(() => this.updateCondition());
	}

	private updateCondition() {
		this.opdPreviewConditionList = [
			{
				isEditable: true,
				value: this.getConditionValue("route"),
				local_value: this.getConditionValue("route"),
				position: "after",
				field: "route"
			},
			{
				isEditable: true,
				value: this.getConditionValue("dispensing_unit"),
				local_value: this.getConditionValue("dispensing_unit"),
				position: "after",
				field: "dispensing_unit"
			},
			{
				isEditable: true,
				value: this.getConditionValue("frequency"),
				local_value: this.getConditionValue("frequency"),
				position: "after",
				field: "frequency"
			},
			{
				isEditable: true,
				value: this.getConditionValue("pharmacy_intake_options"),
				local_value: this.getConditionValue("pharmacy_intake_options"),
				position: "after",
				field: "pharmacy_intake_options"
			}
		];
	}

	private getConditionValue(key: string) {
		const controlValue = this.templateForm.controls.conditions;

		return controlValue.controls.find(row => row.controls.field.value === key)?.controls?.condition.value ?? "/";
	}

	public intakeFilterApi = (filter: ICommonFiltersV2 | any) => {
		return this.catalogWrapperService.getAutoCompleteIntake(filter);
	};

	public intakeOptionFilterApi = (filter: ICommonFiltersV2 | any) => {
		return this.catalogWrapperService.getAutoCompleteIntakeOption(filter);
	};

	public getFrequencyAutoCompleteOptions = (filter: ICommonFiltersV2 | any) => {
		return this.corpCatalogMasterWrapperService.getAutoCompleteFrequency(filter);
	};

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

	public clearItem() {
		if (!this.isDisabled) {
			this.clearItemClicked.emit();
		}
	}

	public getIntakeLabel(parent: any, children: any) {
		return parent?.value ? `${parent.value ?? ""}: ${(children?.map((row: any) => row.value) ?? []).join(",")}` : "-";
	}

	public updateChipValue(data: { value: string; field: string | undefined }, index: number) {
		const conditionControl = this.templateForm.controls.conditions.controls.find(
			row => row.controls.field.value === this.opdPreviewConditionList[index].field
		);

		const updatedValue = {
			condition: data.value,
			condition_local: data.value,
			position: this.opdPreviewConditionList[index].position,
			field: this.opdPreviewConditionList[index].field
		};

		if (conditionControl) {
			conditionControl.patchValue(updatedValue);
		} else {
			const newForm = this.fb.group<PrescriptionConditionForm>(new PrescriptionConditionForm());

			newForm.patchValue(updatedValue);

			this.templateForm.controls.conditions.controls.push(newForm);
		}

		this.opdPreviewConditionList[index].value = data.value;
		this.opdPreviewConditionList[index].local_value = data.value;
		this.valueUpdated();
	}

	public formatKeywordData() {
		const chipArr = [
			this.templateForm.controls.route_action_name.value ?? "",
			this.opdPreviewConditionList[0].value,
			`${this.templateForm.controls.prescription_quantity.value} ${this.templateForm.controls.prescription_unit_name.value}`,
			this.opdPreviewConditionList[1].value,
			this.templateForm.controls.frequency_name.value ?? "",
			this.opdPreviewConditionList[2].value,
			`${this.templateForm.controls.intake_id_name.value}: ${this.templateForm.controls.intake_options_name.value?.join(
				","
			)}`
		];
		return formatChipset(chipArr ?? []);
	}

	public valueUpdated() {
		if (this.mode === "edit") this.updateClicked.emit();
	}

	public frequencyUpdated(
		selectedValue:
			| AutoCompleteOption<ICorpCatalogPrescriptionFrequency>
			| AutoCompleteOption<ICorpCatalogPrescriptionFrequency>[]
	) {
		const updatedData = selectedValue as AutoCompleteOption<ICorpCatalogPrescriptionFrequency>;

		this.templateForm.controls.frequency_quantity.setValue(updatedData.data.quantity);

		this.quantityUpdated.emit();

		this.valueUpdated();
	}
}
