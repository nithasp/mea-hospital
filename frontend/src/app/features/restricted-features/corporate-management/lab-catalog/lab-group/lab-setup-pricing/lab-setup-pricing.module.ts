import { CommonModule } from "@angular/common";
import { NgModule } from "@angular/core";

import { BasePricingComponent } from "../../../base-pricing/base-pricing.component";

import { LabSetupPricingComponent } from "./lab-setup-pricing.component";
import { LabSetupPricingRoutingModule } from "./lab-setup-pricing-routing.module";
import { LabGroupHttpService } from "@shared/services/local-services/http/corp-lab-group-http.service";
import { LabGroupWrapperService } from "@shared/services/local-services/wrapper/corp-lab-group-wrapper.service";
import { ConfirmationGuard } from "@shared/guards/confirmation.guard";

@NgModule({
	declarations: [LabSetupPricingComponent],
	imports: [CommonModule, LabSetupPricingRoutingModule, BasePricingComponent],
	providers: [LabGroupHttpService, LabGroupWrapperService, ConfirmationGuard]
})
export class LabSetupPricingModule {}
