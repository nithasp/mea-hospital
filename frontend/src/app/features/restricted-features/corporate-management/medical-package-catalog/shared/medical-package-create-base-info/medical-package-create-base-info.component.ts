import { finalize, takeUntil } from "rxjs";

import { CommonModule } from "@angular/common";
import { Component, Input, OnInit, ViewChild } from "@angular/core";
import { FormGroup, ReactiveFormsModule, Validators } from "@angular/forms";
import { MatSlideToggleChange } from "@angular/material/slide-toggle";
import { ActivatedRoute, Router } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoModule, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { CATALOG_CONFIG } from "@shared/constants/catalog-config";
import { TEXT_AREA_MAX_CHARS } from "@shared/constants/utility";
import { TranslationLanguageEnum } from "@shared/enums/translation-language.enum";

import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { IsEmptyPipe } from "@shared/pipes/is-empty.pipe";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { CorpSupplyItemHttpService } from "@shared/services/local-services/http/corp-supply-item-http.service";
import { CorpSupplyItemWrapperService } from "@shared/services/local-services/wrapper/corp-supply-item-wrapper.service";
import { BlockInfoComponent } from "@ui/blocks/block-info/block-info.component";
import { CardComponent } from "@ui/cards/card/card.component";
import { CardInnerComponent } from "@ui/cards/card-inner/card-inner.component";
import { ChipSetComponent } from "@ui/chips/chip-set/chip-set.component";
import { IChipInputs } from "@ui/chips/chips.interfaces";
import { InputChipsComponent } from "@ui/chips/input-chips/input-chips.component";
import { InputSlideToggleComponent } from "@ui/controls/input-slide-toggle/input-slide-toggle.component";
import { InputTextComponent } from "@ui/controls/input-text/input-text.component";
import { InputTextareaComponent } from "@ui/controls/input-textarea/input-textarea.component";
import { SelectComponent } from "@ui/controls/select/select.component";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { TextInfoComponent } from "@ui/text/text-info/text-info.component";
import { InputRadioComponent } from "@ui/controls/input-radio/input-radio.component";
import { InputDateComponent } from "@ui/controls/input-date/input-date.component";
import { CorpMedicalPackageItemForm, CorpMedicalPackageItemFormModel } from "@shared/models/forms/corp-medical-package-item.form";
import { getCurrentDateTime} from "@shared/functions";
import { EnumTypesApiEnum } from "@shared/enums/enum-types-api.enum";
import { CatalogPricingStateService } from "@shared/services/local-services/state/catalog-pricing-state.service";
import { CatalogMedicalPackageStateService } from "@shared/services/local-services/state/catalog-medical-package-state.service";

@Component({
  standalone: true, 
  selector: 'app-medical-package-create-base-info', 
  templateUrl: './medical-package-create-base-info.component.html',
  styleUrl: './medical-package-create-base-info.component.scss',
  providers: [
		{ provide: TRANSLOCO_SCOPE, useValue: "corpMedicalPackageCatalog" },
		CorpSupplyItemWrapperService,
		CorpSupplyItemHttpService,
		CatalogPricingStateService,
		
	],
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
    TextInfoComponent,
    InputRadioComponent,
    InputDateComponent
	]
})
export class MedicalPackageCreateBaseInfoComponent extends BaseComponent implements  OnInit {

  @Input() baseInfoFormControl: FormGroup<CorpMedicalPackageItemForm> | FormGroup<CorpMedicalPackageItemForm>;
  @Input() keyWords: IChipInputs[] = [];
  @Input() disableNotificationOrder: any = true;
  public descMaxChar = TEXT_AREA_MAX_CHARS;
  public isLoading: boolean = false;
  pricingTypeOptions =[
    {
      id:1,     
      value: 1,
			label: "Custom price",
			checked: true
    },
    {
      id:2,
      value: 2,
			label: "Actual item price",
			checked: false          
    }
  ];
  
  public waitingTimeUnit: AutoCompleteOption<any>[] = [];
  public packageItemId:number;

  constructor(
		private router: Router,
		private activateRoute: ActivatedRoute,
		private translocoService: TranslocoService,
		private utilityService: UtilityService,
		private supplyService: CorpSupplyItemWrapperService,
		private sharedWrapperService: SharedWrapperService,
		private _catalogMedicalPackageStateService: CatalogMedicalPackageStateService
	) {
		super();
	}

  ngOnInit(): void {
    this.getEnum(EnumTypesApiEnum.TIME_UNIT);		
		this.baseInfoFormControl.updateValueAndValidity();
    this.baseInfoFormControl.controls.is_active.setValue(1);
    this.baseInfoFormControl.controls.active_date.setValue(getCurrentDateTime("DD-MM-YYYY"))
    this.activateRoute.params.pipe(this.pickUntil()).subscribe((params: any) => {
			this.packageItemId = params.id;
			if (!!this.packageItemId) {
				this.disableNotificationOrder = true;
			}
		});
  }

	get isEdit() {
		return this.packageItemId;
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

  public pricingTypeChanged(event:number){
	const customPrice = (event === 2) ? true : false;
	this.baseInfoFormControl.controls.is_custom.setValue(event)
	this._catalogMedicalPackageStateService.setIsCustomPricing(customPrice)
  }


	public showNotificationOrder(data: MatSlideToggleChange) {
		if (data.checked) {
			this.baseInfoFormControl.controls["order_notification_message"].enable();
		} else {
			if (!this.isEdit) this.baseInfoFormControl.controls["order_notification_message"].reset();
			this.baseInfoFormControl.controls["order_notification_message"].clearValidators();
		}
		this.disableNotificationOrder = !data.checked;
		this.baseInfoFormControl.updateValueAndValidity();
	}

  public toggleCheckHistory(data: MatSlideToggleChange){
    if (data.checked) {
			this.baseInfoFormControl.controls["check_history_day"].setValidators([
				Validators.required
			]);
			this.baseInfoFormControl.controls["check_history_unit"].setValidators([
				Validators.required
			]);
		} else {
			if (!this.isEdit) {
				this.baseInfoFormControl.controls["check_history_day"].reset();
				this.baseInfoFormControl.controls["check_history_unit"].reset();
			}
			this.baseInfoFormControl.controls["check_history_day"].clearValidators();
			this.baseInfoFormControl.controls["check_history_unit"].clearValidators();
		}
		this.baseInfoFormControl.updateValueAndValidity();
  }

  public onActiveDateToggleChange(data: MatSlideToggleChange) {
    if(data.checked){
      this.baseInfoFormControl.controls.is_active.setValue(1);
      this.baseInfoFormControl.controls.active_date.setValue(getCurrentDateTime("DD-MM-YYYY"))
    }else{
      this.baseInfoFormControl.controls.is_active.setValue(0);
      this.baseInfoFormControl.controls.active_date.reset();
    }   
  }  
}
