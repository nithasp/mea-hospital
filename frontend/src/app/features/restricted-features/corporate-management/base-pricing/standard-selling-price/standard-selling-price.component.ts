/* eslint-disable @angular-eslint/no-empty-lifecycle-method */
import { CommonModule } from "@angular/common";
import { Component, Input, OnInit } from "@angular/core";
import { FormGroup, ReactiveFormsModule } from "@angular/forms";
import { RouterLink, RouterLinkActive } from "@angular/router";
import { HeaderModule } from "@layout/header/header.module";
import { PageModule } from "@layout/page/page.module";
import { PageLayoutsModule } from "@layout/page-layouts/page-layouts.module";
import { TRANSLOCO_SCOPE, TranslocoModule } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { ErrorHandlerComponent } from "@shared/components/wrapper/error-handler/error-handler.component";
import { CorpCatalogPricingForm } from "@shared/models/forms/corp-catalog-pricing.form";
import { BlockInfoComponent } from "@ui/blocks/block-info/block-info.component";
import { BreadcrumbComponent } from "@ui/breadcrumb/breadcrumb.component";
import { CardComponent } from "@ui/cards/card/card.component";
import { InputSlideToggleComponent } from "@ui/controls/input-slide-toggle/input-slide-toggle.component";
import { InputTextComponent } from "@ui/controls/input-text/input-text.component";
import { SelectComponent } from "@ui/controls/select/select.component";
import { IncomeTypeWrapperService } from "@shared/services/local-services/wrapper/income-type-wrapper.service";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { NGX_MASK_CUSTOM_PATTERN } from "@shared/constants/ngx-mask-custom-pattern";
import { CatalogPricingStateService } from "@shared/services/local-services/state/catalog-pricing-state.service";
import { CURRENCY_SYMBOL } from "@shared/constants/utility";
import { CorpPricingModuleEnum } from "@shared/enums/corp-pricing-module.enum";

@Component({
	standalone: true,
	selector: "app-standard-selling-price",
	templateUrl: "./standard-selling-price.component.html",
	styleUrls: ["./standard-selling-price.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "corporateManagement" }],
	imports: [
		CommonModule,
		RouterLink,
		RouterLinkActive,
		TranslocoModule,
		ReactiveFormsModule,
		PageLayoutsModule,
		HeaderModule,
		PageModule,
		BreadcrumbComponent,
		ErrorHandlerComponent,
		CardComponent,
		BlockInfoComponent,
		InputSlideToggleComponent,
		InputTextComponent,
		SelectComponent
	]
})
export class StandardSellingPriceComponent extends BaseComponent implements OnInit {
	@Input({ required: true }) basePricingForm: FormGroup<CorpCatalogPricingForm>;
	@Input() isModuleFrom: string;

	protected maskPattern = NGX_MASK_CUSTOM_PATTERN.ALL_CHARACTERS;
	public currencySymbol = CURRENCY_SYMBOL;
	public pricingModuleEnum = CorpPricingModuleEnum;

	constructor(
		private _incomeTypeWrapperService: IncomeTypeWrapperService,
		private _catalogPricingStateService: CatalogPricingStateService
	) {
		super();
	}
	ngOnInit(): void {}

	protected incomeTypeListApi = (filters: ICommonFiltersV2) => {
		if (filters.search_text) {
			filters.search_in = "code_id,sequence,english_name,regional_name";
		} else {
			delete filters.search_in;
		}
		return this._incomeTypeWrapperService.getIncomeTypeListAutocomplete(filters);
	};

	public get inventoryPrice(): number {
		return Number(
			this._catalogPricingStateService.currentItemFormDataValue?.controls?.["inventory_item_info"]?.value
				?.inventory_price ??
				this.basePricingForm.controls.inventory_price.value ??
				0
		);
	}

	public get showInventoryPrice(): boolean {
		return (
			!!this.basePricingForm.controls.inventory_price_status.value &&
			(this.isModuleFrom === this.pricingModuleEnum.DRUG_ITEM || this.isModuleFrom === this.pricingModuleEnum.SUPPLY)
		);
	}

	public inventoryPriceToggleChanged(): void {
		if (this.showInventoryPrice) {
			this.basePricingForm.controls.inventory_price.setValue(this.inventoryPrice);
			this.basePricingForm.controls.opdPrice.setValue(this.inventoryPrice);
			this.basePricingForm.controls.ipdPrice.setValue(this.inventoryPrice);
		}
	}
}
