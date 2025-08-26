import { AfterViewInit, Component, ViewChild } from "@angular/core";
import { ConfirmationGuard, IConfirmationGuard } from "@shared/guards/confirmation.guard";
import { BasePricingWrapperService } from "@shared/services/local-services/wrapper/base-pricing-wrapper.service";
import { LabItemWrapperService } from "@shared/services/local-services/wrapper/corp-lab-item-wrapper.service";
import { BasePricingComponent } from "../../../base-pricing/base-pricing.component";
import { CorpPricingModuleEnum } from "@shared/enums/corp-pricing-module.enum";

@Component({
	selector: "app-lab-setup-pricing",
	templateUrl: "./lab-setup-pricing.component.html",
	styleUrls: ["./lab-setup-pricing.component.scss"],
	providers: [
		{
			provide: BasePricingWrapperService,
			useClass: LabItemWrapperService
		}
	]
})
export class LabSetupPricingComponent implements AfterViewInit {
	@ViewChild(BasePricingComponent) private _basePricingComponent: IConfirmationGuard;

	getRoute: string = "lab_item/pricing";
	historyRoute: string = "lab_item/pricing";

  public pricingModuleEnum = CorpPricingModuleEnum;
  
	constructor(private _confirmationGuard: ConfirmationGuard) {}

	ngAfterViewInit(): void {
		this._confirmationGuard.component = this._basePricingComponent;
	}
}
