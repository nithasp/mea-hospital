import { Component, ViewChild } from '@angular/core';
import { CorpPricingModuleEnum } from '@shared/enums/corp-pricing-module.enum';
import { ConfirmationGuard, IConfirmationGuard } from '@shared/guards/confirmation.guard';
import { BasePricingWrapperService } from '@shared/services/local-services/wrapper/base-pricing-wrapper.service';
import { CorpServiceItemWrapperService } from '@shared/services/local-services/wrapper/corp-service-item-wrapper.service';

@Component({
  selector: 'app-service-pricing',
  templateUrl: './service-pricing.component.html',
  styleUrls: ['./service-pricing.component.scss'],
  providers : [
    {
      provide: BasePricingWrapperService,
			useClass: CorpServiceItemWrapperService
    }
  ]
})
export class ServicePricingComponent {
	@ViewChild("basePriceComponent") private _basePricingComponent: IConfirmationGuard;

  getRoute = "service/pricing";
  historyRoute = "service/pricing";

  public pricingModuleEnum = CorpPricingModuleEnum;

	constructor(private _confirmationGuard: ConfirmationGuard) {}

  ngAfterViewInit(): void {
		this._confirmationGuard.component = this._basePricingComponent;
	}

}
