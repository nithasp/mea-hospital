import { AfterViewInit, Component, ViewChild } from "@angular/core";
import { ConfirmationGuard, IConfirmationGuard } from "@shared/guards/confirmation.guard";
import { BasePricingWrapperService } from "@shared/services/local-services/wrapper/base-pricing-wrapper.service";
import { LabGroupWrapperService } from "@shared/services/local-services/wrapper/corp-lab-group-wrapper.service";
import { BasePricingComponent } from "../../../base-pricing/base-pricing.component";

@Component({
	selector: "app-lab-setup-pricing",
	templateUrl: "./lab-setup-pricing.component.html",
	styleUrls: ["./lab-setup-pricing.component.scss"],
	providers: [
		{
			provide: BasePricingWrapperService,
			useClass: LabGroupWrapperService
		}
	]
})
export class LabSetupPricingComponent implements AfterViewInit {
	@ViewChild(BasePricingComponent) private _basePricingComponent: IConfirmationGuard;

	getRoute: string = "lab_item/pricing";

	constructor(private _confirmationGuard: ConfirmationGuard) {}

	ngAfterViewInit(): void {
		this._confirmationGuard.component = this._basePricingComponent;
	}
}
