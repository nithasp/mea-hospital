import { finalize, forkJoin } from "rxjs";

import { Component, Inject, OnInit, ViewChild } from "@angular/core";
import { FormBuilder, FormGroup } from "@angular/forms";
import { MAT_DIALOG_DATA, MatDialogRef } from "@angular/material/dialog";
import { TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { DEFAULT_NOTES_TEXT_AREA } from "@shared/constants/utility";
import { EnumTypesApiEnum } from "@shared/enums/enum-types-api.enum";
import { LabBloodBankStatusEnum } from "@shared/enums/lab-blood-bank.enum";
import { getCurrentDateTime } from "@shared/functions/date.functions";
import { removeEmptyOrNullFromObject } from "@shared/functions/utility.functions";
import { LabBloodReserveForm, LabBloodReserveFormModal } from "@shared/models/forms/lab-blood-reserve-.form";
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { IPatient } from "@shared/models/interfaces/http/IPatient";
import { LabBloodReservePayload } from "@shared/models/payload/lab-blood-reserve.payload";
import { AppUserViewModel } from "@shared/models/view/app-user.view";
import { LabBloodStockViewModel } from "@shared/models/view/lab-blood-stock.view";
import { FormService } from "@shared/services/global-services/base/form.service";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { AuthenticationService } from "@shared/services/global-services/http/authentication.service";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { CompanyWrapperService } from "@shared/services/local-services/wrapper/company-wrapper.service";
import { LabBloodStockWrapperService } from "@shared/services/local-services/wrapper/lab-blood-stock-wrapper.service";
import { PatientWrapperService } from "@shared/services/local-services/wrapper/patient-wrapper.service";
import { SelectComponent } from "@ui/controls/select/select.component";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

@Component({
	selector: "app-blood-reserve",
	templateUrl: "./blood-reserve.component.html",
	styleUrls: ["./blood-reserve.component.scss"]
})
export class BloodReserveComponent extends BaseComponent implements OnInit {
	@ViewChild("patientIdSelect") private _patientIdSelect: SelectComponent;
	@ViewChild("patientNameSelect") private _patientNameSelect: SelectComponent;

	public bloodReserveForm: FormGroup<LabBloodReserveForm>;
	public isLoading = false;
	public bloodGroupOptions: Array<AutoCompleteOption<any>>;
	public bloodRHOptions: Array<AutoCompleteOption<any>>;
	public noteMaxChar = DEFAULT_NOTES_TEXT_AREA;
	public todayDate = getCurrentDateTime();
	public bloodBankStatusEnum = LabBloodBankStatusEnum;
	public organizationId: string = "";
	public currentUser: AppUserViewModel;
	public isPatientIdReload: boolean = false;
	public isPatientNameReload: boolean = false;

	constructor(
		private fb: FormBuilder,
		private formService: FormService,
		private translocoService: TranslocoService,
		private matDialogRef: MatDialogRef<BloodReserveComponent>,
		private utilityService: UtilityService,
		private bloodStockWrapperService: LabBloodStockWrapperService,
		private patientWrapperService: PatientWrapperService,
		private sharedWrapperService: SharedWrapperService,
		private companyWrapperService: CompanyWrapperService,
		private authenticationService: AuthenticationService,
		@Inject(MAT_DIALOG_DATA)
		public data: {
			bloodStockInfo: LabBloodStockViewModel;
		}
	) {
		super();
	}

	ngOnInit(): void {
		this.getEnumData();
		this.initializeForm();
		this.getCompanyDetails();
		this.getCurrentUser();
	}

	public patientIDFilterAPI = (pageConfig: ICommonFilters, search: string) => {
		pageConfig.q.orSearches = { id: search };
		return this.bloodStockWrapperService.getAutoCompletePatientId(this.organizationId, pageConfig);
	};

	public patientNameFilterAPI = (pageConfig: ICommonFilters, search: string) => {
		pageConfig.q.orSearches = { firstName: search, firstName_th: search, lastName: search, lastName_th: search };
		return this.patientWrapperService.getPatientAutocompletefullNameWithoutID(this.organizationId, pageConfig);
	};

	public getCurrentUser() {
		this.authenticationService.currentUser$.pipe(this.pickUntil()).subscribe({
			next: userData => {
				this.currentUser = userData;
			}
		});
	}

	private getCompanyDetails() {
		this.companyWrapperService
			.getFirstCompanyDetails()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: data => {
					if (!data.idUlid) return;
					this.organizationId = data.idUlid;
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}

	public getEnumData() {
		const bloodGroup: ICommonFiltersV2 = { enum_type: EnumTypesApiEnum.BLOOD_GROUP };
		const bloodGroupRH: ICommonFiltersV2 = { enum_type: EnumTypesApiEnum.BLOOD_GROUP_RH };

		forkJoin([this.sharedWrapperService.getEnumType(bloodGroup), this.sharedWrapperService.getEnumType(bloodGroupRH)])
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: ([bloodGroup, bloodRH]) => {
					this.bloodGroupOptions = bloodGroup ?? [];
					this.bloodRHOptions = bloodRH ?? [];
				}
			});
	}

	public initializeForm() {
		this.bloodReserveForm = this.fb.group<LabBloodReserveForm>(new LabBloodReserveForm());
		this.bloodReserveForm.controls.reserved_date.setValue(this.todayDate);
	}

	public patientIDValueChanges(event: AutoCompleteOption<IPatient>) {
		if (!event.id) return;
		this.bloodReserveForm.controls.patient_name.setValue(event.id);
		this._patientNameSelect.pageConfig.q.selectedIdOnTop = [event.id];
		this._patientNameSelect.setInitialValueAsDefault = true;
		this._patientNameSelect.isSetDefaultValue = true;
		this.isPatientNameReload = !this.isPatientNameReload;
	}

	public patientNameValueChanges(event: AutoCompleteOption<IPatient>) {
		if (!event.id) return;
		this.bloodReserveForm.controls.patient_id.setValue(event.id);
		this._patientIdSelect.pageConfig.q.selectedIdOnTop = [event.id];
		this._patientIdSelect.setInitialValueAsDefault = true;
		this._patientIdSelect.isSetDefaultValue = true;
		this.isPatientIdReload = !this.isPatientIdReload;
	}

	public reserveBloodStock() {
		this.bloodReserveForm.markAllAsTouched();
		if (this.bloodReserveForm.invalid) {
			return;
		}
		this.isLoading = true;
		let payload = LabBloodReservePayload.mapFromFormModel(
			this.bloodReserveForm.getRawValue() as LabBloodReserveFormModal
		);
		payload.stock_id = this.data.bloodStockInfo.id;
		payload.reserved_status = this.bloodBankStatusEnum.RESERVED;
		payload = removeEmptyOrNullFromObject(payload);
		this.bloodStockWrapperService
			.reserveBloodStock(payload)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
					const successMessage = this.translocoService.translate(
						"blood_stock_reserved_successfully",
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
