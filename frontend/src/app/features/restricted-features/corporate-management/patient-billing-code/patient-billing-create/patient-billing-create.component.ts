import { catchError, finalize, Observable, throwError } from "rxjs";

import { AfterViewInit, Component, OnInit } from "@angular/core";
import { FormBuilder, FormGroup } from "@angular/forms";
import { ActivatedRoute, Router } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { BreadcrumbV2Helper } from "@shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.helper";
import { TAB_LOAD_DELAY } from "@shared/constants/utility";
import { EnumTypesApiEnum } from "@shared/enums/enum-types-api.enum";
import {
	CorpPatientBillingCodeForm,
	CorpPatientBillingCodeFormModal
} from "@shared/models/forms/corp-patient-billing-code.form";
import { CorpPatientBillingCodePayload } from "@shared/models/payload/corp-patient-billing-code.payload";
import { FormService } from "@shared/services/global-services/base/form.service";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { CorpPatientBillingCodeWrapperService } from "@shared/services/local-services/wrapper/corp-patient-billing-code-wrapper.service";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

@Component({
	selector: "app-patient-billing-create",
	templateUrl: "./patient-billing-create.component.html",
	styleUrls: ["./patient-billing-create.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "corpPatientBillingCode" }]
})
export class PatientBillingCreateComponent extends BaseComponent implements OnInit, AfterViewInit {
	public corpPatientBillingInfoFormGroup: FormGroup<CorpPatientBillingCodeForm>;
	public corpPatientBillingItemId: number;
	public isLoading: boolean = false;
	public isEdit: boolean = false;
	public updatedAt: string = "";
	public updatedBy: string = "";
	public showChildOptions: boolean = false;

	childOptions: Array<any> = [];
	ConditionPriceoptions: AutoCompleteOption<any>[];
	CatalogPriceselection: any;
	conditionId: any = null;
	catalogId: any = null;
	checkCondition: boolean = false;

	constructor(
		private fb: FormBuilder,
		private translocoService: TranslocoService,
		private breadcrumbV2: BreadcrumbV2Helper,
		private activateRoute: ActivatedRoute,
		private utilityService: UtilityService,
		private formService: FormService,
		private router: Router,
		private patientBillingWrapperServices: CorpPatientBillingCodeWrapperService,
		private sharedWrapperService: SharedWrapperService
	) {
		super();
	}

	ngAfterViewInit() {
		setTimeout(() => {
			this.setBreadcrumbV2();
		}, TAB_LOAD_DELAY);
	}

	ngOnInit(): void {
		this.fetchCatalogPrices(EnumTypesApiEnum.CATALOG_PRICE);
		this.fetchConditionPrices(EnumTypesApiEnum.CONDITION_PRICE);
		this.initializeRouteParams();
		this.initializeForm();
	}

	private initializeRouteParams(): void {
		this.activateRoute.params.pipe(this.pickUntil()).subscribe((params: any) => {
			if (params?.id) {
				this.corpPatientBillingItemId = Number(params.id);
				this.isEdit = true;
			}
		});
	}

	private fetchConditionPrices(enumType: EnumTypesApiEnum): void {
		const filters: any = { enum_type: enumType };
		this.fetchEnumType(filters).pipe(this.pickFirstOrUntil()).subscribe(response => {
			this.ConditionPriceoptions = response;
		});
	}

	private fetchCatalogPrices(enumType: EnumTypesApiEnum): void {
		const filters: any = { enum_type: enumType };
		this.fetchEnumType(filters).pipe(this.pickFirstOrUntil()).subscribe(response => {
			this.childOptions = response;
		});
	}

	private fetchEnumType(filters: any): Observable<any> {
		return this.sharedWrapperService.getEnumType(filters).pipe(
			this.pickFirstOrUntil(),
			finalize(() => (this.isLoading = false)),
			catchError(error => {
				this.utilityService.displayErrorSnackbarWithMessage(error.error.data);
				return throwError(error);
			})
		);
	}

	private setBreadcrumbV2(): void {
		this.breadcrumbV2.setBreadcrumbV2({
			headerTitle: this.translocoService.selectTranslate("corp_patient_billing_code", {}, "breadcrumb"),
			items: [
				{
					label: this.translocoService.selectTranslate("billing_code", {}, "breadcrumb"),
					url: "/corporate-management/patient-billing-code"
				},
				{
					label: this.translocoService.selectTranslate("opd_billing_code", {}, "breadcrumb"),
					url: "/corporate-management/patient-billing-code"
				},
				{
					label: this.translocoService.selectTranslate("opd_billing_code_create", {}, "breadcrumb"),
					url: "/corporate-management/patient-billing-code/create"
				}
			]
		});
	}

	private initializeForm() {
		this.corpPatientBillingInfoFormGroup = this.fb.group<CorpPatientBillingCodeForm>(new CorpPatientBillingCodeForm());
		if (this.corpPatientBillingItemId) {
			this.isLoading = true;
			this.fetchPatientBillingCode(this.corpPatientBillingItemId);
		}
	}

	private getconditionId(condition: any): number | null {
		const selectedOption = this.ConditionPriceoptions?.find(data => data.value === condition);
		this.corpPatientBillingInfoFormGroup.controls.catalog_price.setValue(selectedOption?.id);
		return selectedOption ? selectedOption.id : null;
	}

	private getcatalogId(condition: any): number | null {
		this.fetchCatalogPrices(EnumTypesApiEnum.CATALOG_PRICE);
		const selectedOption = this.childOptions.find(data => data.value === condition);
		return selectedOption ? selectedOption.id : null;
	}

	private fetchPatientBillingCode(id: number): void {
		this.patientBillingWrapperServices.getPatientBillingItemById(id).pipe(this.pickFirstOrUntil()).subscribe(data => {
			if (data) {
				this.checkCondition = data.condition_price_name === "catalog_price";
				if (!this.checkCondition) this.resetCatalogPriceControl();
				this.conditionId = this.getconditionId(data.condition_price);
				this.catalogId = this.getcatalogId(data.catalog_price);
				const mappedData = CorpPatientBillingCodeFormModal.mapFromViewModel(data);
				this.corpPatientBillingInfoFormGroup.patchValue(mappedData);
				if (this.conditionId) {
					this.corpPatientBillingInfoFormGroup.controls.condition_price.setValue(this.conditionId);
				}
				if (this.catalogId) {
					this.corpPatientBillingInfoFormGroup.controls.catalog_price.setValue(this.catalogId);
				}
				this.updatedAt = data?.updated_at;
				this.updatedBy = data?.updated_by_name;

				this.formService.setInitialFormValue(this.corpPatientBillingInfoFormGroup.getRawValue());
				//console.log("xoxoxo", this.formService.setInitialFormValue(this.corpPatientBillingInfoFormGroup.getRawValue()));
			} else {
				console.error("No data received for id:", id);
			}

			this.isLoading = false;
		});
	}

	public onSubmitBillingCodeInfo() {
		this.corpPatientBillingInfoFormGroup.markAllAsTouched();

		if (this.corpPatientBillingInfoFormGroup.invalid) {
			this.utilityService.scrollToError();
			return;
		}
		const payload = CorpPatientBillingCodePayload.mapFromFormModel(
			this.corpPatientBillingInfoFormGroup.getRawValue() as CorpPatientBillingCodeFormModal
		);

		//console.log("payload", payload);

		this.isLoading = true;
		this.isEdit ? this.updateBillingCode(this.corpPatientBillingItemId, payload) : this.createBillingCode(payload);
	}

	private createBillingCode(payload: CorpPatientBillingCodePayload) {
		this.isLoading = false;
		this.patientBillingWrapperServices
			.createBillingCodeInformation(payload)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
					const successMessage = this.translocoService.translate(
						"patient_billing_code_created_successfully",
						{},
						"corpPatientBillingCode"
					);
					this.utilityService.showSnackBarCloseLabel(successMessage);
					this.routeToBack();
				},
				error: err => {
					this.utilityService.displayErrorSnackbarWithMessage(err.error.data);
				}
			});
	}
	private updateBillingCode(id: any, payload: CorpPatientBillingCodePayload) {
		this.isLoading = false;
		this.patientBillingWrapperServices.updatePatientBillingItem(id, payload).pipe(this.pickFirstOrUntil()).subscribe({
			next: res => {
				const successMessage = this.translocoService.translate(
					"patient_billing_code_updated_successfully",
					{},
					"corpPatientBillingCode"
				);
				this.routeToBack();
				this.utilityService.showSnackBarCloseLabel(successMessage);
			},
			error: err => {
				this.utilityService.displayErrorSnackbarWithMessage(err.error.data);
			}
		});
	}

	public updateValidity() {
		this.corpPatientBillingInfoFormGroup.updateValueAndValidity();
	}

	onConditionPriceChange(event: any) {
		const selectedValue = event.value;
		if (selectedValue === EnumTypesApiEnum.CATALOG_PRICE) {
			this.fetchCatalogPrices(EnumTypesApiEnum.CATALOG_PRICE);
			this.showChildOptions = true;
		} else {
			this.resetCatalogPriceControl();
			this.checkCondition = false;
		}
		this.corpPatientBillingInfoFormGroup.get("catalog_price")!.updateValueAndValidity();
	}

	onCatalogPriceChange(event: any) {
		const selectedValue = event.id;
		this.CatalogPriceselection = selectedValue;
	}

	private resetCatalogPriceControl() {
		const catalogPriceControl = this.corpPatientBillingInfoFormGroup.get("catalog_price");
		catalogPriceControl!.clearValidators();
		catalogPriceControl!.setValue(null);
		catalogPriceControl!.updateValueAndValidity();
		this.childOptions = [];
		this.showChildOptions = false;
	}

	public routeToBack() {
		this.router.navigate([`/corporate-management/patient-billing-code`]);
	}
}
