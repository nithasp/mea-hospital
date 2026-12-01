import { finalize, tap } from "rxjs";
import { Component, OnInit } from "@angular/core";
import { FormBuilder, FormGroup } from "@angular/forms";
import {  MatDialogRef } from "@angular/material/dialog";
import { BaseComponent } from "@shared/components/base/base.component";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { PersonnelInformationSearchModalComponent } from "../../../setting/shared-modal/personnel-information-search-modal/personnel-information-search-modal.component";
import { HealthCareWrapperService } from "../../core/services/wrapper/health-care-wrapper.service";
import { IHealthComunityFilters } from "../../../setting/core/interfaces/base/IFilters";
import { ICommunityHealth } from "../../core/interfaces/http/ICommunityHealth";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { ExchangeManagementForm, ExchangeManagementFormModel } from "../../core/models/forms/exchange-management.form";

@Component({
	selector: "app-exchange-management-modal",
	templateUrl: "./exchange-management-modal.component.html",
	styleUrls: ["./exchange-management-modal.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "healthPromotion" }]
})
export class ExchangeManagementModalComponent extends BaseComponent implements OnInit {
	formGroupExchangeManagement: FormGroup<ExchangeManagementForm>;
	isLoading: boolean = false;

	employeeData: ICommunityHealth[] = [];
	pageConfig: IHealthComunityFilters = {
		page: 1,
		per_page: -1,
		search_word: ""
	};

	exchangeManagementId: number;

	constructor(
		private matDialogRef: MatDialogRef<PersonnelInformationSearchModalComponent>,
		private utilityService: UtilityService,
		private healthCareWrapperService: HealthCareWrapperService,
		private fb: FormBuilder,
		private translocoService: TranslocoService
	) {
		super();
	}

	ngOnInit() {
		this.formGroupExchangeManagement = this.fb.group<ExchangeManagementForm>(new ExchangeManagementForm());
		this.getExchangeManagementDetail();
	}

	getExchangeManagementDetail() {
		this.isLoading = true;

		this.healthCareWrapperService
			.getExchangeManagementDetail(1)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
					this.formGroupExchangeManagement.patchValue(ExchangeManagementFormModel.mapFromViewModel(response as any));
					this.exchangeManagementId = response?.id;
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}

	editExchangeManagementDetail() {
		this.formGroupExchangeManagement.markAllAsTouched();

		if (this.formGroupExchangeManagement.invalid) {
			const message = this.translocoService.translate("fill_details_completely", {}, "healthPromotion");
			this.utilityService.displayErrorSnackbarWithMessage(message);
			return;
		}

		const payload: any = {
			id: this.exchangeManagementId,
			...this.formGroupExchangeManagement.value
		};

		this.healthCareWrapperService
			.editExchangeManagementDetail(payload)
			.pipe(this.pickFirstOrUntil())
			.pipe(
				tap({
					subscribe: () => (this.isLoading = true),
					finalize: () => (this.isLoading = false)
				})
			)
			.subscribe({
				next: response => {
					const message = this.translocoService.translate(
						"exchange_management_updated_successfully",
						{},
						"healthPromotion"
					);
					this.utilityService.showSnackBarCloseLabel(message);
					this.matDialogRef.close();
				},
				error: err => {
					this.utilityService.displayErrorSnackbarWithMessage(err.error.message);
				}
			});
	}

  handleCloseModal() {
    this.matDialogRef.close();
  }
}
