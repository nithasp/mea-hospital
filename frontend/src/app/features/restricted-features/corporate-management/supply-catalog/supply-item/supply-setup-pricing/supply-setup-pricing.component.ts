import { Component, ViewChild } from '@angular/core';
import { CorpPricingModuleEnum } from '@shared/enums/corp-pricing-module.enum';
import { ConfirmationGuard, IConfirmationGuard } from '@shared/guards/confirmation.guard';
import { BasePricingWrapperService } from '@shared/services/local-services/wrapper/base-pricing-wrapper.service';
import { CorpSupplyItemWrapperService } from '@shared/services/local-services/wrapper/corp-supply-item-wrapper.service';

@Component({
  selector: 'app-supply-setup-pricing',
  templateUrl: './supply-setup-pricing.component.html',
  styleUrls: ['./supply-setup-pricing.component.scss'],
  providers: [
		{
			provide: BasePricingWrapperService,
			useClass: CorpSupplyItemWrapperService
		}
	]
})
export class SupplySetupPricingComponent {
	@ViewChild("basePriceComponent") private _basePricingComponent: IConfirmationGuard;

  public getRoute = "supply/pricing";
  public historyRoute = "supply/pricing";

  public pricingModuleEnum = CorpPricingModuleEnum;

	constructor(private _confirmationGuard: ConfirmationGuard) {}


  ngAfterViewInit(): void {
		this._confirmationGuard.component = this._basePricingComponent;
	}

}
