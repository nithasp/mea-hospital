import { Component, ViewChild } from '@angular/core';
import { CorpPricingModuleEnum } from '@shared/enums/corp-pricing-module.enum';
import { ConfirmationGuard, IConfirmationGuard } from '@shared/guards/confirmation.guard';
import { BasePricingWrapperService } from '@shared/services/local-services/wrapper/base-pricing-wrapper.service';
import { RadiologyItemWrapperService } from '@shared/services/local-services/wrapper/corp-radiology-item-wrapper.service';

@Component({
  selector: 'app-pricing',
  templateUrl: './pricing.component.html',
  styleUrls: ['./pricing.component.scss'],
  providers: [
    {
			provide: BasePricingWrapperService,
			useClass: RadiologyItemWrapperService
		}
  ]
})
export class PricingComponent {
  @ViewChild("basePriceComponent") private _basePricingComponent: IConfirmationGuard;
  public getRoute = "radiology_item/pricing";
  public historyRoute = "radiology_item/pricing";

  public pricingModuleEnum = CorpPricingModuleEnum;
  
  constructor(private _confirmationGuard: ConfirmationGuard) {}


  ngAfterViewInit(): void {
		this._confirmationGuard.component = this._basePricingComponent;
	}
}
