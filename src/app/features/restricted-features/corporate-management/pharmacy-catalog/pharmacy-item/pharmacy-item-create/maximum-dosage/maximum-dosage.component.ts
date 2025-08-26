import { Component, Input, OnInit } from "@angular/core";
import { FormGroup, Validators } from "@angular/forms";
import { CorpPharmacyItemForm } from "@shared/models/forms/corp-pharmacy-item.form";
import { EnumTypesApiEnum } from "@shared/enums/enum-types-api.enum";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { finalize } from "rxjs";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { BaseComponent } from "@shared/components/base/base.component";
import { CorpPharmacyCatalogWrapperService } from "@shared/services/local-services/wrapper/corp-pharmacy-catalog-wrapper.servic";
import { NUMBER_WITHOUT_DECIMAL_REGEXP } from "@shared/constants/regexp";
import { IRadio } from "@ui/controls/input-radio/input-radio.interfaces";
import { TranslocoService } from "@jsverse/transloco";
import { UnitViewModel } from "@shared/models/view/unit.view";

@Component({
	selector: "app-maximum-dosage",
	templateUrl: "./maximum-dosage.component.html",
	styleUrls: ["./maximum-dosage.component.scss"]
})
export class MaximumDosageComponent extends BaseComponent implements OnInit {
	@Input() maximumDosageFormControl: FormGroup<CorpPharmacyItemForm>;
	@Input() isEdit: boolean;
	public disableHistory: boolean;
	public isLoading = false;
	public waitingTimeUnit: AutoCompleteOption<any>[] = [];

	constructor(
		private utilityService: UtilityService,
		private sharedWrapperService: SharedWrapperService,
		private corpPharmacyCatalogService: CorpPharmacyCatalogWrapperService,
		private translocoService: TranslocoService
	) {
		super();
	}

	ngOnInit(): void {
		this.getEnumData(EnumTypesApiEnum.TIME_UNIT);
		this.disableHistory = Boolean(this.maximumDosageFormControl.controls.check_history_status.value);
		this.toggleCheckHistory(this.disableHistory);
	}

	getEnumData(enum_type: string) {
		let filters: any = {
			enum_type: enum_type
		};

		this.sharedWrapperService
			.getEnumType(filters)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
					if (enum_type === EnumTypesApiEnum.TIME_UNIT) this.waitingTimeUnit = response;
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

  public get dispensingUnit(): UnitViewModel {
		return this.maximumDosageFormControl.controls.inventory_item_info.value?.dispensing_unit ?? {} as any
	}

	toggleCheckHistory(data: boolean) {
		if (data) {
			this.maximumDosageFormControl.controls["check_history"].setValidators([
				Validators.required,
        Validators.min(1)
			]);
			this.maximumDosageFormControl.controls["check_history_unit"].setValidators([
				Validators.required,
				Validators.pattern(NUMBER_WITHOUT_DECIMAL_REGEXP)
			]);
		} else {
			if (!this.isEdit) {
				this.maximumDosageFormControl.controls["check_history"].reset();
			}
			this.maximumDosageFormControl.controls["check_history"].clearValidators();
			this.maximumDosageFormControl.controls["check_history_unit"].clearValidators();
		}
		this.disableHistory = !data;
		this.maximumDosageFormControl.updateValueAndValidity();
	}
	historyRadioData: IRadio[] = [
		{
			label$: this.translocoService.selectTranslate("notify_ordering_person", {}, "corpPharmacyCatalog"),
			value: 1
		},
		{
			value: 0,
			label$: this.translocoService.selectTranslate("reason_required", {}, "corpPharmacyCatalog")
		},
		{
			value: -1,
			label$: this.translocoService.selectTranslate("order_blocked", {}, "corpPharmacyCatalog")
		}
	];
}
