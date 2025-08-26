import { Component, Input, OnInit, TemplateRef, ViewChild } from "@angular/core";
import { FormArray, FormGroup, Validators } from "@angular/forms";
import { getCurrentLocalDateTime } from "@shared/functions/date.functions";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { IRadio } from "@ui/controls/input-radio/input-radio.interfaces";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { Moment } from "moment";
import { MatSlideToggleChange } from "@angular/material/slide-toggle";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { ActivatedRoute } from "@angular/router";
import { RadiologyItemForm } from "@shared/models/forms/corp-radiology-item.form";
import { RadiologyCatalogWrapperService } from "@shared/services/local-services/wrapper/corp-radiology-catlog-wrapper.service";
import { avatarInitials } from "@shared/functions/utility.functions";
import { RadiologyItemWrapperService } from "@shared/services/local-services/wrapper/corp-radiology-item-wrapper.service";
import { Subject } from "rxjs";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { SelectComponent } from "@ui/controls/select/select.component";

@Component({
	selector: "app-lab-status-conditions",
	templateUrl: "./lab-status-conditions.component.html",
	styleUrls: ["./lab-status-conditions.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "corpRadiologyCatalog" }]
})
export class LabStatusConditionsComponent implements OnInit {
	@Input() historyCheckTimeUnit: AutoCompleteOption<any>[] = [];
	@Input() labStatusConditionsFormControl: FormGroup<RadiologyItemForm>;
	@Input() startDate = getCurrentLocalDateTime();
	@Input() disableHistory: boolean;
	@Input() disableRequiredForm: boolean = true;
	@Input() medicalCodeData: any[] = [];

	@ViewChild("medicalCodeChildTemp") medcialCodeDroDown: SelectComponent;

	public todayDate = getCurrentLocalDateTime();
	public isEdit: boolean = false;
	public masterCodeId: string | null = null;
	public medicalCodeChildData: AutoCompleteOption<any>[] = [];
	public diagnososFromData: any[] = [];
	public isLoading: boolean = false;
	public unsubscribe$ = new Subject<void>();
	public requiredFormArray = [{ id: "", excludeItems: [0] }];
	public selectedRequiredForm: any[] = [];
	public selectedMedicalParentIds: any[] = [];
	public requiredFormFilter: ICommonFiltersV2 | any = {
		page_no: 1,
		page_size: 15,
		search_in: "form_name",
		is_active: 1
	};

	public accountCodeFilter: ICommonFiltersV2 | any = {
		page_no: 1,
		page_size: 15,
		search_in: "account_code",
		is_active: 1
	};

	public medicalCodeParent: ICommonFiltersV2 | any = {
		page_no: 1,
		page_size: 15,
		search_in: "code_id",
		is_active: 1
	};
	public medicalCodeChild: ICommonFiltersV2 | any = {
		page_no: 1,
		page_size: 15,
		child: true,
		master_code_id: this.masterCodeId,
		search_in: "code_id",
		is_active: 1
	};

	constructor(
		private activateRoute: ActivatedRoute,
		private radiologyCatalogService: RadiologyCatalogWrapperService,
		private radiologyItemService: RadiologyItemWrapperService,
		private translocoService: TranslocoService,
		private utilityService: UtilityService
	) {}

	ngOnInit(): void {
		this.activateRoute.params.subscribe((params: any) => {
			if (!!params.id) {
				this.isEdit = true;
				this.disableRequiredForm = false;
			}
		});
	}

	requiredFormApi = (filters: ICommonFiltersV2 | any) => {
		return this.radiologyCatalogService.getAutoCompleteRequiredForm(filters);
	};

	accountCodeFilterApi = (filter: ICommonFiltersV2 | any) => {
		return this.radiologyCatalogService.getAuoCompleteAccountCode(filter);
	};

	medicalCodeParentApi = (filter: ICommonFiltersV2 | any) => {
		return this.radiologyItemService.getAuoCompleteMedicalCodeParent(filter);
	};

	medicalCodeChildApi = (filter: ICommonFiltersV2 | any) => {
		return this.radiologyItemService.getAuoCompleteMedicalCodeChildList(filter);
	};

	public medicalCodeArray = [
		{
			medicalCodeParentId: null,
			medicalCodeChildId: [],
			excludeItems: [0],
			medicalCodeChild: { ...this.medicalCodeChild },
			medicalCodeChildApi: this.medicalCodeChildApi
		}
	];

	toggleCheckHistory(data: MatSlideToggleChange) {
		if (data.checked) {
			this.labStatusConditionsFormControl.controls["check_history_day"].setValidators([
				Validators.required,
				Validators.pattern(/^[0-9]+$/)
			]);
			this.labStatusConditionsFormControl.controls["check_history_time_unit"].setValidators([
				Validators.required,
				Validators.pattern(/^[0-9]+$/)
			]);
		} else {
			if (!this.isEdit) {
				this.labStatusConditionsFormControl.controls["check_history_day"].reset();
				this.labStatusConditionsFormControl.controls["check_history_time_unit"].reset();
			}
			this.labStatusConditionsFormControl.controls["check_history_day"].clearValidators();
			this.labStatusConditionsFormControl.controls["check_history_time_unit"].clearValidators();
		}
		this.disableHistory = !data.checked;
		this.labStatusConditionsFormControl.updateValueAndValidity();
	}

	toggleRequiredForm(data: MatSlideToggleChange) {
		if (data.checked) {
			this.labStatusConditionsFormControl.controls["required_form"].enable();
		} else {
			if (!this.isEdit) {
				this.labStatusConditionsFormControl.controls["required_form"].reset();
			}
			this.labStatusConditionsFormControl.controls["required_form"].clearValidators();
		}
		this.disableRequiredForm = !data.checked;
		this.labStatusConditionsFormControl.updateValueAndValidity();
	}

	getInitials(data: any) {
		return avatarInitials(data.toString());
	}

	public addMedicalCode() {
		const Lastindex = this.medicalCodeArray.length - 1;
		if (!!this.medicalCodeArray[Lastindex].medicalCodeParentId) {
			this.medicalCodeArray.forEach((requiredForm: any) => {
				this.selectedMedicalParentIds.push(requiredForm.medicalCodeParentId);
				requiredForm.excludeItems = this.excludeItems(
					Number(requiredForm.medicalCodeParentId),
					this.selectedMedicalParentIds
				);
			});
			this.medicalCodeArray.push({
				medicalCodeParentId: null,
				medicalCodeChildId: [],
				excludeItems: this.excludeItems(null, this.selectedMedicalParentIds),
				medicalCodeChild: { ...this.medicalCodeChild },
				medicalCodeChildApi: this.medicalCodeChildApi
			});
		}
	}

	public addRequiredForm() {
		this.requiredFormArray.push({ id: "", excludeItems: this.excludeItems(null, this.selectedRequiredForm) });
	}

	public removeRequiredFrom(index: number) {
		if (this.requiredFormArray.length > 1) this.requiredFormArray?.splice(index, 1);
	}

	public patchRequiredFrom(selectedData: any, index: number) {
		this.requiredFormArray[index].id = selectedData.id;
		this.selectedRequiredForm = [];
		this.requiredFormArray.forEach(requiredForm => {
			this.selectedRequiredForm.push(requiredForm.id);
			requiredForm.excludeItems = this.excludeItems(Number(requiredForm.id), this.selectedRequiredForm);
		});

		this.labStatusConditionsFormControl.controls.required_form.reset();
		this.labStatusConditionsFormControl.controls.required_form.patchValue([...this.selectedRequiredForm]);
	}

	public excludeItems(selectedId: number | null = null, selectedArray: any[]) {
		let selectedIds = [...selectedArray];
		selectedIds = [...new Set(selectedIds)];
		selectedIds = selectedIds.filter(id => {
			if (selectedId) {
				return id !== selectedId;
			} else {
				return id;
			}
		});
		return selectedIds;
	}

	public medcialCodeChanges(data: any, index: number) {
		if (data.actionType === "parent") {
			this.selectedMedicalParentIds.push(data.data.selectedParentId);
			this.selectedMedicalParentIds = [...new Set(this.selectedMedicalParentIds)];
			this.selectedMedicalParentIds = this.selectedMedicalParentIds.filter(id => {
				return !!id;
			});
		}
		this.diagnososFromData[index] = data.data;
	}

	public removeMedicalCode(index: number) {
		this.medicalCodeArray.splice(index, 1);
		this.selectedMedicalParentIds.splice(index, 1);
		this.diagnososFromData.splice(index, 1);
	}
}
