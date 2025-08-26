import { Component, ViewChild } from '@angular/core';
import { CorpPricingModuleEnum } from '@shared/enums/corp-pricing-module.enum';
import { ConfirmationGuard, IConfirmationGuard } from '@shared/guards/confirmation.guard';
import { BasePricingWrapperService } from '@shared/services/local-services/wrapper/base-pricing-wrapper.service';
import { NutritionItemWrapperService } from '@shared/services/local-services/wrapper/corp-nutrition-item-wrapper.service';

@Component({
  selector: 'app-nutrition-item-pricing',
  templateUrl: './nutrition-item-pricing.component.html',
  styleUrls: ['./nutrition-item-pricing.component.scss'],
  providers: [
		{
			provide: BasePricingWrapperService,
			useClass: NutritionItemWrapperService
		}
	]
})
export class NutritionItemPricingComponent {
	@ViewChild("basePriceComponent") private _basePricingComponent: IConfirmationGuard;

  public getRoute = 'nutrition_item/pricing';
  public historyRoute = 'nutrition_item/pricing';

  public pricingModuleEnum = CorpPricingModuleEnum;

	constructor(private _confirmationGuard: ConfirmationGuard) {}

  ngAfterViewInit(): void {
		this._confirmationGuard.component = this._basePricingComponent;
	}
}
