import { forkJoin } from "rxjs";

import { Component, Input, OnInit } from "@angular/core";
import { FormGroup, Validators } from "@angular/forms";
import { BaseComponent } from "@shared/components/base/base.component";
import { DEFAULT_PAGE_SIZE } from "@shared/constants/utility";
import { EnumTypesApiEnum } from "@shared/enums/enum-types-api.enum";
import { getCurrentLocalDateTime } from "@shared/functions/date.functions";
import { PayerInsurancePlanItemForm } from "@shared/models/forms/payer-insurance-plan.form";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { IRadio } from "@ui/controls/input-radio/input-radio.interfaces";
import { AutoCompleteData, AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { IEnumData } from "@shared/models/interfaces/http/IEnumData";

@Component({
	selector: "app-corp-plan-basic-info-form",
	templateUrl: "./corp-plan-basic-info-form.component.html",
	styleUrls: ["./corp-plan-basic-info-form.component.scss"]
})
export class CorpPlanBasicInfoFormComponent extends BaseComponent implements OnInit {
	@Input({ required: true }) baseInfoFormControl: FormGroup<PayerInsurancePlanItemForm>;
	@Input() corpItemId: number | null;
	@Input() companyName: string = "";

	public paymentByList: IRadio[] = [];
	public reimbursementModelList: IRadio[] = [];
	public priceParameterList: IRadio[] = [];

  public accountCodeList :  Array<AutoCompleteOption<IEnumData>> = []


	public pageConfig: ICommonFiltersV2 = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE,
		is_active: 1
	};

	public listRadio: IRadio[] = [
		{
			label: "No Expiry Date",
			thaiLabel: "ไม่มีวันหมดอายุ",
			value: "N"
		},
		{
			label: "Set Period",
			thaiLabel: "กำหนดระยะเวลา",
			value: "Y"
		}
	];

	public todayDate = getCurrentLocalDateTime();

	constructor(private sharedWrapperService: SharedWrapperService, private utilityService: UtilityService) {
		super();
	}

	ngOnInit(): void {
		this.getEnumData();
		this.onActiveStatusPlanChange();
	}

	private getEnumData() {
		const paymentEnumList: ICommonFiltersV2 = { enum_type: EnumTypesApiEnum.PAYMENT_BY };
		const reimbursementEnumList: ICommonFiltersV2 = { enum_type: EnumTypesApiEnum.REIMBURSEMENT_MODEL };
		const priceParameterEnumList: ICommonFiltersV2 = { enum_type: EnumTypesApiEnum.PRICE_PARAMETER };
    const accountCodeList: ICommonFiltersV2 = { enum_type: EnumTypesApiEnum.ACCOUNT_CODE };

		forkJoin([
			this.sharedWrapperService.getEnumType(paymentEnumList),
			this.sharedWrapperService.getEnumType(reimbursementEnumList),
			this.sharedWrapperService.getEnumType(priceParameterEnumList),
      this.sharedWrapperService.getEnumType(accountCodeList)
		])
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: ([paymentEnumList, reimbursementEnumList, priceParameterEnumList, accountCodeList]) => {
					paymentEnumList.forEach(enumItem => {
						this.paymentByList.push({
							value: enumItem.id,
							label: enumItem.value?.toString(),
							thaiLabel: enumItem.value?.toString()
						});
					});

					reimbursementEnumList.forEach(enumItem => {
						this.reimbursementModelList.push({
							value: enumItem.id,
							label: enumItem.value?.toString(),
							thaiLabel: enumItem.value?.toString()
						});
					});

					priceParameterEnumList.forEach(enumItem => {
						this.priceParameterList.push({
							value: enumItem.id,
							label: enumItem.value?.toString(),
							thaiLabel: enumItem.value?.toString()
						});
					});

          this.accountCodeList = accountCodeList
					if (!this.corpItemId) {
						this.baseInfoFormControl.controls.payment_by.setValue(this.paymentByList[0].value);
						this.baseInfoFormControl.controls.reimbursement_model.setValue(this.reimbursementModelList[0].value);
						this.baseInfoFormControl.controls.price_parameter.setValue(this.priceParameterList[0].value);
					}
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	public onActiveStatusPlanChange() {
		if (this.baseInfoFormControl.controls.is_expiry.value == "Y") {
			this.baseInfoFormControl.controls["end_date"].setValidators([Validators.required]);
		} else {
			this.baseInfoFormControl.controls["end_date"].clearValidators();
		}

		this.baseInfoFormControl.updateValueAndValidity();
	}
}
