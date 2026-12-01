import { AfterViewInit, Component, ViewChild } from "@angular/core";
import { ConfirmationGuard, IConfirmationGuard } from "@shared/guards/confirmation.guard";
import { BasePricingWrapperService } from "@shared/services/local-services/wrapper/base-pricing-wrapper.service";
import { CorpPharmacyItemWrapperService } from "@shared/services/local-services/wrapper/corp-pharmacy-item-wrapper.service";
import { BasePricingComponent } from "../../../../base-pricing/base-pricing.component";
import { CorpPricingModuleEnum } from "@shared/enums/corp-pricing-module.enum";

@Component({
	selector: "app-pharmacy-item-pricing",
	templateUrl: "./pharmacy-item-pricing.component.html",
	styleUrls: ["./pharmacy-item-pricing.component.scss"],
	providers: [
		{
			provide: BasePricingWrapperService,
			useClass: CorpPharmacyItemWrapperService
		}
	]
})
export class PharmacyItemPricingComponent implements AfterViewInit {
	@ViewChild(BasePricingComponent) private _basePricingComponent: IConfirmationGuard;

	getRoute: string = "pharmacy/drug_pricing";
	historyRoute: string = "pharmacy/drug_pricing";

  public pricingModuleEnum = CorpPricingModuleEnum;

	constructor(private _confirmationGuard: ConfirmationGuard) {}

	ngAfterViewInit(): void {
		this._confirmationGuard.component = this._basePricingComponent;
	}
}
