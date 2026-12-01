import { Component, Inject, OnInit, ViewChild } from "@angular/core";
import { FormBuilder, FormGroup } from "@angular/forms";
import { MAT_DIALOG_DATA, MatDialogRef } from "@angular/material/dialog";
import { ActivatedRoute, Router } from "@angular/router";
import { TRANSLOCO_SCOPE } from "@jsverse/transloco";
import { PayerType, PayerTypeApi } from "@shared/enums/payer-duplication.enum";
import { PayerTypeDuplicateFrom } from "@shared/models/forms/payer-type-duplicate.fomr";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { PayerTypeWrapperService } from "@shared/services/local-services/wrapper/payer-type-wrapper.service";
import { SelectComponent } from "@ui/controls/select/select.component";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

import { GetCompanyNameService } from "../../../../shared/services/get-company-name.service";

@Component({
	selector: "app-government-duplicate-form-plan",
	templateUrl: "./government-duplicate-form-plan.component.html",
	styleUrls: ["./government-duplicate-form-plan.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "payerType" }]
})
export class GovernmentDuplicateFormPlanComponent implements OnInit {
	@ViewChild("companyName") companyName: SelectComponent;
	public isLoading = false;
	public payerDuplicationFrom: FormGroup<PayerTypeDuplicateFrom>;
	public payerTypeDisplayOption: Array<AutoCompleteOption<any>> = [];
	public companyNameFilter: ICommonFiltersV2 | any = {
		payer_type: PayerTypeApi.INSURANCE_MANAGEMENT,
		page_no: 1,
		page_size: 15
	};
	public companyId: string;
	public duplicatePlanId: string;
	constructor(
		private fb: FormBuilder,
		private payerTypeWrapperService: PayerTypeWrapperService,
		private activateRoute: ActivatedRoute,
		@Inject(MAT_DIALOG_DATA)
		public data: {
			company_id: string;
		},
		private matDialogRef: MatDialogRef<GovernmentDuplicateFormPlanComponent>,
		private router: Router,
		private companyNameService: GetCompanyNameService
	) {}

	ngOnInit(): void {
		this.payerDuplicationFrom = this.fb.group<PayerTypeDuplicateFrom>(new PayerTypeDuplicateFrom());
		this.payerTypeDisplayOption = [
			{
				id: PayerType.INSURANCE_MANAGEMENT,
				value: "Insurance Management",
				data: { API_router: PayerTypeApi.INSURANCE_MANAGEMENT }
			},
			{
				id: PayerType.CORPORATE_COMPANY_CONTRACT,
				value: "Corporate Company Contract",
				data: { API_router: PayerTypeApi.CORPORATE_COMPANY_CONTRACT }
			},
			{
				id: PayerType.GOVERNMENT_MANAGEMENT,
				value: "Government Management",
				data: { API_router: PayerTypeApi.GOVERNMENT_MANAGEMENT }
			}
		];
	}

	public payerTypeSelect(data: any) {
		this.companyNameFilter.payer_type = data.data.API_router;
		this.companyName.loadDataFromServerV2();
	}

	public companyNameFromApi = (filters: ICommonFiltersV2 | any) => {
		return this.payerTypeWrapperService.getCompanyNameApi(this.companyNameFilter);
	};

	onCompanySelected(selectedOption: any) {
		const companyIdCC = selectedOption.data.company_id?.toString() || selectedOption.data.goverment_id?.toString();
		this.duplicatePlanId = companyIdCC;
		const companyNameCC = selectedOption.data.company_name || selectedOption.data.goverment_name;
		this.payerDuplicationFrom.get("company_name")!.setValue(companyNameCC);
	}

	public copyItem() {
		this.payerDuplicationFrom.markAllAsTouched();
		if (this.payerDuplicationFrom.invalid) {
			return;
		}
		const payerFormData = this.payerDuplicationFrom.getRawValue();
		this.companyNameService.changeCompanyName(payerFormData.company_name as string);
		this.router.navigate([
			`payer-type/${payerFormData.payer_type}/duplicate-create/${payerFormData.company_id}/${this.duplicatePlanId}/plan/create`
		]);
		this.matDialogRef.close();
	}
}
