import { Component, ViewChild } from '@angular/core';
import { CorpPricingModuleEnum } from '@shared/enums/corp-pricing-module.enum';
import { ConfirmationGuard, IConfirmationGuard } from '@shared/guards/confirmation.guard';
import { BasePricingWrapperService } from '@shared/services/local-services/wrapper/base-pricing-wrapper.service';
import { CorpMedicalPackageItemWrapperService } from '@shared/services/local-services/wrapper/corp-medical-package-catalog-wrapper.service';
import { CorpSupplyItemWrapperService } from '@shared/services/local-services/wrapper/corp-supply-item-wrapper.service';

@Component({
  selector: 'app-medical-package-pricing',
  templateUrl: './medical-package-pricing.component.html',
  styleUrl: './medical-package-pricing.component.scss',
  providers: [
		{
			provide: BasePricingWrapperService,
			useClass: CorpMedicalPackageItemWrapperService
		}
	]
})
export class MedicalPackagePricingComponent {
  @ViewChild("basePriceComponent") private _basePricingComponent: IConfirmationGuard;

  public getRoute = "medical-package";
  public historyRoute = "medical-package/package-pricing";
  public pricingModuleEnum = CorpPricingModuleEnum;

	constructor(private _confirmationGuard: ConfirmationGuard) {}
  
  ngAfterViewInit(): void {
		this._confirmationGuard.component = this._basePricingComponent;
	}

}
