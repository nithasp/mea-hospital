import { CommonModule } from "@angular/common";
import { Component, Input, OnInit } from "@angular/core";
import { TRANSLOCO_SCOPE, TranslocoModule } from "@jsverse/transloco";
import { formatChipset } from "@shared/functions/utility.functions";
import { IsEmptyPipe } from "@shared/pipes/is-empty.pipe";
import { ChipSetComponent } from "@ui/chips/chip-set/chip-set.component";
import { FormGroup, ReactiveFormsModule, Validators } from "@angular/forms";
import { MatSlideToggleChange } from "@angular/material/slide-toggle";
import { ActivatedRoute, Router } from "@angular/router";
import { TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { TEXT_AREA_MAX_CHARS, TEXT_FIELD_MAX_CHARS } from "@shared/constants/utility";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { CardComponent } from "@ui/cards/card/card.component";
import { BlockInfoComponent } from "@ui/blocks/block-info/block-info.component";
import { InputChipsComponent } from "@ui/chips/input-chips/input-chips.component";
import { InputTextComponent } from "@ui/controls/input-text/input-text.component";
import { SelectComponent } from "@ui/controls/select/select.component";
import { CardInnerComponent } from "@ui/cards/card-inner/card-inner.component";
import { InputSlideToggleComponent } from "@ui/controls/input-slide-toggle/input-slide-toggle.component";
import { InputTextareaComponent } from "@ui/controls/input-textarea/input-textarea.component";
import { InputDateComponent } from "@ui/controls/input-date/input-date.component";
import { CorpSupplyItemForm } from "@shared/models/forms/corp-supply-item.form";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { EnumTypesApiEnum } from "@shared/enums/enum-types-api.enum";
import { finalize } from "rxjs";
import { CorpSupplyItemWrapperService } from "@shared/services/local-services/wrapper/corp-supply-item-wrapper.service";

@Component({
	standalone: true,
	selector: "app-supply-create-status",
	templateUrl: "./supply-create-status.component.html",
	styleUrls: ["./supply-create-status.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "corpSupplyCatalog" }],
	imports: [
		CommonModule,
		TranslocoModule,
		IsEmptyPipe,
		ChipSetComponent,
		ReactiveFormsModule,
		CardComponent,
		BlockInfoComponent,
		InputChipsComponent,
		InputTextComponent,
		SelectComponent,
		CardInnerComponent,
		InputSlideToggleComponent,
		InputTextareaComponent,
		InputDateComponent
	]
})
export class SupplyCreateStatusComponent extends BaseComponent implements OnInit {
	@Input() statusInfoFormControl: FormGroup<CorpSupplyItemForm> | FormGroup<CorpSupplyItemForm>;
	@Input() historyCheckTimeUnit: any = [];
	@Input() disableHistory: boolean = false;

	public tmtFilter: ICommonFiltersV2 | any = {
		page_no: 1,
		page_size: 15,
		search_in: "tmt_name"
	};

	constructor(
		private router: Router,
		private activateRoute: ActivatedRoute,
		private translocoService: TranslocoService,
		private utilityService: UtilityService,
		private sharedWrapperService: SharedWrapperService,
		private supplyService: CorpSupplyItemWrapperService
	) {
		super();
	}

	public disableNotificationOrder: boolean = true;
	public descMaxChar = TEXT_FIELD_MAX_CHARS;
	public isEdit: any;
	public isLoading: boolean = false;
	public waitingTimeUnit: AutoCompleteOption<any>[] = [];

	public accountCodeFilter: ICommonFiltersV2 | any = {
		page_no: 1,
		page_size: 15,
		search_in: "account_code",
		is_active: 1
	};

	accountCodeFilterApi = (filter: ICommonFiltersV2 | any) => {
		return this.supplyService.getAuoCompleteAccountCode(filter);
	};

	tmtFilterApi = (filters: ICommonFiltersV2 | any) => {
		return this.supplyService.getAutoCompleteTmt(filters);
	};

	ngOnInit(): void {
		this.getEnum(EnumTypesApiEnum.TIME_UNIT);
		// this.statusInfoFormControl.controls["check_history_day"].setValidators([
		// 	Validators.required,
		// 	Validators.pattern(/^[0-9]+$/)
		// ]);
		// this.statusInfoFormControl.controls["check_history_time_unit"].setValidators([
		// 	Validators.required,
		// 	Validators.pattern(/^[0-9]+$/)
		// ]);
		this.statusInfoFormControl.updateValueAndValidity();
	}
	public showNotificationOrder(data: MatSlideToggleChange) {
		if (data.checked) {
			this.statusInfoFormControl.controls["order_confirm_text_status"].enable();
		} else {
			if (!this.isEdit) this.statusInfoFormControl.controls["order_confirm_text_status"].reset();
			this.statusInfoFormControl.controls["order_confirm_text_status"].clearValidators();
		}
		this.disableNotificationOrder = !data.checked;
		this.statusInfoFormControl.updateValueAndValidity();
	}

	private getEnum(enum_type: string) {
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
					this.waitingTimeUnit = response;
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}
	toggleCheckHistory(data: MatSlideToggleChange) {
		if (data.checked) {
			this.statusInfoFormControl.controls["check_history_day"].setValidators([
				Validators.required
			]);
			this.statusInfoFormControl.controls["check_history_time_unit"].setValidators([
				Validators.required
			]);
		} else {
			if (!this.isEdit) {
				this.statusInfoFormControl.controls["check_history_day"].reset();
				this.statusInfoFormControl.controls["check_history_time_unit"].reset();
			}
			this.statusInfoFormControl.controls["check_history_day"].clearValidators();
			this.statusInfoFormControl.controls["check_history_time_unit"].clearValidators();
		}
		this.statusInfoFormControl.updateValueAndValidity();
	}
}
