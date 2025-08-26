import { finalize, forkJoin } from "rxjs";

import { Component, Inject, OnInit } from "@angular/core";
import { FormBuilder, FormGroup } from "@angular/forms";
import { MAT_DIALOG_DATA, MatDialogRef } from "@angular/material/dialog";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { DEFAULT_NOTES_TEXT_AREA } from "@shared/constants/utility";
import { EnumTypesApiEnum } from "@shared/enums/enum-types-api.enum";
import { formatDate, getCurrentDateTime } from "@shared/functions/date.functions";
import { removeEmptyOrNullFromObject } from "@shared/functions/utility.functions";
import { LabBloodStockForm, LabBloodStockFormModal } from "@shared/models/forms/lab-blood-stock.form";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { LabBloodStockPayload } from "@shared/models/payload/lab-blood-stock.payload";
import { FormService } from "@shared/services/global-services/base/form.service";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { LabBloodStockWrapperService } from "@shared/services/local-services/wrapper/lab-blood-stock-wrapper.service";
import { IRadio } from "@ui/controls/input-radio/input-radio.interfaces";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

@Component({
	selector: "app-blood-stock-create",
	templateUrl: "./blood-stock-create.component.html",
	styleUrls: ["./blood-stock-create.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "labBloodBank" }]
})
export class BloodStockCreateComponent extends BaseComponent implements OnInit {
	public bloodStockForm: FormGroup<LabBloodStockForm>;
	public isLoading = false;
	public updated_at: string;
	public updated_by: string;
	public bagTypeOptions: IRadio[] = [];
	public bloodGroupOptions: Array<AutoCompleteOption<any>>;
	public bloodRHOptions: Array<AutoCompleteOption<any>>;
	public noteMaxChar = DEFAULT_NOTES_TEXT_AREA;

	public bloogTypeFilter: ICommonFiltersV2 | any = {
		page_no: 1,
		page_size: 15,
		sort_as: "desc",
		sort_on: "updated_at",
		search_in: "id,item_id,item_name_english,blood_related",
		blood_related: true
	};
	public todayDate = getCurrentDateTime();

	constructor(
		private fb: FormBuilder,
		private formService: FormService,
		private translocoService: TranslocoService,
		private matDialogRef: MatDialogRef<BloodStockCreateComponent>,
		private utilityService: UtilityService,
		private bloodStockWrapperService: LabBloodStockWrapperService,
		private sharedWrapperService: SharedWrapperService,
		@Inject(MAT_DIALOG_DATA)
		public data: {
			isEditMode: boolean;
			id: number;
		}
	) {
		super();
	}

	ngOnInit(): void {
		this.initializeForm();
		this.getEnumData();
	}

	public bloogTypeFilterAPI = (filters: ICommonFiltersV2 | any) => {
		if (!filters.blood_related) {
			filters.blood_related = true;
		}
		return this.bloodStockWrapperService.getAutoCompleteBloodType(filters);
	};

	public getEnumData() {
		const bloodBagType: ICommonFiltersV2 = { enum_type: EnumTypesApiEnum.BLOOD_BAG_TYPE };
		const bloodGroup: ICommonFiltersV2 = { enum_type: EnumTypesApiEnum.BLOOD_GROUP };
		const bloodGroupRH: ICommonFiltersV2 = { enum_type: EnumTypesApiEnum.BLOOD_GROUP_RH };

		forkJoin([
			this.sharedWrapperService.getEnumType(bloodBagType),
			this.sharedWrapperService.getEnumType(bloodGroup),
			this.sharedWrapperService.getEnumType(bloodGroupRH)
		])
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: ([bloodBagType, bloodGroup, bloodRH]) => {
					bloodBagType.forEach(eachBag => {
						this.bagTypeOptions.push({
							value: eachBag.id,
							label: eachBag.value?.toString(),
							thaiLabel: eachBag.value?.toString()
						});
					});
					this.bloodStockForm.controls.bag_type.setValue(this.bagTypeOptions[0].value);
					this.bloodGroupOptions = bloodGroup ?? [];
					this.bloodRHOptions = bloodRH ?? [];
				}
			});
	}

	public initializeForm() {
		this.bloodStockForm = this.fb.group<LabBloodStockForm>(new LabBloodStockForm());
		if (this.data.isEditMode && this.data.id) {
			this.isLoading = true;
			this.bloodStockWrapperService
				.getLabBloodStockById(this.data.id)
				.pipe(
					this.pickFirstOrUntil(),
					finalize(() => (this.isLoading = false))
				)
				.subscribe({
					next: response => {
						this.updated_at = response.updated_at ?? "";
						this.updated_by = response.updated_by_name ?? "";
						this.bloodStockForm.patchValue(LabBloodStockFormModal.mapFromViewModel(response));
					},
					error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
				});
			this.formService.setInitialFormValue(this.bloodStockForm.value);
		}
	}

	public calculateExpiryDate() {
		let collectedDate: any = this.bloodStockForm.controls.collected_date.value;
		if (!collectedDate) return;

		if (typeof collectedDate == "string") {
			collectedDate = new Date(collectedDate);
		} else if (typeof collectedDate == "object") {
			collectedDate = collectedDate.toDate();
		}

		const selectedBagType = this.bagTypeOptions.find(x => x.value == this.bloodStockForm.controls.bag_type.value);
		if (selectedBagType?.label == "42-day duration") {
			const expiryDate = collectedDate.setDate(collectedDate.getDate() + 42);
			this.bloodStockForm.controls.expiry_date.setValue(formatDate(new Date(expiryDate)));
		} else if (selectedBagType?.label == "3-day duration") {
			const expiryDate = collectedDate.setDate(collectedDate.getDate() + 3);
			this.bloodStockForm.controls.expiry_date.setValue(formatDate(new Date(expiryDate)));
		}
	}

	public createBloodStock() {
		this.bloodStockForm.markAllAsTouched();
		if (this.bloodStockForm.invalid) {
			return;
		}
		this.isLoading = true;
		let payload = LabBloodStockPayload.mapFromFormModel(this.bloodStockForm.getRawValue() as LabBloodStockFormModal);
		payload = removeEmptyOrNullFromObject(payload);

		this.bloodStockWrapperService
			.createLabBloodStock(payload)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
					const successMessage = this.translocoService.translate(
						"blood_stock_created_successfully",
						{},
						"labBloodBank"
					);
					this.utilityService.showSnackBarCloseLabel(successMessage);
					this.matDialogRef.close(response);
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	public updateBloodStock() {
		this.bloodStockForm.markAllAsTouched();
		if (
			this.bloodStockForm.invalid ||
			(this.data.isEditMode && this.formService.compareValues(this.bloodStockForm.value, this.matDialogRef))
		) {
			return;
		}
		this.isLoading = true;
		let payload = LabBloodStockPayload.mapFromFormModel(this.bloodStockForm.getRawValue() as LabBloodStockFormModal);
		payload = removeEmptyOrNullFromObject(payload);

		this.bloodStockWrapperService
			.updateLabBloodStock(this.data.id, payload)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
					const successMessage = this.translocoService.translate(
						"blood_stock_updated_successfully",
						{},
						"labBloodBank"
					);
					this.utilityService.showSnackBarCloseLabel(successMessage);
					this.matDialogRef.close(response);
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}
}
