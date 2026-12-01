import { forkJoin } from "rxjs";

import { Component, Input, OnInit } from "@angular/core";
import { FormGroup, Validators } from "@angular/forms";
import { BaseComponent } from "@shared/components/base/base.component";
import { DEFAULT_PAGE_SIZE } from "@shared/constants/utility";
import { EnumTypesApiEnum } from "@shared/enums/enum-types-api.enum";
import { getCurrentLocalDateTime } from "@shared/functions";
import { PayerCorporatePlanItemForm } from "@shared/models/forms/payer-corporate-plan.form";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { IRadio } from "@ui/controls/input-radio/input-radio.interfaces";
import { IEnumData } from "@shared/models/interfaces/http/IEnumData";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

@Component({
	selector: "app-plan-basic-info-form",
	templateUrl: "./plan-basic-info-form.component.html",
	styleUrls: ["./plan-basic-info-form.component.scss"]
})
export class PlanBasicInfoFormComponent extends BaseComponent implements OnInit {
	@Input({ required: true }) baseInfoFormControl: FormGroup<PayerCorporatePlanItemForm>;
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
    const accountCodeEnumList :ICommonFiltersV2 = {enum_type: EnumTypesApiEnum.ACCOUNT_CODE}

		forkJoin([
			this.sharedWrapperService.getEnumType(paymentEnumList),
			this.sharedWrapperService.getEnumType(reimbursementEnumList),
			this.sharedWrapperService.getEnumType(priceParameterEnumList),
      this.sharedWrapperService.getEnumType(accountCodeEnumList)
		])
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: ([paymentEnumList, reimbursementEnumList, priceParameterEnumList,accountCodeEnumList]) => {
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
          this.accountCodeList = accountCodeEnumList;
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
		this.baseInfoFormControl.controls["start_date"].clearValidators();
		this.baseInfoFormControl.controls["end_date"].clearValidators();
		this.baseInfoFormControl.controls["start_date"].setErrors(null);
		this.baseInfoFormControl.controls["end_date"].setErrors(null);

		if (this.baseInfoFormControl.controls.is_active.value) {
			this.baseInfoFormControl.controls["start_date"].setValidators([Validators.required]);

			if (this.baseInfoFormControl.controls.is_expiry.value == "Y") {
				this.baseInfoFormControl.controls["end_date"].setValidators([Validators.required]);
			}
		}

		this.baseInfoFormControl.updateValueAndValidity();
	}
}
